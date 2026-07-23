import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import type { Result } from '../../../assets/game-kit/src/core/result.ts';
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
import type { ScrewPuzzleRunInput } from '../../../assets/app/gameplay/contracts/level-catalog.ts';
import { solvePreparedRuntimeLevel } from '../../../assets/app/gameplay/domain/ScrewPuzzleSolver.ts';

test('GameBaseLayer validates first, runs one driver session and returns factual output', async () => {
  const driver = new SolverSessionDriver();
  const base = new GameBaseLayer(testProductionSource(), driver);
  const result = await base.run(input(7, 0x1234_5678));
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail(JSON.stringify(result.error));
  assert.equal(result.value.outcome.kind, 'passed');
  assert.equal(result.value.board.totalScrewCount, 93);
  assert.equal(result.value.board.matchedScrewCount, 93);
  assert.equal(driver.executeCount, 1);
  assert.equal(driver.cleanupCount, 1);
  assert.equal(base.running, false);
});

test('verification-only candidate fails before driver/session in production Base', async () => {
  const driver = new SolverSessionDriver();
  const base = new GameBaseLayer(loadRepository(), driver);
  const missing = await base.run(input(0, 0));
  assert.equal(missing.ok, false);
  if (missing.ok) assert.fail('Expected runtime activation failure.');
  assert.equal(missing.error.code, 'invalid-level-config');
  if (missing.error.code === 'invalid-level-config') {
    assert.equal(missing.error.invariant, 'runtime-activation-missing');
  }
  assert.equal(driver.executeCount, 0);
  assert.equal(driver.cleanupCount, 0);
});

test('activated source still performs exact lookup before driver/session', async () => {
  const driver = new SolverSessionDriver();
  const missing = await new GameBaseLayer(testProductionSource(), driver)
    .run(input(10, 0));
  assert.equal(missing.ok, false);
  if (missing.ok) assert.fail('Expected exact level-not-found.');
  assert.equal(missing.error.code, 'level-not-found');
  assert.equal(driver.executeCount, 0);
  assert.equal(driver.cleanupCount, 0);
});

test('driver cancellation returns typed no-output and cleanup still runs once', async () => {
  const driver: BaseRunDriver & { cleanupCount: number } = {
    cleanupCount: 0,
    async execute() {
      return success({ kind: 'cancelled' } as const);
    },
    async cleanup() {
      this.cleanupCount += 1;
    },
  };
  const result = await new GameBaseLayer(testProductionSource(), driver).run(input(0, 0));
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Cancellation cannot be output.');
  assert.equal(result.error.code, 'cancelled');
  assert.equal(driver.cleanupCount, 1);
});

test('cleanup failure overrides cancellation and never claims settled cleanup', async () => {
  let cleanupCount = 0;
  const driver: BaseRunDriver = {
    async execute() {
      return success({ kind: 'cancelled' } as const);
    },
    async cleanup() {
      cleanupCount += 1;
      throw new Error('cleanup fault');
    },
  };
  const result = await new GameBaseLayer(testProductionSource(), driver)
    .run(input(0, 0));
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected cleanup runtime failure.');
  assert.equal(result.error.code, 'runtime-error');
  if (result.error.code === 'runtime-error') {
    assert.equal(result.error.invariant, 'base-driver-cleanup');
  }
  assert.equal(cleanupCount, 1);
  assert.equal(JSON.stringify(result).includes('settled-idempotent'), false);
});

test('one active run rejects overlap without disturbing the first run', async () => {
  let release: (() => void) | undefined;
  const driver: BaseRunDriver = {
    async execute(session) {
      await new Promise<void>((resolve) => { release = resolve; });
      const solution = mustValue(solvePreparedRuntimeLevel(session.level));
      for (const action of solution.artifact.actions) {
        session.tapAndSettleLifecycle(action.holeId);
      }
      return success({ kind: 'settled' } as const);
    },
    async cleanup() {},
  };
  const base = new GameBaseLayer(testProductionSource(), driver);
  const first = base.run(input(0, 0));
  await Promise.resolve();
  assert.equal(base.running, true);
  const overlap = await base.run(input(1, 0));
  assert.equal(overlap.ok, false);
  if (overlap.ok) assert.fail('Expected overlap rejection.');
  assert.equal(overlap.error.code, 'runtime-error');
  if (overlap.error.code === 'runtime-error') {
    assert.equal(overlap.error.invariant, 'single-active-base-run');
  }
  assert.ok(release);
  release();
  assert.equal((await first).ok, true);
});

test('driver exception is contained as typed runtime error and cleanup is attempted', async () => {
  let cleaned = 0;
  const driver: BaseRunDriver = {
    async execute() {
      throw new Error('adapter fault');
    },
    async cleanup() {
      cleaned += 1;
    },
  };
  const result = await new GameBaseLayer(testProductionSource(), driver).run(input(0, 0));
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Expected contained driver failure.');
  assert.equal(result.error.code, 'runtime-error');
  if (result.error.code === 'runtime-error') {
    assert.equal(result.error.invariant, 'base-driver-exception');
  }
  assert.equal(cleaned, 1);
});

class SolverSessionDriver implements BaseRunDriver {
  executeCount = 0;
  cleanupCount = 0;

  async execute(
    session: Readonly<BaseRunSession>,
  ): Promise<Result<BaseDriverDecision, BaseDriverError>> {
    this.executeCount += 1;
    const solution = solvePreparedRuntimeLevel(session.level);
    if (!solution.ok) {
      return failure({
        code: 'driver-error',
        invariant: 'test-solver',
        message: solution.error.message,
      });
    }
    for (const action of solution.value.artifact.actions) {
      const tap = session.tapAndSettleLifecycle(action.holeId);
      if (tap.settlement?.kind !== 'committed') {
        return failure({
          code: 'driver-error',
          invariant: 'test-replay',
          message: `Could not commit ${action.holeId}.`,
        });
      }
    }
    return success({ kind: 'settled' });
  }

  async cleanup(): Promise<void> {
    this.cleanupCount += 1;
  }
}

let cached: Readonly<RuntimeLevelRepository> | undefined;
function loadRepository(): Readonly<RuntimeLevelRepository> {
  cached ??= mustValue(RuntimeLevelRepository.createVerificationFixture(loadBundle()));
  return cached;
}

function testProductionSource() {
  return {
    prepareForProduction: (value: unknown) =>
      loadRepository().prepareForVerification(value),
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

function input(levelIndex: number, randomSeed: number): Readonly<ScrewPuzzleRunInput> {
  return { levelIndex, randomSeed } as Readonly<ScrewPuzzleRunInput>;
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
