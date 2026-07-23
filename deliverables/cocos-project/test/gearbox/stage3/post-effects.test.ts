import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import { EventHub } from '../../../assets/game-kit/src/core/EventHub.ts';
import { err, ok } from '../../../assets/game-kit/src/core/result.ts';
import {
  createRunId,
  createScrewPuzzleCompletedRun,
  createScrewPuzzleRunInput,
  validateScrewPuzzleRunOutput,
  type CanonicalScrewPuzzleRunOutputValidationContext,
  type ScrewPuzzleCompletedRun,
} from '../../../assets/app/contracts/base-run.ts';
import {
  createLevelCatalogSummary,
  getLevelCatalogAvailability,
  type CanonicalLevelCatalogSummary,
  type LevelCatalogCapability,
} from '../../../assets/app/contracts/level-catalog.ts';
import {
  validateLevelProgressionLevelState,
  validateRecordPassedLevelReceipt,
  type LevelProgressionCapability,
  type RecordPassedLevelReceipt,
} from '../../../assets/app/contracts/level-progression.ts';
import {
  SCREW_PUZZLE_PROGRESSION_CHANGED,
  ScrewPuzzlePostPhase,
  type ProgressionSavePort,
} from '../../../assets/app/gearbox/ScrewPuzzlePostPhase.ts';
import {
  ScrewPuzzleRunAuthority,
  createGearboxOutputValidationContext,
} from '../../../assets/app/gearbox/output-context.ts';

const catalogText = readFileSync(new URL(
  '../../../docs/base-layer/config/level-catalog.proposed.json',
  import.meta.url,
), 'utf8');

interface PostHarness {
  readonly summary: CanonicalLevelCatalogSummary;
  readonly catalog: LevelCatalogCapability;
  readonly phase: ScrewPuzzlePostPhase;
  readonly authority: ScrewPuzzleRunAuthority;
  readonly trace: string[];
  readonly counts: {
    command: number;
    save: number;
    event: number;
    navigate: number;
  };
}

test('POST-CON-001, POST-FIN-002 and GBX-S3-OUTPUT-001 preserve a canonical factual failure with zero downstream effects', async () => {
  const harness = createPostHarness();
  const envelope = createEnvelope(harness.catalog, harness.authority, 'failed');
  const snapshot = structuredClone(envelope.output);
  const result = await harness.phase.execute(envelope);
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail(JSON.stringify(result.error));
  assert.deepEqual(result.value.envelope.output, snapshot);
  assert.deepEqual(result.value.envelope.output.outcome, {
    kind: 'failed', reason: 'temporary-tray-settled-full',
  });
  assert.equal(result.value.disposition, 'factual-failure');
  assert.deepEqual(harness.counts, {
    command: 0, save: 0, event: 0, navigate: 0,
  });

  const rejected = await harness.phase.execute({ ...envelope, extra: true });
  assert.equal(rejected.ok, false);
  if (!rejected.ok) assert.equal(rejected.error.code, 'invalid-run-envelope');
  assert.deepEqual(harness.counts, {
    command: 0, save: 0, event: 0, navigate: 0,
  });

  const selfConsistentForgery = createEnvelope(
    harness.catalog,
    harness.authority,
    'passed',
    false,
  );
  const forged = await harness.phase.execute(selfConsistentForgery);
  assert.equal(forged.ok, false);
  if (!forged.ok) assert.equal(forged.error.code, 'unauthorized-run-envelope');
  assert.deepEqual(harness.counts, {
    command: 0, save: 0, event: 0, navigate: 0,
  });
});

test('POST-CON-002, POST-FIN-001 and GBX-S3-COMMIT-001 order command -> save -> progression event -> navigation', async () => {
  const harness = createPostHarness({ effect: 'advanced', throwEventHandler: true });
  const envelope = createEnvelope(harness.catalog, harness.authority, 'passed');
  const snapshot = structuredClone(envelope.output);
  const result = await harness.phase.execute(envelope);
  assert.equal(result.ok, true);
  if (!result.ok) assert.fail(JSON.stringify(result.error));
  assert.deepEqual(result.value.envelope.output, snapshot);
  assert.equal(result.value.disposition, 'progression-committed');
  assert.equal(result.value.committed, true);
  assert.equal(result.value.persisted, true);
  assert.equal(result.value.progressionReceipt?.effect, 'advanced');
  assert.deepEqual(harness.trace, ['command', 'save', 'event', 'navigate']);
  assert.deepEqual(harness.counts, {
    command: 1, save: 1, event: 1, navigate: 1,
  });
});

test('POST-FIN-003 and GBX-S3-FAIL-001 fail closed for forged envelope, command error and committed-but-unpersisted save error', async () => {
  const commandHarness = createPostHarness({ commandError: true });
  const envelope = createEnvelope(
    commandHarness.catalog,
    commandHarness.authority,
    'passed',
  );
  const commandResult = await commandHarness.phase.execute(envelope);
  assert.equal(commandResult.ok, false);
  if (!commandResult.ok) {
    assert.equal(commandResult.error.code, 'progression-command-failed');
    const cause = commandResult.error.cause as Record<string, unknown>;
    assert.equal(cause.commandCommit, 'not-committed');
    assert.equal(cause.persisted, false);
  }
  assert.deepEqual(commandHarness.trace, ['command']);

  const saveHarness = createPostHarness({ saveError: true });
  const saveEnvelope = createEnvelope(
    saveHarness.catalog,
    saveHarness.authority,
    'passed',
  );
  const saveResult = await saveHarness.phase.execute(saveEnvelope);
  assert.equal(saveResult.ok, false);
  if (!saveResult.ok) {
    assert.equal(saveResult.error.code, 'progression-save-failed');
    const cause = saveResult.error.cause as Record<string, unknown>;
    assert.equal(cause.committed, true);
    assert.equal(cause.persisted, false);
  }
  assert.deepEqual(saveHarness.trace, ['command', 'save']);
  assert.deepEqual(saveHarness.counts, {
    command: 1, save: 1, event: 0, navigate: 0,
  });

  const forged = await saveHarness.phase.execute({
    ...saveEnvelope,
    output: {
      ...saveEnvelope.output,
      outcome: { kind: 'passed', reason: 'temporary-tray-settled-full' },
    },
  });
  assert.equal(forged.ok, false);
  if (!forged.ok) assert.equal(forged.error.code, 'unauthorized-run-envelope');
  assert.equal(saveHarness.counts.command, 1);

  const invalidReceiptHarness = createPostHarness({ invalidReceipt: true });
  const invalidReceiptResult = await invalidReceiptHarness.phase.execute(
    createEnvelope(
      invalidReceiptHarness.catalog,
      invalidReceiptHarness.authority,
      'passed',
    ),
  );
  assert.equal(invalidReceiptResult.ok, false);
  if (!invalidReceiptResult.ok) {
    assert.equal(invalidReceiptResult.error.code, 'progression-receipt-invalid');
    const cause = invalidReceiptResult.error.cause as Record<string, unknown>;
    assert.equal(cause.commandCommit, 'committed');
    assert.equal(cause.persisted, false);
  }
  assert.deepEqual(invalidReceiptHarness.trace, ['command']);

  for (const options of [
    { commandThrows: true },
    { malformedCommand: true },
  ]) {
    const indeterminateHarness = createPostHarness(options);
    const indeterminate = await indeterminateHarness.phase.execute(
      createEnvelope(
        indeterminateHarness.catalog,
        indeterminateHarness.authority,
        'passed',
      ),
    );
    assert.equal(indeterminate.ok, false);
    if (!indeterminate.ok) {
      const cause = indeterminate.error.cause as Record<string, unknown>;
      assert.equal(cause.commandCommit, 'indeterminate');
      assert.equal(cause.persisted, false);
    }
    assert.equal(indeterminateHarness.counts.save, 0);
  }

  const publisherHarness = createPostHarness({ throwEventPublisher: true });
  const publisher = await publisherHarness.phase.execute(createEnvelope(
    publisherHarness.catalog,
    publisherHarness.authority,
    'passed',
  ));
  assert.equal(publisher.ok, false);
  if (!publisher.ok) {
    assert.equal(publisher.error.code, 'progression-event-publish-failed');
    const cause = publisher.error.cause as Record<string, unknown>;
    assert.equal(cause.committed, true);
    assert.equal(cause.persisted, true);
  }
  assert.equal(publisherHarness.counts.navigate, 0);
});

test('GBX-S3-DUP-001 submits a repeated pass again, observes replay and skips save/event/navigation for that invocation', async () => {
  const harness = createPostHarness({ effects: ['advanced', 'replay'] });
  const envelope = createEnvelope(harness.catalog, harness.authority, 'passed');
  const first = await harness.phase.execute(envelope);
  const second = await harness.phase.execute(envelope);
  assert.equal(first.ok, true);
  assert.equal(second.ok, true);
  if (!first.ok || !second.ok) assert.fail('Expected advanced then replay.');
  assert.equal(first.value.progressionReceipt?.effect, 'advanced');
  assert.equal(second.value.progressionReceipt?.effect, 'replay');
  assert.equal(second.value.disposition, 'replay');
  assert.equal(second.value.persisted, false);
  assert.deepEqual(harness.trace, [
    'command', 'save', 'event', 'navigate', 'command',
  ]);
  assert.deepEqual(harness.counts, {
    command: 2, save: 1, event: 1, navigate: 1,
  });
});

function createPostHarness(options: Readonly<{
  effect?: RecordPassedLevelReceipt['effect'];
  effects?: readonly RecordPassedLevelReceipt['effect'][];
  commandError?: boolean;
  commandThrows?: boolean;
  malformedCommand?: boolean;
  invalidReceipt?: boolean;
  saveError?: boolean;
  throwEventHandler?: boolean;
  throwEventPublisher?: boolean;
}> = {}): PostHarness {
  const trace: string[] = [];
  const counts = { command: 0, save: 0, event: 0, navigate: 0 };
  const summary = mustValue(createLevelCatalogSummary(
    JSON.parse(catalogText),
    sha256,
  ));
  const catalog: LevelCatalogCapability = Object.freeze({
    getSummary: () => summary,
    getAvailability: (levelIndex) =>
      getLevelCatalogAvailability(summary, levelIndex),
  });
  const effects = [...(options.effects ?? [])];
  const progression: LevelProgressionCapability = Object.freeze({
    getLevelState(levelIndex) {
      return validateLevelProgressionLevelState({
        kind: 'playable', levelIndex,
      }, catalog);
    },
    async recordPassedLevel(runId, levelIndex) {
      counts.command += 1;
      trace.push('command');
      if (options.commandThrows) throw new Error('Injected command throw.');
      if (options.malformedCommand) return { malformed: true } as never;
      if (options.commandError) {
        return err(Object.freeze({
          code: 'level-locked' as const,
          levelIndex: levelIndex as never,
          message: 'Injected command error.',
        }));
      }
      if (options.invalidReceipt) {
        return ok(Object.freeze({
          effect: 'advanced',
          runId: 'wrong-run-id',
          levelIndex,
        }) as never);
      }
      const receipt = validateRecordPassedLevelReceipt({
        effect: effects.shift() ?? options.effect ?? 'advanced',
        runId,
        levelIndex,
      }, catalog);
      return receipt.ok ? ok(receipt.value) : err(receipt.error);
    },
  });
  const save: ProgressionSavePort = Object.freeze({
    async saveProgression() {
      counts.save += 1;
      trace.push('save');
      return options.saveError
        ? err(Object.freeze({
          code: 'save-failed' as const,
          message: 'Injected save failure.',
        }))
        : ok(Object.freeze({ persisted: true as const }));
    },
  });
  const events = new EventHub(options.throwEventPublisher ? {
    debug() {},
    info() {},
    warn() {},
    error() { throw new Error('Injected EventHub logger throw.'); },
  } : undefined);
  events.subscribe(SCREW_PUZZLE_PROGRESSION_CHANGED, () => {
    counts.event += 1;
    trace.push('event');
  });
  if (options.throwEventHandler) {
    events.subscribe(SCREW_PUZZLE_PROGRESSION_CHANGED, () => {
      throw new Error('Injected noncritical observer failure.');
    });
  }
  if (options.throwEventPublisher) {
    events.subscribe(SCREW_PUZZLE_PROGRESSION_CHANGED, () => {
      throw new Error('Injected handler failure for throwing logger.');
    });
  }
  const authority = new ScrewPuzzleRunAuthority();
  const phase = new ScrewPuzzlePostPhase(
    catalog,
    progression,
    save,
    events,
    {
      afterProgressionChange() {
        counts.navigate += 1;
        trace.push('navigate');
      },
    },
    authority,
  );
  return { summary, catalog, phase, authority, trace, counts };
}

function createEnvelope(
  catalog: LevelCatalogCapability,
  authority: ScrewPuzzleRunAuthority,
  outcome: 'passed' | 'failed',
  authorize = true,
): ScrewPuzzleCompletedRun {
  const input = mustValue(createScrewPuzzleRunInput({
    levelIndex: 5,
    randomSeed: 18,
  }));
  const context = mustValue(createGearboxOutputValidationContext(catalog, input));
  const output = validateScrewPuzzleRunOutput(
    outcome === 'passed' ? passOutput(context) : failedOutput(context),
    context,
  );
  if (!output.ok) assert.fail(JSON.stringify(output.error));
  const envelope = createScrewPuzzleCompletedRun({
    runId: mustValue(createRunId('post-run')),
    input,
    output: output.value,
    startedAtMs: 10,
    endedAtMs: 20,
  }, context);
  const run = mustValue(envelope);
  if (authorize) {
    const registered = authority.register(run, context);
    if (!registered.ok) assert.fail(JSON.stringify(registered.error));
  }
  return run;
}

function passOutput(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): unknown {
  const total = context.startFacts.totalScrewCount;
  return {
    outcome: { kind: 'passed', reason: 'board-cleared' },
    resolvedLevel: { ...context.resolvedLevel },
    board: {
      totalPlateCount: context.resolvedLevel.expectedPlateCount,
      totalScrewCount: total,
      removedScrewCount: total,
      matchedScrewCount: total,
      temporaryTrayScrewCount: 0,
      remainingScrewCount: 0,
    },
    byColor: context.startFacts.colorInventory.map((row) => ({
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount: row.totalScrewCount,
      temporaryTrayScrewCount: 0,
      remainingScrewCount: 0,
    })),
    destination: {
      completedTargetBoxCount: context.resolvedLevel.expectedTripleCount,
      targetBoxCommittedScrewCount: total,
      temporaryTrayCommittedScrewCount: 0,
      remainingTargetColorQueueCount: 0,
    },
    settlement: settled(),
  };
}

function failedOutput(
  context: CanonicalScrewPuzzleRunOutputValidationContext,
): unknown {
  let matched = 3;
  let temporary = 5;
  const byColor = context.startFacts.colorInventory.map((row) => {
    const matchedScrewCount = Math.min(row.totalScrewCount, matched);
    matched -= matchedScrewCount;
    const temporaryTrayScrewCount = Math.min(
      row.totalScrewCount - matchedScrewCount,
      temporary,
    );
    temporary -= temporaryTrayScrewCount;
    return {
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount,
      temporaryTrayScrewCount,
      remainingScrewCount:
        row.totalScrewCount - matchedScrewCount - temporaryTrayScrewCount,
    };
  });
  return {
    outcome: { kind: 'failed', reason: 'temporary-tray-settled-full' },
    resolvedLevel: { ...context.resolvedLevel },
    board: {
      totalPlateCount: context.resolvedLevel.expectedPlateCount,
      totalScrewCount: context.startFacts.totalScrewCount,
      removedScrewCount: 8,
      matchedScrewCount: 3,
      temporaryTrayScrewCount: 5,
      remainingScrewCount: context.startFacts.totalScrewCount - 8,
    },
    byColor,
    destination: {
      completedTargetBoxCount: 1,
      targetBoxCommittedScrewCount: 3,
      temporaryTrayCommittedScrewCount: 5,
      remainingTargetColorQueueCount:
        context.resolvedLevel.expectedTripleCount - 4,
    },
    settlement: settled(),
  };
}

function settled() {
  return {
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeReplacementCount: 0,
    activeDrainCount: 0,
    pendingTerminalTransactionCount: 0,
  };
}

function mustValue<T, E>(result: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly error: E }): T {
  assert.equal(result.ok, true, result.ok ? undefined : JSON.stringify(result.error));
  if (!result.ok) assert.fail(JSON.stringify(result.error));
  return result.value;
}

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}
