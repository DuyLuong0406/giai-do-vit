import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  RuntimeLevelRepository,
  type RuntimeConfigBundle,
} from '../../../assets/app/gameplay/config/runtime-config.ts';
import { replaySolverArtifact } from '../../../assets/app/gameplay/domain/ScrewPuzzleReplay.ts';
import {
  solvePreparedRuntimeLevel,
  type SolverArtifact,
} from '../../../assets/app/gameplay/domain/ScrewPuzzleSolver.ts';

const SEEDS = [0, 0x1234_5678, 0xdead_beef] as const;

test('legal solver and checksum replay pass the complete 10x3 configured matrix', (context) => {
  const repository = loadRepository();
  let solved = 0;
  let maximumExpanded = 0;
  let maximumBeam = 0;
  for (let levelIndex = 0; levelIndex < 10; levelIndex += 1) {
    for (const randomSeed of SEEDS) {
      const prepared = mustValue(repository.prepareForVerification({ levelIndex, randomSeed }));
      const solution = mustValue(solvePreparedRuntimeLevel(prepared));
      assert.equal(solution.artifact.actions.length, prepared.board.holes.length);
      assert.equal(solution.artifact.terminal, 'passed');
      assert.equal(solution.output.outcome.kind, 'passed');
      assert.equal(solution.output.board.remainingScrewCount, 0);
      assert.equal(solution.output.board.temporaryTrayScrewCount, 0);
      assert.equal(solution.output.board.matchedScrewCount, prepared.board.holes.length);
      assert.equal(solution.artifact.metrics.durationMilliseconds, null);
      assert.equal(solution.actionTrace.length, prepared.board.holes.length);
      for (let index = 0; index < solution.artifact.actions.length; index += 1) {
        const action = solution.artifact.actions[index];
        assert.equal(action.sequence, index);
        if (index > 0) {
          assert.equal(
            action.beforeChecksum,
            solution.artifact.actions[index - 1].afterChecksum,
          );
        }
      }
      const replay = mustValue(replaySolverArtifact(prepared, solution.artifact));
      assert.deepEqual(replay.output, solution.output);
      assert.equal(replay.finalChecksum, solution.artifact.finalChecksum);
      assert.equal(replay.outputDigest, solution.artifact.outputDigest);
      maximumExpanded = Math.max(
        maximumExpanded,
        solution.artifact.metrics.expandedStateCount,
      );
      maximumBeam = Math.max(maximumBeam, solution.artifact.metrics.peakBeamWidth);
      solved += 1;
    }
  }
  assert.equal(solved, 30);
  context.diagnostic(JSON.stringify({ solved, maximumExpanded, maximumBeam }));
});

test('solver artifact is deterministic and timing is an injected non-checksum fact', () => {
  const prepared = mustValue(loadRepository().prepareForVerification({
    levelIndex: 7,
    randomSeed: 0x1234_5678,
  }));
  const first = mustValue(solvePreparedRuntimeLevel(prepared));
  const second = mustValue(solvePreparedRuntimeLevel(prepared));
  assert.deepEqual(first.artifact, second.artifact);

  const clockValues = [100, 112.5];
  const timed = mustValue(solvePreparedRuntimeLevel(prepared, {
    monotonicNow: () => clockValues.shift() ?? 112.5,
  }));
  assert.equal(timed.artifact.metrics.durationMilliseconds, 12.5);
  assert.deepEqual(timed.artifact.actions, first.artifact.actions);
  assert.equal(timed.artifact.initialChecksum, first.artifact.initialChecksum);
  assert.equal(timed.artifact.finalChecksum, first.artifact.finalChecksum);
  assert.equal(timed.artifact.outputDigest, first.artifact.outputDigest);
});

test('replay rejects identity, action checksum and destination tampering', () => {
  const prepared = mustValue(loadRepository().prepareForVerification({ levelIndex: 0, randomSeed: 0 }));
  const solution = mustValue(solvePreparedRuntimeLevel(prepared));

  const wrongSeed = mutableArtifact(solution.artifact);
  wrongSeed.randomSeed = 1;
  assertReplayInvariant(prepared, wrongSeed, 'artifact-identity');

  const wrongChecksum = mutableArtifact(solution.artifact);
  wrongChecksum.actions[0].afterChecksum = '0'.repeat(64);
  assertReplayInvariant(prepared, wrongChecksum, 'action-after-checksum');

  const wrongDestination = mutableArtifact(solution.artifact);
  wrongDestination.actions[0].destination.index = 99;
  assertReplayInvariant(prepared, wrongDestination, 'action-destination');
});

let cached: Readonly<RuntimeLevelRepository> | undefined;
function loadRepository(): Readonly<RuntimeLevelRepository> {
  cached ??= mustValue(RuntimeLevelRepository.createVerificationFixture(loadBundle()));
  return cached;
}

function loadBundle(): RuntimeConfigBundle {
  const root = 'assets/app/gameplay/config';
  return {
    catalog: asset(`${root}/level-catalog.v2.json`),
    sourceLayouts: Array.from({ length: 8 }, (_, index) => asset(
      `${root}/source-layouts/level-${String(index + 1).padStart(2, '0')}.json`,
    )),
  };
}

function asset(path: string) {
  return { path, text: readFileSync(path, 'utf8') };
}

type MutableArtifact = {
  -readonly [Key in keyof SolverArtifact]: SolverArtifact[Key] extends readonly (infer Item)[]
    ? Array<Item extends object ? { -readonly [Field in keyof Item]: Item[Field] extends object
      ? { -readonly [Nested in keyof Item[Field]]: Item[Field][Nested] }
      : Item[Field] } : Item>
    : SolverArtifact[Key];
};

function mutableArtifact(value: Readonly<SolverArtifact>): MutableArtifact {
  return JSON.parse(JSON.stringify(value)) as MutableArtifact;
}

function assertReplayInvariant(
  prepared: Parameters<typeof replaySolverArtifact>[0],
  artifact: SolverArtifact,
  invariant: string,
): void {
  const result = replaySolverArtifact(prepared, artifact);
  assert.equal(result.ok, false);
  if (result.ok) assert.fail(`Expected replay mismatch ${invariant}.`);
  assert.equal(result.error.invariant, invariant);
}

function mustValue<T, E>(result: { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E }): T {
  if (!result.ok) assert.fail(`Expected success: ${JSON.stringify(result.error)}`);
  return result.value;
}
