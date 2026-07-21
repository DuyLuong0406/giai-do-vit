import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  type CanonicalLevelCatalogSummary,
  type LevelCatalogCapability,
} from '../../../../assets/app/contracts/level-catalog.ts';
import {
  validateGetLevelStateInput,
  validateLevelProgressionLevelState,
  validateRecordPassedLevelInput,
  validateRecordPassedLevelReceipt,
  type ConfiguredLevelIndex,
  type LevelProgressionCapability,
  type LevelProgressionCommandError,
  type LevelProgressionLevelState,
  type LevelProgressionQueryError,
  type RecordPassedLevelReceipt,
} from '../../../../assets/app/contracts/level-progression.ts';
import {
  err,
  ok,
  type Result,
} from '../../../../assets/game-kit/src/core/result.ts';

const catalogSourceText = readFileSync(new URL(
  '../../../../docs/base-layer/config/level-catalog.proposed.json',
  import.meta.url,
), 'utf8');

type SessionProgressionFixture =
  | Readonly<{
    readonly kind: 'in-progress';
    readonly currentPlayableLevelIndex: ConfiguredLevelIndex;
  }>
  | Readonly<{
    readonly kind: 'catalog-completed';
  }>;

interface InvalidSessionProgressionFixtureError {
  readonly code: 'invalid-session-progression-fixture';
  readonly invariant: 'shape' | 'catalog';
  readonly message: string;
  readonly cause?: unknown;
}

class SessionProgressionContractTrace {
  readonly capability: Readonly<LevelProgressionCapability>;

  readonly #catalog: LevelCatalogCapability;
  #state: SessionProgressionFixture;
  #commandTail: Promise<void> = Promise.resolve();

  constructor(
    state: SessionProgressionFixture,
    catalog: LevelCatalogCapability,
  ) {
    this.#state = state;
    this.#catalog = catalog;
    this.capability = Object.freeze({
      getLevelState: (levelIndex) => this.#getLevelState(levelIndex),
      recordPassedLevel: (runId, levelIndex) =>
        this.#enqueuePassedLevel(runId, levelIndex),
    });
  }

  #getLevelState(
    levelIndexValue: unknown,
  ): Result<Readonly<LevelProgressionLevelState>, LevelProgressionQueryError> {
    const configured = validateGetLevelStateInput(
      levelIndexValue,
      this.#catalog,
    );
    if (!configured.ok) return configured;

    const kind: LevelProgressionLevelState['kind'] =
      this.#state.kind === 'catalog-completed'
        || configured.value < this.#state.currentPlayableLevelIndex
        ? 'completed'
        : configured.value === this.#state.currentPlayableLevelIndex
          ? 'playable'
          : 'locked';

    return validateLevelProgressionLevelState({
      kind,
      levelIndex: configured.value,
    }, this.#catalog);
  }

  #enqueuePassedLevel(
    runIdValue: unknown,
    levelIndexValue: unknown,
  ): Promise<
    Result<Readonly<RecordPassedLevelReceipt>, LevelProgressionCommandError>
  > {
    const operation = this.#commandTail.then(() =>
      this.#recordPassedLevel(runIdValue, levelIndexValue));
    this.#commandTail = operation.then(
      () => undefined,
      () => undefined,
    );
    return operation;
  }

  #recordPassedLevel(
    runIdValue: unknown,
    levelIndexValue: unknown,
  ): Result<Readonly<RecordPassedLevelReceipt>, LevelProgressionCommandError> {
    const command = validateRecordPassedLevelInput(
      runIdValue,
      levelIndexValue,
      this.#catalog,
    );
    if (!command.ok) return command;

    let effect: RecordPassedLevelReceipt['effect'];
    let nextState = this.#state;

    if (this.#state.kind === 'catalog-completed'
      || command.value.levelIndex < this.#state.currentPlayableLevelIndex) {
      effect = 'replay';
    } else if (
      command.value.levelIndex > this.#state.currentPlayableLevelIndex
    ) {
      return err(Object.freeze({
        code: 'level-locked',
        levelIndex: command.value.levelIndex,
        message: 'The configured level is locked in this session.',
      }));
    } else if (command.value.levelIndex === 9) {
      effect = 'catalog-completed';
      nextState = Object.freeze({ kind: 'catalog-completed' });
    } else {
      effect = 'advanced';
      const nextConfigured = validateGetLevelStateInput(
        command.value.levelIndex + 1,
        this.#catalog,
      );
      if (!nextConfigured.ok) {
        return err(Object.freeze({
          code: 'level-progression-contract-error',
          invariant: 'level-state',
          message: 'The exact next configured level could not be resolved.',
          cause: nextConfigured.error,
        }));
      }
      nextState = Object.freeze({
        kind: 'in-progress',
        currentPlayableLevelIndex: nextConfigured.value,
      });
    }

    const receipt = validateRecordPassedLevelReceipt({
      effect,
      runId: command.value.runId,
      levelIndex: command.value.levelIndex,
    }, this.#catalog);
    if (!receipt.ok) return receipt;

    this.#state = nextState;
    return receipt;
  }
}

test('RET-SESSION-001 requires one explicit valid fixture and owns it privately', () => {
  const catalog = approvedCatalogCapability();

  for (const invalid of [
    undefined,
    {},
    { kind: 'in-progress' },
    { kind: 'in-progress', currentPlayableLevelIndex: 10 },
    { kind: 'catalog-completed', extra: true },
  ]) {
    const result = createSessionProgressionContractTrace(invalid, catalog);
    assert.equal(result.ok, false);
    if (!result.ok) {
      assert.equal(result.error.code, 'invalid-session-progression-fixture');
    }
  }

  const active = mustValue(createSessionProgressionContractTrace({
    kind: 'in-progress',
    currentPlayableLevelIndex: 5,
  }, catalog));
  const completed = mustValue(createSessionProgressionContractTrace({
    kind: 'catalog-completed',
  }, catalog));

  assert.equal(mustValue(queryCandidate(active, 5)).kind, 'playable');
  assert.equal(mustValue(queryCandidate(completed, 5)).kind, 'completed');
  assert.deepEqual(Reflect.ownKeys(active.capability), [
    'getLevelState',
    'recordPassedLevel',
  ]);
});

test('RET-SESSION-002 projects exact locked, playable, and completed states', () => {
  const active = activeSession(5);
  const expected = [
    [0, 'completed'],
    [5, 'playable'],
    [6, 'locked'],
  ] as const;

  for (const [levelIndexValue, kind] of expected) {
    const state = mustValue(queryCandidate(active, levelIndexValue));
    assert.deepEqual(state, { kind, levelIndex: levelIndexValue });
    assert.deepEqual(Reflect.ownKeys(state), ['kind', 'levelIndex']);
    assert.equal(Object.isFrozen(state), true);
  }

  const completed = completedSession();
  for (let levelIndexValue = 0; levelIndexValue < 10; levelIndexValue += 1) {
    assert.equal(
      mustValue(queryCandidate(completed, levelIndexValue)).kind,
      'completed',
    );
  }
});

test('RET-SESSION-003 advances playable indices 0..8 by exactly one catalog entry', async () => {
  for (const current of [0, 4, 8]) {
    const trace = activeSession(current);
    const receipt = mustValue(await recordCandidate(
      trace,
      `run-advance-${current}`,
      current,
    ));

    assert.deepEqual(receipt, {
      effect: 'advanced',
      runId: `run-advance-${current}`,
      levelIndex: current,
    });
    assert.equal('newlyPlayableLevelIndex' in receipt, false);
    assert.equal(mustValue(queryCandidate(trace, current)).kind, 'completed');
    assert.equal(mustValue(queryCandidate(trace, current + 1)).kind, 'playable');
    if (current < 8) {
      assert.equal(
        mustValue(queryCandidate(trace, current + 2)).kind,
        'locked',
      );
    }
  }
});

test('RET-SESSION-004 completes at index 9 and keeps every completed level replayable', async () => {
  const trace = activeSession(9);
  const completion = mustValue(await recordCandidate(
    trace,
    'run-final',
    9,
  ));
  assert.deepEqual(completion, {
    effect: 'catalog-completed',
    runId: 'run-final',
    levelIndex: 9,
  });
  assert.equal('nextLevelIndex' in completion, false);

  for (let levelIndexValue = 0; levelIndexValue < 10; levelIndexValue += 1) {
    assert.equal(
      mustValue(queryCandidate(trace, levelIndexValue)).kind,
      'completed',
    );
  }
  assert.equal(queryCandidate(trace, 10).ok, false);

  const replay = mustValue(await recordCandidate(trace, 'run-replay', 9));
  assert.deepEqual(replay, {
    effect: 'replay',
    runId: 'run-replay',
    levelIndex: 9,
  });
  assert.equal(mustValue(queryCandidate(trace, 9)).kind, 'completed');
});

test('RET-SESSION-005 rejects locked, invalid, and unconfigured commands without mutation', async () => {
  const trace = activeSession(5);
  const before = await stateKinds(trace);

  const cases = [
    ['', 5, 'invalid-record-passed-level-command'],
    ['run-invalid-index', -1, 'invalid-record-passed-level-command'],
    ['run-locked', 6, 'level-locked'],
    ['run-unconfigured-10', 10, 'level-not-configured'],
    ['run-unconfigured-51', 51, 'level-not-configured'],
  ] as const;

  for (const [runIdValue, levelIndexValue, errorCode] of cases) {
    const result = await recordCandidate(trace, runIdValue, levelIndexValue);
    assert.equal(result.ok, false);
    if (!result.ok) assert.equal(result.error.code, errorCode);
    assert.deepEqual(await stateKinds(trace), before);
  }

  assert.equal(queryCandidate(trace, -1).ok, false);
  assert.equal(queryCandidate(trace, 10).ok, false);
  assert.equal(queryCandidate(trace, 51).ok, false);
  assert.deepEqual(await stateKinds(trace), before);
});

test('RET-SESSION-006 linearizes overlapping same-level commands without double advance', async () => {
  const trace = activeSession(5);
  const [first, second] = await Promise.all([
    recordCandidate(trace, 'run-overlap-a', 5),
    recordCandidate(trace, 'run-overlap-b', 5),
  ]);

  assert.deepEqual(mustValue(first), {
    effect: 'advanced',
    runId: 'run-overlap-a',
    levelIndex: 5,
  });
  assert.deepEqual(mustValue(second), {
    effect: 'replay',
    runId: 'run-overlap-b',
    levelIndex: 5,
  });
  assert.equal(mustValue(queryCandidate(trace, 5)).kind, 'completed');
  assert.equal(mustValue(queryCandidate(trace, 6)).kind, 'playable');
  assert.equal(mustValue(queryCandidate(trace, 7)).kind, 'locked');

  const sameRunAgain = mustValue(await recordCandidate(
    trace,
    'run-overlap-a',
    5,
  ));
  assert.equal(sameRunAgain.effect, 'replay');
  assert.equal(sameRunAgain.runId, 'run-overlap-a');
  assert.equal(mustValue(queryCandidate(trace, 6)).kind, 'playable');
});

test('RET-SESSION-007 exposes no persistence, reward, UI, Base, or Gearbox surface', () => {
  const capability = activeSession(0).capability;
  assert.deepEqual(Reflect.ownKeys(capability), [
    'getLevelState',
    'recordPassedLevel',
  ]);

  for (const forbidden of [
    'getView',
    'cursor',
    'frontier',
    'defaultState',
    'save',
    'slot',
    'schemaVersion',
    'migrate',
    'C_Screw',
    'ledger',
    'reward',
    'X2',
    'ui',
    'base',
    'gearbox',
    'event',
  ]) {
    assert.equal(forbidden in capability, false);
  }
});

test('RET-SESSION-008 keeps explicit mock sessions isolated without a concrete Base', async () => {
  const mutableFixture = {
    kind: 'in-progress',
    currentPlayableLevelIndex: 2,
  };
  const first = mustValue(createSessionProgressionContractTrace(
    mutableFixture,
    approvedCatalogCapability(),
  ));
  const second = mustValue(createSessionProgressionContractTrace(
    mutableFixture,
    approvedCatalogCapability(),
  ));

  mutableFixture.currentPlayableLevelIndex = 8;
  assert.equal(mustValue(queryCandidate(first, 2)).kind, 'playable');
  assert.equal(mustValue(queryCandidate(second, 2)).kind, 'playable');

  assert.equal(
    mustValue(await recordCandidate(first, 'run-independent', 2)).effect,
    'advanced',
  );
  assert.equal(mustValue(queryCandidate(first, 3)).kind, 'playable');
  assert.equal(mustValue(queryCandidate(second, 2)).kind, 'playable');
  assert.equal(mustValue(queryCandidate(second, 3)).kind, 'locked');
});

function createSessionProgressionContractTrace(
  fixture: unknown,
  catalog: LevelCatalogCapability,
): Result<SessionProgressionContractTrace, InvalidSessionProgressionFixtureError> {
  if (!isRecord(fixture)) {
    return invalidFixture('shape', 'A session fixture must be supplied.');
  }

  if (fixture.kind === 'catalog-completed') {
    if (!hasExactOwnKeys(fixture, ['kind'])) {
      return invalidFixture(
        'shape',
        'catalog-completed fixture must contain exactly kind.',
      );
    }
    const catalogProof = validateGetLevelStateInput(0, catalog);
    if (!catalogProof.ok) {
      return invalidFixture(
        'catalog',
        'The session fixture requires a canonical nonempty catalog.',
        catalogProof.error,
      );
    }
    return ok(new SessionProgressionContractTrace(
      Object.freeze({ kind: 'catalog-completed' }),
      catalog,
    ));
  }

  if (fixture.kind !== 'in-progress'
    || !hasExactOwnKeys(fixture, ['kind', 'currentPlayableLevelIndex'])) {
    return invalidFixture(
      'shape',
      'in-progress fixture must contain exactly kind and currentPlayableLevelIndex.',
    );
  }

  const current = validateGetLevelStateInput(
    fixture.currentPlayableLevelIndex,
    catalog,
  );
  if (!current.ok) {
    return invalidFixture(
      'catalog',
      'currentPlayableLevelIndex must be an exact configured level.',
      current.error,
    );
  }

  return ok(new SessionProgressionContractTrace(Object.freeze({
    kind: 'in-progress',
    currentPlayableLevelIndex: current.value,
  }), catalog));
}

function activeSession(currentPlayableLevelIndex: number) {
  return mustValue(createSessionProgressionContractTrace({
    kind: 'in-progress',
    currentPlayableLevelIndex,
  }, approvedCatalogCapability()));
}

function completedSession() {
  return mustValue(createSessionProgressionContractTrace({
    kind: 'catalog-completed',
  }, approvedCatalogCapability()));
}

function queryCandidate(
  trace: SessionProgressionContractTrace,
  levelIndexValue: unknown,
): Result<Readonly<LevelProgressionLevelState>, LevelProgressionQueryError> {
  return (trace.capability.getLevelState as unknown as (
    value: unknown,
  ) => Result<Readonly<LevelProgressionLevelState>, LevelProgressionQueryError>)(
    levelIndexValue,
  );
}

function recordCandidate(
  trace: SessionProgressionContractTrace,
  runIdValue: unknown,
  levelIndexValue: unknown,
): Promise<
  Result<Readonly<RecordPassedLevelReceipt>, LevelProgressionCommandError>
> {
  return (trace.capability.recordPassedLevel as unknown as (
    runId: unknown,
    levelIndex: unknown,
  ) => Promise<
    Result<Readonly<RecordPassedLevelReceipt>, LevelProgressionCommandError>
  >)(runIdValue, levelIndexValue);
}

async function stateKinds(
  trace: SessionProgressionContractTrace,
): Promise<readonly LevelProgressionLevelState['kind'][]> {
  return Object.freeze(Array.from({ length: 10 }, (_, levelIndexValue) =>
    mustValue(queryCandidate(trace, levelIndexValue)).kind));
}

function approvedCatalogCapability(): LevelCatalogCapability {
  const summary = approvedCatalogSummary();
  return Object.freeze({
    getSummary: () => summary,
    getAvailability: (levelIndexValue) =>
      getLevelCatalogAvailability(summary, levelIndexValue),
  });
}

function approvedCatalogSummary(): CanonicalLevelCatalogSummary {
  return mustValue(createLevelCatalogSummary(
    JSON.parse(catalogSourceText),
    sha256Text,
  ));
}

function invalidFixture(
  invariant: InvalidSessionProgressionFixtureError['invariant'],
  message: string,
  cause?: unknown,
): Result<never, InvalidSessionProgressionFixtureError> {
  return err(Object.freeze({
    code: 'invalid-session-progression-fixture',
    invariant,
    message,
    ...(cause === undefined ? {} : { cause }),
  }));
}

function mustValue<T, E>(result: Result<T, E>): T {
  assert.equal(result.ok, true);
  if (!result.ok) throw new Error('Expected Result.ok.');
  return result.value;
}

function sha256Text(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

function isRecord(value: unknown): value is Record<PropertyKey, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasExactOwnKeys(
  value: object,
  expected: readonly PropertyKey[],
): boolean {
  const keys = Reflect.ownKeys(value);
  return keys.length === expected.length
    && keys.every((key) => expected.includes(key));
}
