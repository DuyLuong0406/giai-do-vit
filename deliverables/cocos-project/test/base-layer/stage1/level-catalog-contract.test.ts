import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import {
  BASE_CONTRACT_WORKFLOW_AUTHORITY,
  BASE_STAGE1_ACCEPTANCE_IDS,
  CONFIGURED_BASE_AUDIO_CUE_IDS,
  CONFIGURED_FIRST_CLEAR_SECONDS,
  CONFIGURED_LEVEL_IDS,
  CONFIGURED_PALETTE_IDS,
  CONFIGURED_SOURCE_LAYOUT_IDS,
  createBaseRunOutputValidationContext,
  createBaseRuntimeError,
  createCancelledRunError,
  createLevelCatalogContract,
  createSeededRunStartFacts,
  createScrewPuzzleRunInput,
  FORBIDDEN_LEVEL_DATA_SOURCES,
  LEVEL_CATALOG_CANONICAL_DIGEST,
  LEVEL_CATALOG_CONFIG_VERSION,
  LEVEL_CATALOG_DIGEST_ALGORITHM,
  LEVEL_CATALOG_ID,
  LEVEL_CATALOG_RUNTIME_APPROVED,
  LEVEL_CATALOG_SCHEMA_VERSION,
  LEVEL_CATALOG_STATUS,
  LEVEL_DEFINITION_REVISION,
  canonicalizeCatalogForDigest,
  resolveLevelSnapshot,
  validateScrewPuzzleRunOutput,
  type BaseRunCompletion,
  type BaseRunError,
  type BaseRunOutputValidationContext,
  type LevelCatalogContract,
  type ResolvedLevelSnapshot,
  type ScrewPuzzleRunOutput,
} from '../../../assets/app/gameplay/contracts/level-catalog.ts';

const catalogPath = 'docs/base-layer/config/level-catalog.proposed.json';
const catalogText = readFileSync(catalogPath, 'utf8');
const catalogJson = JSON.parse(catalogText) as Record<string, unknown>;
const measurementSeeds = [0, 305419896, 3735928559] as const;
const levelEightSourceParityFixtures = [
  {
    randomSeed: 0,
    assignmentDigest:
      '96914d7fa6c722290b737198dcd493554803e204edbff3db00846297bac12e43',
    targetColorQueueDigest:
      '2e2330b499754ce9f999658fdb912713eae34b10e5bdcf22b678042ab6105367',
    initialStateDigest:
      '512f23270b39119e76adc364770e03b51f27e02c1df0bab78627f56a01b17e6e',
  },
  {
    randomSeed: 0x1234_5678,
    assignmentDigest:
      '357580c5676f4ad3a187fb0b62b27a5a1b443b97005d508c877cb06aaa6f45c3',
    targetColorQueueDigest:
      '894160907713b291d33caab8eceff9f143abf497963a9aabcaeb3581e53b5020',
    initialStateDigest:
      '1683501f6692caf5c71426207e134c7b13b24bf1f2cbaf54dfe184e12ce05bb5',
  },
  {
    randomSeed: 0xdead_beef,
    assignmentDigest:
      '6bc3c1c329ea5759acb55eaa588a78918fb7674de53c6bd8347ce6853dddff5b',
    targetColorQueueDigest:
      '4870ec3e0753e30e32aac01c08c3f76def3017c605b25a9601b0c59e0d93b2d5',
    initialStateDigest:
      'da22d768bc9690c123775da8d94f98a5f1ac5a1710f24344fac570677cfbaa29',
  },
] as const;

test('Stage 1 separates corrected Gate 0 workflow approval from catalog facts', () => {
  assert.deepEqual(BASE_CONTRACT_WORKFLOW_AUTHORITY, {
    approvalId: 'PRJ-G0-CORRECTED-APPROVAL-001',
    approvedBaselineCommit: 'ccef8ae43a765806a73e9452bdc178aad60ad9df',
    correctedGate0: 'approved',
    stage1: 'active-contract-refreeze-only',
    gate1: 'closed',
    stage2: 'closed',
    runtimeGameplay: 'closed',
    playerVisibleProduction: 'closed',
    catalogArtifact: {
      status: 'candidate-awaiting-gate0-approval',
      runtimeApproved: false,
    },
  });
  assert.equal(catalogJson.schemaVersion, LEVEL_CATALOG_SCHEMA_VERSION);
  assert.equal(catalogJson.catalogId, LEVEL_CATALOG_ID);
  assert.equal(catalogJson.configVersion, LEVEL_CATALOG_CONFIG_VERSION);
  assert.equal(catalogJson.status, LEVEL_CATALOG_STATUS);
  assert.equal(catalogJson.runtimeApproved, LEVEL_CATALOG_RUNTIME_APPROVED);
  assert.equal(LEVEL_DEFINITION_REVISION, 3);
  assert.equal(BASE_STAGE1_ACCEPTANCE_IDS.length, 17);
  assert.equal(new Set(BASE_STAGE1_ACCEPTANCE_IDS).size, 17);
});

test('canonical catalog digest ignores formatting/key order but rejects semantic and array-order drift', () => {
  const canonical = mustValue(canonicalizeCatalogForDigest(catalogJson));
  assert.equal(sha256(canonical), LEVEL_CATALOG_CANONICAL_DIGEST);
  assert.equal(
    (catalogJson.catalogDigest as Record<string, unknown>).algorithm,
    LEVEL_CATALOG_DIGEST_ALGORITHM,
  );
  assert.equal(
    (catalogJson.catalogDigest as Record<string, unknown>).value,
    LEVEL_CATALOG_CANONICAL_DIGEST,
  );

  const reformatted = JSON.parse(JSON.stringify(catalogJson, null, 4));
  const reversedKeys = reverseObjectKeys(catalogJson);
  assert.equal(
    sha256(mustValue(canonicalizeCatalogForDigest(reformatted))),
    LEVEL_CATALOG_CANONICAL_DIGEST,
  );
  assert.equal(
    sha256(mustValue(canonicalizeCatalogForDigest(reversedKeys))),
    LEVEL_CATALOG_CANONICAL_DIGEST,
  );
  assert.equal(createLevelCatalogContract(reformatted, sha256).ok, true);
  assert.equal(createLevelCatalogContract(reversedKeys, sha256).ok, true);

  const semanticDrift = structuredClone(catalogJson);
  levelAt(semanticDrift, 0).balance.expectedFirstClearSeconds = 76;
  assertErrorCode(
    createLevelCatalogContract(semanticDrift, sha256),
    'level-config-integrity',
  );

  const arrayOrderDrift = structuredClone(catalogJson);
  const levels = arrayOrderDrift.levels as unknown[];
  [levels[0], levels[1]] = [levels[1], levels[0]];
  assertErrorCode(
    createLevelCatalogContract(arrayOrderDrift, sha256),
    'level-config-integrity',
  );

  const unknownRoot = { ...catalogJson, fallbackLevelId: 'level-01' };
  assertErrorCode(
    createLevelCatalogContract(unknownRoot, sha256),
    'invalid-level-config',
  );
});

test('catalog contract freezes exact v2/revision-3 IDs, mappings, totals, provenance and duration', () => {
  const contract = approvedContract();
  assert.equal(Object.isFrozen(contract), true);
  assert.equal(Object.isFrozen(contract.identity), true);
  assert.equal(Object.isFrozen(contract.entries), true);
  assert.deepEqual(
    contract.entries.map((entry) => entry.levelId),
    [...CONFIGURED_LEVEL_IDS],
  );
  assert.deepEqual(
    contract.entries.map((entry) => entry.sourceLayoutId),
    [...CONFIGURED_SOURCE_LAYOUT_IDS],
  );
  assert.deepEqual(
    contract.entries.map((entry) => entry.expectedFirstClearSeconds),
    [...CONFIGURED_FIRST_CLEAR_SECONDS],
  );
  assert.equal(
    contract.entries.reduce(
      (sum, entry) => sum + entry.expectedFirstClearSeconds,
      0,
    ),
    1800,
  );
  assert.equal(contract.entries.every((entry) =>
    entry.revision === 3
    && entry.proposalClassification === 'source-aligned-project-candidate'
    && entry.proposalDecisionStatus === LEVEL_CATALOG_STATUS
    && entry.sourceAuthority === 'inferred-compiled-build-static'
    && entry.durationStatus === 'provisional-tuning-hypothesis'
    && entry.runtimeTimeLimitAllowed === false), true);
  assert.deepEqual(
    contract.entries.slice(8).map((entry) => ({
      entryKind: entry.entryKind,
      reusesLevelId: entry.reusesLevelId,
    })),
    [
      { entryKind: 'explicit-repeat', reusesLevelId: 'level-03' },
      { entryKind: 'explicit-repeat', reusesLevelId: 'level-04' },
    ],
  );
  assert.deepEqual(contract.sourceSummary, {
    uniqueAuthoredLayoutCount: 8,
    uniqueAuthoredPlateCount: 104,
    uniqueAuthoredHoleCount: 393,
    uniqueAuthoredTripleCount: 131,
  });
  assert.deepEqual(contract.configuredSummary, {
    explicitLevelCount: 10,
    boardCount: 10,
    configuredPlateCount: 132,
    configuredHoleCount: 498,
    configuredTripleCount: 166,
  });
  assert.deepEqual(
    contract.authorityPolicy.forbiddenSources,
    FORBIDDEN_LEVEL_DATA_SOURCES,
  );
});

test('catalog contract detaches definitions and exact lookup has no fallback', () => {
  const mutableCatalog = structuredClone(catalogJson);
  const contract = mustValue(createLevelCatalogContract(mutableCatalog, sha256));
  const input = mustValue(createScrewPuzzleRunInput({
    levelIndex: 0,
    randomSeed: 0,
  }));
  const snapshot = mustValue(resolveLevelSnapshot(contract, input));
  levelAt(mutableCatalog, 0).levelId = 'level-10';

  assert.equal(snapshot.identity.levelId, 'level-01');
  assert.equal(snapshot.identity.sourceLayoutId, 'Customs1');
  assert.equal(snapshot.identity.levelRevision, 3);
  assert.equal(snapshot.identity.status, LEVEL_CATALOG_STATUS);
  assert.equal(snapshot.identity.runtimeApproved, false);
  assert.equal(Object.isFrozen(snapshot), true);
  assert.equal(Object.isFrozen(snapshot.identity), true);
  assert.equal(Object.isFrozen(snapshot.definition), true);
  assert.equal(snapshot.definition.levelId, 'level-01');

  const missingInput = mustValue(createScrewPuzzleRunInput({
    levelIndex: 10,
    randomSeed: 0,
  }));
  assertErrorCode(
    resolveLevelSnapshot(contract, missingInput),
    'level-not-found',
  );
  assertErrorCode(
    resolveLevelSnapshot(contract, {
      levelIndex: 0,
      randomSeed: 0,
    } as never),
    'invalid-input',
  );
});

test('RunInput accepts only immutable levelIndex/randomSeed and validates scalar domains', () => {
  const input = mustValue(createScrewPuzzleRunInput({
    levelIndex: 9,
    randomSeed: 0xffff_ffff,
  }));
  assert.deepEqual(Reflect.ownKeys(input), ['levelIndex', 'randomSeed']);
  assert.equal(Object.isFrozen(input), true);
  assert.equal(input.levelIndex, 9);
  assert.equal(input.randomSeed, 0xffff_ffff);

  for (const value of [
    { levelIndex: 0 },
    { randomSeed: 0 },
    { levelIndex: -1, randomSeed: 0 },
    { levelIndex: 0.5, randomSeed: 0 },
    { levelIndex: 0, randomSeed: -1 },
    { levelIndex: 0, randomSeed: 0x1_0000_0000 },
    { levelIndex: 0, randomSeed: 0, levelId: 'level-01' },
    { levelIndex: 0, randomSeed: 0, geometry: {} },
    { levelIndex: 0, randomSeed: 0, expectedFirstClearSeconds: 75 },
    { levelIndex: 0, randomSeed: 0, reward: 50 },
  ]) {
    assertErrorCode(createScrewPuzzleRunInput(value), 'invalid-input');
  }
});

test('all ten levels reproduce whole-board inventory and target queues for three seeds', () => {
  const contract = approvedContract();
  let boardChecks = 0;
  let queueChecks = 0;
  for (let levelIndex = 0; levelIndex < CONFIGURED_LEVEL_IDS.length; levelIndex += 1) {
    for (const randomSeed of measurementSeeds) {
      const first = startContext(contract, levelIndex, randomSeed);
      const replay = startContext(contract, levelIndex, randomSeed);
      const sourceParity = buildShuffleOracle(
        first.resolvedLevel.expectedTripleCount,
        randomSeed,
        true,
      );
      const withoutTerminalNoOp = buildShuffleOracle(
        first.resolvedLevel.expectedTripleCount,
        randomSeed,
        false,
      );
      assert.deepEqual(first.startFacts, replay.startFacts);
      assert.deepEqual(sourceParity.colors, withoutTerminalNoOp.colors);
      assert.deepEqual(
        sourceParity.targetColorQueue,
        withoutTerminalNoOp.targetColorQueue,
      );
      assert.deepEqual(
        first.startFacts.assignments.map((assignment) => assignment.paletteId),
        sourceParity.colors,
      );
      assert.deepEqual(
        first.startFacts.targetColorQueue,
        sourceParity.targetColorQueue,
      );
      assert.equal(
        first.startFacts.assignments.length,
        first.resolvedLevel.expectedHoleCount,
      );
      assert.equal(
        first.startFacts.targetColorQueue.length,
        first.resolvedLevel.expectedTripleCount,
      );
      assert.equal(first.startFacts.initialActiveBoxColors.length, 3);
      assert.equal(
        first.startFacts.replacementTargetColorQueue.length,
        first.resolvedLevel.expectedTripleCount - 3,
      );
      assert.equal(
        first.startFacts.colorInventory.reduce(
          (sum, row) => sum + row.totalScrewCount,
          0,
        ),
        first.resolvedLevel.expectedHoleCount,
      );
      assert.equal(first.startFacts.colorInventory.every(
        (row) => row.totalScrewCount % 3 === 0,
      ), true);
      assert.equal(
        first.startFacts.assignments[0].holeIndex,
        first.resolvedLevel.expectedHoleCount - 1,
      );
      assert.equal(
        first.startFacts.assignments.at(-1)?.holeIndex,
        0,
      );
      assert.equal(
        first.startFacts.trace.drawCount,
        first.resolvedLevel.expectedTripleCount
          + first.resolvedLevel.expectedHoleCount,
      );
      assert.equal(
        first.startFacts.trace.swapCount,
        first.resolvedLevel.expectedHoleCount,
      );
      assert.equal(
        sourceParity.drawCount,
        first.resolvedLevel.expectedTripleCount
          + first.resolvedLevel.expectedHoleCount,
      );
      assert.equal(
        withoutTerminalNoOp.drawCount,
        sourceParity.drawCount - 1,
      );
      assert.equal(sourceParity.swapCount, first.resolvedLevel.expectedHoleCount);
      assert.equal(
        withoutTerminalNoOp.swapCount,
        first.resolvedLevel.expectedHoleCount - 1,
      );
      assert.ok(sourceParity.terminalStep);
      assert.equal(sourceParity.terminalStep.index, 0);
      assert.equal(sourceParity.terminalStep.swapIndex, 0);
      assert.equal(
        sourceParity.terminalStep.paletteBefore,
        sourceParity.terminalStep.paletteAfter,
      );
      for (const digest of [
        first.startFacts.trace.assignmentDigest,
        first.startFacts.trace.targetColorQueueDigest,
        first.startFacts.trace.initialStateDigest,
      ]) {
        assert.match(digest, /^[a-f0-9]{64}$/);
      }
      boardChecks += 1;
      queueChecks += 1;
    }
  }
  assert.equal(boardChecks, 30);
  assert.equal(queueChecks, 30);
  assert.notEqual(
    startContext(contract, 7, 0).startFacts.trace.initialStateDigest,
    startContext(contract, 7, 305419896).startFacts.trace.initialStateDigest,
  );
  for (const fixture of levelEightSourceParityFixtures) {
    const facts = startContext(contract, 7, fixture.randomSeed).startFacts;
    assert.equal(facts.trace.assignmentDigest, fixture.assignmentDigest);
    assert.equal(
      facts.trace.targetColorQueueDigest,
      fixture.targetColorQueueDigest,
    );
    assert.equal(facts.trace.initialStateDigest, fixture.initialStateDigest);
  }
});

test('catalog media remains source evidence with null runtime paths and five Base cues', () => {
  const registries = catalogJson.registries as Record<string, unknown>;
  const resources = [
    ...(registries.assetRefs as Array<Record<string, unknown>>),
    ...(registries.audioRefs as Array<Record<string, unknown>>),
  ];
  assert.equal(resources.every((entry) => entry.runtimePath === null), true);
  for (let index = 0; index < CONFIGURED_LEVEL_IDS.length; index += 1) {
    const media = levelAt(catalogJson, index).media;
    assert.deepEqual(media.audioCueIds, [...CONFIGURED_BASE_AUDIO_CUE_IDS]);
  }
});

test('factual pass output is frozen, identity-bound and contains no downstream decisions', () => {
  const context = startContext(approvedContract(), 2, 0);
  const output = mustValue(validateScrewPuzzleRunOutput(
    passedOutput(context),
    context,
  ));
  assert.equal(Object.isFrozen(output), true);
  assert.equal(Object.isFrozen(output.board), true);
  assert.equal(Object.isFrozen(output.byColor), true);
  assert.deepEqual(output.outcome, {
    kind: 'passed',
    reason: 'board-cleared',
  });
  assert.equal(output.board.remainingScrewCount, 0);
  assert.equal(output.board.temporaryTrayScrewCount, 0);
  assert.equal(
    output.destination.completedTargetBoxCount,
    context.resolvedLevel.expectedTripleCount,
  );
  for (const forbidden of [
    'levelDefinition',
    'geometry',
    'reward',
    'firstClear',
    'x2',
    'progression',
    'save',
    'route',
    'resultScreen',
    'nextLevel',
  ]) {
    assert.equal(hasOwnKeyDeep(output, forbidden), false);
  }

  const extra = { ...passedOutput(context), reward: 50 };
  assertRuntimeInvariant(extra, context, 'output-shape');
  const wrongIdentity = passedOutput(context);
  wrongIdentity.resolvedLevel.catalogDigest = '0'.repeat(64);
  assertRuntimeInvariant(
    wrongIdentity,
    context,
    'resolved-level-identity',
  );
});

test('factual failure requires five settled tray commits, remaining screws and conservation', () => {
  const context = startContext(approvedContract(), 0, 0);
  const failure = failedOutput(context);
  const validated = mustValue(validateScrewPuzzleRunOutput(failure, context));
  assert.deepEqual(validated.outcome, {
    kind: 'failed',
    reason: 'temporary-tray-settled-full',
  });
  assert.equal(validated.board.temporaryTrayScrewCount, 5);
  assert.equal(validated.board.remainingScrewCount > 0, true);
  assert.deepEqual(validated.settlement, {
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeReplacementCount: 0,
    activeDrainCount: 0,
    pendingTerminalTransactionCount: 0,
  });

  const onlyFour = failedOutput(context);
  moveOneTemporaryScrewBackToBoard(onlyFour);
  assertRuntimeInvariant(onlyFour, context, 'failed-terminal');

  const outstanding = failedOutput(context);
  outstanding.settlement.outstandingReservationCount = 1;
  assertRuntimeInvariant(outstanding, context, 'terminal-settlement');

  const brokenColorTotal = failedOutput(context);
  brokenColorTotal.byColor[0].remainingScrewCount += 1;
  assertRuntimeInvariant(
    brokenColorTotal,
    context,
    'color-facts-accounting',
  );

  const tooManyActiveTargetColors = failedOutput(context);
  tooManyActiveTargetColors.destination.remainingTargetColorQueueCount = 0;
  assertRuntimeInvariant(
    tooManyActiveTargetColors,
    context,
    'destination-accounting',
  );

  const hiddenCompletedBox = failedOutput(context);
  hiddenCompletedBox.destination.completedTargetBoxCount = 0;
  hiddenCompletedBox.destination.remainingTargetColorQueueCount = 2;
  assertRuntimeInvariant(
    hiddenCompletedBox,
    context,
    'destination-completed-box-accounting',
  );

  const pendingReplacement = failedOutput(context);
  pendingReplacement.destination.remainingTargetColorQueueCount = 2;
  assertRuntimeInvariant(
    pendingReplacement,
    context,
    'destination-queue-replacement-accounting',
  );

  const level02Context = startContext(approvedContract(), 1, 0);
  assertRuntimeInvariant(
    failedOutputWithFourPartialColors(level02Context),
    level02Context,
    'destination-active-color-capacity',
  );
});

test('cancel/runtime failures are typed no-output alternatives to normal completion', () => {
  const context = startContext(approvedContract(), 9, 0);
  const cancelled = mustValue(createCancelledRunError(context));
  assert.deepEqual(cancelled, {
    code: 'cancelled',
    reason: 'confirmed-exit',
    levelIndex: 9,
    levelId: 'level-10',
    cleanup: 'settled-idempotent',
    message: 'Run cancelled after idempotent Base cleanup; no normal output exists.',
  });
  const cancelledCompletion: BaseRunCompletion = {
    ok: false,
    error: cancelled,
  };
  assert.equal(cancelledCompletion.ok, false);
  assert.equal('value' in cancelledCompletion, false);

  const runtime = createBaseRuntimeError(
    'unexpected-base-fault',
    'Base stopped after cleanup.',
  );
  const runtimeCompletion: BaseRunCompletion = {
    ok: false,
    error: runtime,
  };
  assert.equal(runtimeCompletion.error.code, 'runtime-error');
  assert.equal('value' in runtimeCompletion, false);
  assertErrorCode(
    validateScrewPuzzleRunOutput(cancelled, context),
    'runtime-error',
  );
});

test('Base contract is independent and contains no withdrawn Neutral authority', () => {
  const source = readFileSync(
    'assets/app/gameplay/contracts/level-catalog.ts',
    'utf8',
  );
  assert.equal(source.includes(['../..', '/contracts/'].join('')), false);
  for (const retiredTerm of [
    ['phase', 'Count'].join(''),
    ['ra', 'ck'].join(''),
    ['all-', 'phases-cleared'].join(''),
    ['1.0', '.1'].join(''),
    ['levelDefinition', 'Digest'].join(''),
    ['exact pack', 'aged bytes'].join(''),
  ]) {
    assert.equal(source.toLowerCase().includes(retiredTerm.toLowerCase()), false);
  }
  assert.doesNotMatch(
    source,
    /FeatureRegistry|EventHub|wallet|storage|retention|progression mutation/i,
  );
  assert.match(
    source,
    /game-kit\/src\/core\/result\.ts/,
  );
});

function approvedContract(): Readonly<LevelCatalogContract> {
  return mustValue(createLevelCatalogContract(catalogJson, sha256));
}

function startContext(
  contract: Readonly<LevelCatalogContract>,
  levelIndex: number,
  randomSeed: number,
): Readonly<BaseRunOutputValidationContext> {
  const input = mustValue(createScrewPuzzleRunInput({ levelIndex, randomSeed }));
  const snapshot = mustValue(resolveLevelSnapshot(contract, input));
  const startFacts = mustValue(
    createSeededRunStartFacts(input, snapshot, sha256),
  );
  return mustValue(
    createBaseRunOutputValidationContext(input, snapshot, startFacts),
  );
}

type OraclePaletteId = (typeof CONFIGURED_PALETTE_IDS)[number];

interface ShuffleOracle {
  readonly colors: readonly OraclePaletteId[];
  readonly targetColorQueue: readonly OraclePaletteId[];
  readonly drawCount: number;
  readonly swapCount: number;
  readonly terminalStep: Readonly<{
    readonly index: number;
    readonly swapIndex: number;
    readonly paletteBefore: OraclePaletteId;
    readonly paletteAfter: OraclePaletteId;
  }> | null;
}

function buildShuffleOracle(
  tripleCount: number,
  randomSeed: number,
  includeTerminalNoOp: boolean,
): Readonly<ShuffleOracle> {
  const stream = createOracleMulberry32(randomSeed);
  const colors: OraclePaletteId[] = [];
  for (let tripleIndex = 0; tripleIndex < tripleCount; tripleIndex += 1) {
    const paletteId = CONFIGURED_PALETTE_IDS[
      Math.floor(stream.nextFloat() * CONFIGURED_PALETTE_IDS.length)
    ];
    colors.push(paletteId, paletteId, paletteId);
  }

  let swapCount = 0;
  let terminalStep: ShuffleOracle['terminalStep'] = null;
  const finalIndex = includeTerminalNoOp ? 0 : 1;
  for (let index = colors.length - 1; index >= finalIndex; index -= 1) {
    const swapIndex = Math.floor(stream.nextFloat() * (index + 1));
    const paletteBefore = colors[index];
    [colors[index], colors[swapIndex]] = [colors[swapIndex], colors[index]];
    swapCount += 1;
    if (index === 0) {
      terminalStep = Object.freeze({
        index,
        swapIndex,
        paletteBefore,
        paletteAfter: colors[index],
      });
    }
  }

  const occurrenceCounts = new Map<OraclePaletteId, number>();
  const targetColorQueue: OraclePaletteId[] = [];
  for (const paletteId of colors) {
    const occurrence = (occurrenceCounts.get(paletteId) ?? 0) + 1;
    occurrenceCounts.set(paletteId, occurrence);
    if ((occurrence - 1) % 3 === 0) targetColorQueue.push(paletteId);
  }

  return Object.freeze({
    colors: Object.freeze(colors),
    targetColorQueue: Object.freeze(targetColorQueue),
    drawCount: stream.drawCount,
    swapCount,
    terminalStep,
  });
}

function createOracleMulberry32(seed: number): {
  readonly nextFloat: () => number;
  readonly drawCount: number;
} {
  let state = seed >>> 0;
  let draws = 0;
  return {
    nextFloat(): number {
      state = (state + 0x6d2b79f5) >>> 0;
      let mixed = state;
      mixed = Math.imul(mixed ^ (mixed >>> 15), mixed | 1);
      mixed ^= mixed + Math.imul(mixed ^ (mixed >>> 7), mixed | 61);
      draws += 1;
      return ((mixed ^ (mixed >>> 14)) >>> 0) / 0x1_0000_0000;
    },
    get drawCount(): number {
      return draws;
    },
  };
}

interface MutableResolvedLevelFixture extends Record<string, unknown> {
  catalogDigest: string;
}

interface MutableColorFixture {
  paletteId: string;
  totalScrewCount: number;
  matchedScrewCount: number;
  temporaryTrayScrewCount: number;
  remainingScrewCount: number;
}

interface MutableOutputFixture {
  outcome: {
    kind: 'passed' | 'failed';
    reason: 'board-cleared' | 'temporary-tray-settled-full';
  };
  resolvedLevel: MutableResolvedLevelFixture;
  board: {
    totalPlateCount: number;
    totalScrewCount: number;
    removedScrewCount: number;
    matchedScrewCount: number;
    temporaryTrayScrewCount: number;
    remainingScrewCount: number;
  };
  byColor: MutableColorFixture[];
  destination: {
    completedTargetBoxCount: number;
    targetBoxCommittedScrewCount: number;
    temporaryTrayCommittedScrewCount: number;
    remainingTargetColorQueueCount: number;
  };
  settlement: {
    outstandingReservationCount: number;
    activeTransferCount: number;
    activeReplacementCount: number;
    activeDrainCount: number;
    pendingTerminalTransactionCount: number;
  };
}

function passedOutput(
  context: Readonly<BaseRunOutputValidationContext>,
): MutableOutputFixture {
  const byColor = context.startFacts.colorInventory.map((row) => ({
    paletteId: row.paletteId,
    totalScrewCount: row.totalScrewCount,
    matchedScrewCount: row.totalScrewCount,
    temporaryTrayScrewCount: 0,
    remainingScrewCount: 0,
  }));
  const totalScrewCount = context.startFacts.totalScrewCount;
  return {
    outcome: { kind: 'passed', reason: 'board-cleared' },
    resolvedLevel: {
      ...context.resolvedLevel,
    } as MutableResolvedLevelFixture,
    board: {
      totalPlateCount: context.resolvedLevel.expectedPlateCount,
      totalScrewCount,
      removedScrewCount: totalScrewCount,
      matchedScrewCount: totalScrewCount,
      temporaryTrayScrewCount: 0,
      remainingScrewCount: 0,
    },
    byColor,
    destination: {
      completedTargetBoxCount: context.resolvedLevel.expectedTripleCount,
      targetBoxCommittedScrewCount: totalScrewCount,
      temporaryTrayCommittedScrewCount: 0,
      remainingTargetColorQueueCount: 0,
    },
    settlement: settledFacts(),
  };
}

function failedOutput(
  context: Readonly<BaseRunOutputValidationContext>,
): MutableOutputFixture {
  let matchedBudget = 3;
  let temporaryBudget = 5;
  const byColor = context.startFacts.colorInventory.map((row) => {
    const matchedScrewCount = Math.min(row.totalScrewCount, matchedBudget);
    matchedBudget -= matchedScrewCount;
    const afterMatched = row.totalScrewCount - matchedScrewCount;
    const temporaryTrayScrewCount = Math.min(afterMatched, temporaryBudget);
    temporaryBudget -= temporaryTrayScrewCount;
    return {
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount,
      temporaryTrayScrewCount,
      remainingScrewCount:
        row.totalScrewCount - matchedScrewCount - temporaryTrayScrewCount,
    };
  });
  assert.equal(matchedBudget, 0);
  assert.equal(temporaryBudget, 0);
  return {
    outcome: {
      kind: 'failed',
      reason: 'temporary-tray-settled-full',
    },
    resolvedLevel: {
      ...context.resolvedLevel,
    } as MutableResolvedLevelFixture,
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
    settlement: settledFacts(),
  };
}

function failedOutputWithFourPartialColors(
  context: Readonly<BaseRunOutputValidationContext>,
): MutableOutputFixture {
  let partialBudget = 4;
  let temporaryBudget = 5;
  const byColor = context.startFacts.colorInventory.map((row) => {
    const matchedScrewCount =
      partialBudget > 0 && row.totalScrewCount > 0 ? 1 : 0;
    partialBudget -= matchedScrewCount;
    const afterMatched = row.totalScrewCount - matchedScrewCount;
    const temporaryTrayScrewCount = Math.min(afterMatched, temporaryBudget);
    temporaryBudget -= temporaryTrayScrewCount;
    return {
      paletteId: row.paletteId,
      totalScrewCount: row.totalScrewCount,
      matchedScrewCount,
      temporaryTrayScrewCount,
      remainingScrewCount:
        row.totalScrewCount - matchedScrewCount - temporaryTrayScrewCount,
    };
  });
  assert.equal(partialBudget, 0);
  assert.equal(temporaryBudget, 0);
  return {
    outcome: {
      kind: 'failed',
      reason: 'temporary-tray-settled-full',
    },
    resolvedLevel: {
      ...context.resolvedLevel,
    } as MutableResolvedLevelFixture,
    board: {
      totalPlateCount: context.resolvedLevel.expectedPlateCount,
      totalScrewCount: context.startFacts.totalScrewCount,
      removedScrewCount: 9,
      matchedScrewCount: 4,
      temporaryTrayScrewCount: 5,
      remainingScrewCount: context.startFacts.totalScrewCount - 9,
    },
    byColor,
    destination: {
      completedTargetBoxCount: 0,
      targetBoxCommittedScrewCount: 4,
      temporaryTrayCommittedScrewCount: 5,
      remainingTargetColorQueueCount:
        context.resolvedLevel.expectedTripleCount - 3,
    },
    settlement: settledFacts(),
  };
}

function settledFacts(): MutableOutputFixture['settlement'] {
  return {
    outstandingReservationCount: 0,
    activeTransferCount: 0,
    activeReplacementCount: 0,
    activeDrainCount: 0,
    pendingTerminalTransactionCount: 0,
  };
}

function moveOneTemporaryScrewBackToBoard(
  output: MutableOutputFixture,
): void {
  const row = output.byColor.find(
    (candidate) => candidate.temporaryTrayScrewCount > 0,
  );
  if (!row) assert.fail('Expected one temporary screw.');
  row.temporaryTrayScrewCount -= 1;
  row.remainingScrewCount += 1;
  output.board.temporaryTrayScrewCount -= 1;
  output.board.removedScrewCount -= 1;
  output.board.remainingScrewCount += 1;
  output.destination.temporaryTrayCommittedScrewCount -= 1;
}

function levelAt(
  catalog: Record<string, unknown>,
  index: number,
): MutableCatalogLevel {
  return (catalog.levels as MutableCatalogLevel[])[index];
}

interface MutableCatalogLevel extends Record<string, unknown> {
  levelId: unknown;
  balance: Record<string, unknown>;
  media: Record<string, unknown>;
}

function reverseObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(reverseObjectKeys);
  if (typeof value !== 'object' || value === null) return value;
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .reverse()
      .map(([key, child]) => [key, reverseObjectKeys(child)]),
  );
}

function assertRuntimeInvariant(
  value: unknown,
  context: Readonly<BaseRunOutputValidationContext>,
  invariant: string,
): void {
  const result = validateScrewPuzzleRunOutput(value, context);
  assert.equal(result.ok, false);
  if (result.ok) assert.fail(`Expected runtime invariant ${invariant}.`);
  assert.equal(result.error.code, 'runtime-error');
  if (result.error.code === 'runtime-error') {
    assert.equal(result.error.invariant, invariant);
  }
}

function assertErrorCode<T>(
  result:
    | { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: BaseRunError },
  code: BaseRunError['code'],
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail(`Expected ${code}, received success.`);
  assert.equal(result.error.code, code);
}

function mustValue<T, E>(
  result:
    | { readonly ok: true; readonly value: T }
    | { readonly ok: false; readonly error: E },
): T {
  if (!result.ok) {
    assert.fail(`Expected success, received ${JSON.stringify(result.error)}.`);
  }
  return result.value;
}

function hasOwnKeyDeep(value: unknown, target: string): boolean {
  if (typeof value !== 'object' || value === null) return false;
  if (Reflect.ownKeys(value).includes(target)) return true;
  return Reflect.ownKeys(value).some((key) =>
    hasOwnKeyDeep((value as Record<PropertyKey, unknown>)[key], target));
}

function sha256(value: string): string {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

const outputTypeWitness: Readonly<ScrewPuzzleRunOutput> | undefined = undefined;
const snapshotTypeWitness: Readonly<ResolvedLevelSnapshot> | undefined = undefined;
void outputTypeWitness;
void snapshotTypeWitness;
