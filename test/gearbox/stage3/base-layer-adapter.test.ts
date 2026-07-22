import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import type { Result } from '../../../assets/game-kit/src/core/result.ts';
import {
  createScrewPuzzleRunInput,
} from '../../../assets/app/contracts/base-run.ts';
import {
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  type LevelCatalogCapability,
} from '../../../assets/app/contracts/level-catalog.ts';
import {
  BaseLayerRunAdapter,
  type CocosRunLevelPort,
} from '../../../assets/app/gearbox/adapters/BaseLayerRunAdapter.ts';
import {
  GameBaseLayer,
  type BaseDriverDecision,
  type BaseDriverError,
  type BaseRunDriver,
  type BaseRunSession,
} from '../../../assets/app/gameplay/GameBaseLayer.ts';
import {
  RuntimeLevelRepository,
  type RuntimeConfigBundle,
} from '../../../assets/app/gameplay/config/runtime-config.ts';
import type {
  ScrewPuzzleRunInput as PrivateBaseInput,
} from '../../../assets/app/gameplay/contracts/level-catalog.ts';
import {
  solvePreparedRuntimeLevel,
} from '../../../assets/app/gameplay/domain/ScrewPuzzleSolver.ts';

const catalogText = readFileSync(new URL(
  '../../../docs/base-layer/config/level-catalog.proposed.json',
  import.meta.url,
), 'utf8');

test('GBX-S3-COCOS-001 structurally forwards exact scalars and revalidates a real GameBaseLayer factual output', async () => {
  const catalog = neutralCatalog();
  const realBase = new GameBaseLayer(
    productionSource(),
    new SolverSessionDriver(),
  );
  const calls: Array<Readonly<{ levelIndex: number; randomSeed: number }>> = [];
  const port: CocosRunLevelPort = Object.freeze({
    async runLevel(levelIndex, randomSeed) {
      calls.push(Object.freeze({ levelIndex, randomSeed }));
      return realBase.run({
        levelIndex,
        randomSeed,
      } as Readonly<PrivateBaseInput>);
    },
  });
  const adapter = new BaseLayerRunAdapter(port, catalog);
  const input = mustValue(createScrewPuzzleRunInput({
    levelIndex: 0,
    randomSeed: 0x1234_5678,
  }));
  const completion = await adapter.run(input);
  assert.equal(completion.ok, true);
  if (!completion.ok) assert.fail(JSON.stringify(completion.error));
  assert.deepEqual(calls, [{ levelIndex: 0, randomSeed: 0x1234_5678 }]);
  assert.equal(completion.value.outcome.kind, 'passed');
  assert.equal(completion.value.board.totalScrewCount, 15);
  assert.equal(completion.value.board.matchedScrewCount, 15);
  assert.equal(Object.isFrozen(completion.value), true);
});

test('adapter fails closed for malformed success/error and contains a thrown Cocos port', async () => {
  const catalog = neutralCatalog();
  const input = mustValue(createScrewPuzzleRunInput({
    levelIndex: 0,
    randomSeed: 0,
  }));
  const cases: Array<Readonly<{
    port: CocosRunLevelPort;
    invariant: string;
  }>> = [
    {
      port: { async runLevel() { return { ok: true, value: { outcome: {} } }; } },
      invariant: 'output-shape',
    },
    {
      port: { async runLevel() { return { ok: false, error: { code: 'cancelled' } }; } },
      invariant: 'base-layer-adapter-error',
    },
    {
      port: { async runLevel() { throw new Error('port-fault'); } },
      invariant: 'base-layer-adapter-port',
    },
  ];
  for (const scenario of cases) {
    const completion = await new BaseLayerRunAdapter(
      scenario.port,
      catalog,
    ).run(input);
    assert.equal(completion.ok, false);
    if (!completion.ok) {
      assert.equal(completion.error.code, 'runtime-error');
      if (completion.error.code === 'runtime-error') {
        assert.equal(completion.error.invariant, scenario.invariant);
      }
    }
  }
});

test('adapter source imports no Cocos runtime module', () => {
  const source = readFileSync(new URL(
    '../../../assets/app/gearbox/adapters/BaseLayerRunAdapter.ts',
    import.meta.url,
  ), 'utf8');
  assert.equal(/from\s+['"]cc['"]/.test(source), false);
  assert.equal(/import\s*\(['"]cc['"]\)/.test(source), false);
  assert.match(source, /interface CocosRunLevelPort/);
  assert.match(source, /runLevel\(levelIndex: number, randomSeed: number\)/);
});

class SolverSessionDriver implements BaseRunDriver {
  async execute(
    session: Readonly<BaseRunSession>,
  ): Promise<Result<BaseDriverDecision, BaseDriverError>> {
    const solution = solvePreparedRuntimeLevel(session.level);
    if (!solution.ok) {
      return failure({
        code: 'driver-error',
        invariant: 'adapter-test-solver',
        message: solution.error.message,
      });
    }
    for (const action of solution.value.artifact.actions) {
      const tap = session.tapAndSettleLifecycle(action.holeId);
      if (tap.settlement?.kind !== 'committed') {
        return failure({
          code: 'driver-error',
          invariant: 'adapter-test-replay',
          message: `Could not commit ${action.holeId}.`,
        });
      }
    }
    return success({ kind: 'settled' });
  }

  async cleanup(): Promise<void> {}
}

function neutralCatalog(): LevelCatalogCapability {
  const summary = mustValue(createLevelCatalogSummary(
    JSON.parse(catalogText),
    (value) => createHash('sha256').update(value, 'utf8').digest('hex'),
  ));
  return Object.freeze({
    getSummary: () => summary,
    getAvailability: (levelIndex) =>
      getLevelCatalogAvailability(summary, levelIndex),
  });
}

let repository: Readonly<RuntimeLevelRepository> | undefined;
function productionSource() {
  repository ??= mustValue(
    RuntimeLevelRepository.createVerificationFixture(loadBundle()),
  );
  return {
    prepareForProduction: (value: unknown) =>
      repository!.prepareForVerification(value),
  };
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

function success<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

function failure<E>(error: E): Result<never, E> {
  return { ok: false, error };
}

function mustValue<T, E>(result: Result<T, E>): T {
  if (!result.ok) assert.fail(JSON.stringify(result.error));
  return result.value;
}
