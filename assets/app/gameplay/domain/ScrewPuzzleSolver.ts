import type { Result } from '../../../game-kit/src/core/result.ts';
import type { PreparedRuntimeLevel } from '../config/runtime-config.ts';
import type {
  PaletteId,
  ScrewPuzzleRunOutput,
} from '../contracts/level-catalog.ts';
import { sha256Utf8 } from '../crypto/sha256.ts';
import {
  ScrewPuzzleDomain,
  type DestinationReservation,
  type DomainActionTraceRow,
  type DomainSnapshot,
} from './ScrewPuzzleDomain.ts';

export const SCREW_PUZZLE_SOLVER_ID =
  'source-order-greedy-with-deterministic-beam-v1' as const;

export interface SolverOptions {
  readonly beamWidth?: number;
  readonly maxCandidatesPerState?: number;
  readonly maxExpandedStates?: number;
  readonly monotonicNow?: () => number;
}

export interface SolverMetrics {
  readonly greedyRolloutCount: number;
  readonly expandedStateCount: number;
  readonly peakBeamWidth: number;
  readonly actionCount: number;
  readonly durationMilliseconds: number | null;
}

export interface SolverAction {
  readonly sequence: number;
  readonly holeId: string;
  readonly destination: Readonly<DestinationReservation>;
  readonly beforeChecksum: string;
  readonly afterChecksum: string;
}

export interface SolverArtifact {
  readonly schemaVersion: 1;
  readonly solverId: typeof SCREW_PUZZLE_SOLVER_ID;
  readonly levelIndex: number;
  readonly randomSeed: number;
  readonly catalogDigest: string;
  readonly sourceLayoutDigest: string;
  readonly deterministicStartDigest: string;
  readonly initialChecksum: string;
  readonly actions: readonly Readonly<SolverAction>[];
  readonly terminal: 'passed';
  readonly finalChecksum: string;
  readonly outputDigest: string;
  readonly metrics: Readonly<SolverMetrics>;
}

export interface SolverSolution {
  readonly artifact: Readonly<SolverArtifact>;
  readonly output: Readonly<ScrewPuzzleRunOutput>;
  readonly actionTrace: readonly Readonly<DomainActionTraceRow>[];
}

export interface SolverError {
  readonly code: 'solver-failed';
  readonly reason: 'dead-end' | 'search-budget' | 'invalid-completion';
  readonly levelIndex: number;
  readonly randomSeed: number;
  readonly expandedStateCount: number;
  readonly message: string;
}

interface SearchNode {
  readonly domain: ScrewPuzzleDomain;
  readonly actions: readonly string[];
  readonly score: number;
}

interface SearchStats {
  expandedStateCount: number;
  peakBeamWidth: number;
}

export function solvePreparedRuntimeLevel(
  level: Readonly<PreparedRuntimeLevel>,
  options: Readonly<SolverOptions> = {},
): Result<Readonly<SolverSolution>, Readonly<SolverError>> {
  const startedAt = options.monotonicNow?.();
  const stats: SearchStats = { expandedStateCount: 0, peakBeamWidth: 1 };
  const greedyStrategies = [
    'matching-source-order',
    'source-order',
    'matching-clear-plate',
    'matching-queue-order',
    'queue-clear-plate',
    'matching-source-order-reverse-ties',
  ] as const;
  for (const strategy of greedyStrategies) {
    const rollout = greedyRollout(level, strategy, stats);
    if (rollout) {
      return finalizeSolution(
        level,
        rollout,
        greedyStrategies.indexOf(strategy) + 1,
        stats,
        startedAt,
        options.monotonicNow,
      );
    }
  }

  const maxExpandedStates = options.maxExpandedStates ?? 250_000;
  const beamWidth = options.beamWidth ?? 192;
  const maxCandidates = options.maxCandidatesPerState ?? 14;
  let beam: SearchNode[] = [{
    domain: ScrewPuzzleDomain.fromPrepared(level),
    actions: Object.freeze([]),
    score: 0,
  }];
  for (let depth = 0; depth < level.board.holes.length; depth += 1) {
    const nextByChecksum = new Map<string, SearchNode>();
    for (const node of beam) {
      const ordered = orderCandidates(
        node.domain,
        node.domain.legalTapIds(),
        'matching-source-order',
      ).slice(0, maxCandidates);
      for (const holeId of ordered) {
        if (stats.expandedStateCount >= maxExpandedStates) {
          return failure(solverError(
            level,
            'search-budget',
            stats.expandedStateCount,
            `Legal solver exhausted ${maxExpandedStates} deterministic state expansions.`,
          ));
        }
        stats.expandedStateCount += 1;
        const child = node.domain.fork();
        const tap = child.tapAndSettleLifecycle(holeId);
        const settlement = tap.settlement;
        if (settlement?.kind !== 'committed' || settlement.terminal === 'failed') continue;
        const actions = Object.freeze([...node.actions, holeId]);
        if (settlement.terminal === 'passed') {
          return finalizeSolution(
            level,
            actions,
            greedyStrategies.length,
            stats,
            startedAt,
            options.monotonicNow,
          );
        }
        const state = child.snapshot();
        const candidate: SearchNode = {
          domain: child,
          actions,
          score: scoreState(level, state),
        };
        const prior = nextByChecksum.get(state.checksum);
        if (!prior || candidate.score > prior.score) {
          nextByChecksum.set(state.checksum, candidate);
        }
      }
    }
    beam = Array.from(nextByChecksum.values())
      .sort((first, second) =>
        second.score - first.score || compareActionPaths(first.actions, second.actions))
      .slice(0, beamWidth);
    stats.peakBeamWidth = Math.max(stats.peakBeamWidth, beam.length);
    if (beam.length === 0) break;
  }
  return failure(solverError(
    level,
    'dead-end',
    stats.expandedStateCount,
    'No legal settled pass exists within deterministic greedy/beam exploration.',
  ));
}

function greedyRollout(
  level: Readonly<PreparedRuntimeLevel>,
  strategy: Strategy,
  stats: SearchStats,
): readonly string[] | null {
  const domain = ScrewPuzzleDomain.fromPrepared(level);
  const actions: string[] = [];
  for (let depth = 0; depth < level.board.holes.length; depth += 1) {
    const ordered = orderCandidates(domain, domain.legalTapIds(), strategy);
    if (ordered.length === 0) return null;
    const holeId = ordered[0];
    stats.expandedStateCount += 1;
    const tap = domain.tapAndSettleLifecycle(holeId);
    const settlement = tap.settlement;
    if (tap.begin.kind !== 'accepted' || settlement === undefined) return null;
    if (settlement.kind !== 'committed' || settlement.terminal === 'failed') return null;
    actions.push(holeId);
    if (settlement.terminal === 'passed') return Object.freeze(actions);
  }
  return null;
}

type Strategy =
  | 'matching-source-order'
  | 'source-order'
  | 'matching-clear-plate'
  | 'matching-queue-order'
  | 'queue-clear-plate'
  | 'matching-source-order-reverse-ties';

function orderCandidates(
  domain: ScrewPuzzleDomain,
  holeIds: readonly string[],
  strategy: Strategy,
): string[] {
  const state = domain.snapshot();
  const holeById = new Map(state.holes.map((hole) => [hole.id, hole]));
  const plateRemaining = new Map<string, number>();
  for (const hole of state.holes) {
    if (hole.lifecycle !== 'removed') {
      plateRemaining.set(hole.plateId, (plateRemaining.get(hole.plateId) ?? 0) + 1);
    }
  }
  const trayCounts = new Map<PaletteId, number>();
  for (const slot of state.tray) {
    if (slot.paletteId) {
      trayCounts.set(slot.paletteId, (trayCounts.get(slot.paletteId) ?? 0) + 1);
    }
  }
  return [...holeIds].sort((firstId, secondId) => {
    const first = holeById.get(firstId);
    const second = holeById.get(secondId);
    if (!first || !second) return firstId.localeCompare(secondId);
    const scoreDifference = candidateScore(
      second,
      state,
      plateRemaining,
      trayCounts,
      strategy,
    ) - candidateScore(first, state, plateRemaining, trayCounts, strategy);
    if (scoreDifference !== 0) return scoreDifference;
    if (strategy === 'matching-source-order-reverse-ties') {
      return first.holeIndex - second.holeIndex || first.id.localeCompare(second.id);
    }
    return second.holeIndex - first.holeIndex || first.id.localeCompare(second.id);
  });
}

function candidateScore(
  hole: DomainSnapshot['holes'][number],
  state: Readonly<DomainSnapshot>,
  plateRemaining: ReadonlyMap<string, number>,
  trayCounts: ReadonlyMap<PaletteId, number>,
  strategy: Strategy,
): number {
  const matchingBox = state.boxes.find((box) =>
    box.paletteId === hole.paletteId && box.committed + box.reserved < 3);
  const matching = matchingBox ? 1 : 0;
  const completion = matchingBox?.committed ?? 0;
  const remainingOnPlate = plateRemaining.get(hole.plateId) ?? 99;
  const queueIndex = state.remainingTargetColorQueue.indexOf(hole.paletteId);
  const queuePriority = queueIndex < 0 ? -20 : 20 - queueIndex;
  const trayConcentration = trayCounts.get(hole.paletteId) ?? 0;
  const sourceOrder = hole.holeIndex;
  const clearPlate = 100 - remainingOnPlate;
  switch (strategy) {
    case 'source-order':
      return sourceOrder * 100 + matching * 20 + clearPlate;
    case 'matching-clear-plate':
      return matching * 1_000_000 + completion * 20_000
        + clearPlate * 1_000 + sourceOrder + trayConcentration * 100;
    case 'matching-queue-order':
      return matching * 1_000_000 + completion * 20_000
        + queuePriority * 1_000 + trayConcentration * 100 + sourceOrder;
    case 'queue-clear-plate':
      return queuePriority * 100_000 + matching * 20_000
        + clearPlate * 1_000 + trayConcentration * 100 + sourceOrder;
    case 'matching-source-order-reverse-ties':
    case 'matching-source-order':
    default:
      return matching * 1_000_000 + completion * 20_000
        + sourceOrder * 100 + clearPlate + trayConcentration * 10;
  }
}

function scoreState(
  level: Readonly<PreparedRuntimeLevel>,
  state: Readonly<DomainSnapshot>,
): number {
  const trayCount = state.tray.filter((slot) => slot.paletteId !== null).length;
  const activePlateCount = level.board.plates.length - state.visiblePlateIds.length;
  const boxProgress = state.boxes.reduce((sum, box) => sum + box.committed, 0);
  return state.completedTargetBoxCount * 1_000_000
    + state.matchedScrewCount * 20_000
    - state.remainingBoardScrewCount * 1_000
    - trayCount * 15_000
    + activePlateCount * 500
    + boxProgress * 200
    - state.remainingTargetColorQueue.length * 10;
}

function finalizeSolution(
  level: Readonly<PreparedRuntimeLevel>,
  actionIds: readonly string[],
  greedyRolloutCount: number,
  stats: Readonly<SearchStats>,
  startedAt: number | undefined,
  monotonicNow: (() => number) | undefined,
): Result<Readonly<SolverSolution>, Readonly<SolverError>> {
  const domain = ScrewPuzzleDomain.fromPrepared(level);
  const initialChecksum = domain.checksum();
  const actions: SolverAction[] = [];
  for (const holeId of actionIds) {
    const tap = domain.tapAndSettleLifecycle(holeId);
    if (tap.begin.kind !== 'accepted' || tap.settlement?.kind !== 'committed') {
      return failure(solverError(
        level,
        'invalid-completion',
        stats.expandedStateCount,
        `Winning path could not be reproduced at ${holeId}.`,
      ));
    }
    actions.push(Object.freeze({
      sequence: actions.length,
      holeId,
      destination: tap.begin.destination,
      beforeChecksum: tap.beforeChecksum,
      afterChecksum: tap.afterChecksum,
    }));
  }
  const finalState = domain.snapshot();
  const completion = domain.completion();
  if (finalState.terminal !== 'passed' || !completion.ok) {
    return failure(solverError(
      level,
      'invalid-completion',
      stats.expandedStateCount,
      completion.ok
        ? 'Winning path did not settle as passed.'
        : `Factual output rejected: ${completion.error.message}`,
    ));
  }
  const durationMilliseconds = startedAt === undefined || !monotonicNow
    ? null
    : Math.max(0, monotonicNow() - startedAt);
  const metrics = Object.freeze({
    greedyRolloutCount,
    expandedStateCount: stats.expandedStateCount,
    peakBeamWidth: stats.peakBeamWidth,
    actionCount: actions.length,
    durationMilliseconds,
  });
  const artifact = Object.freeze({
    schemaVersion: 1 as const,
    solverId: SCREW_PUZZLE_SOLVER_ID,
    levelIndex: level.input.levelIndex as number,
    randomSeed: level.input.randomSeed as number,
    catalogDigest: level.snapshot.identity.catalogDigest,
    sourceLayoutDigest: level.board.sourceLayoutDigest,
    deterministicStartDigest: level.startFacts.trace.initialStateDigest,
    initialChecksum,
    actions: Object.freeze(actions),
    terminal: 'passed' as const,
    finalChecksum: finalState.checksum,
    outputDigest: sha256Utf8(JSON.stringify(completion.value)),
    metrics,
  });
  return success(Object.freeze({
    artifact,
    output: completion.value,
    actionTrace: domain.actionTrace(),
  }));
}

function compareActionPaths(first: readonly string[], second: readonly string[]): number {
  const length = Math.min(first.length, second.length);
  for (let index = 0; index < length; index += 1) {
    const comparison = first[index].localeCompare(second[index]);
    if (comparison !== 0) return comparison;
  }
  return first.length - second.length;
}

function solverError(
  level: Readonly<PreparedRuntimeLevel>,
  reason: SolverError['reason'],
  expandedStateCount: number,
  message: string,
): Readonly<SolverError> {
  return Object.freeze({
    code: 'solver-failed',
    reason,
    levelIndex: level.input.levelIndex as number,
    randomSeed: level.input.randomSeed as number,
    expandedStateCount,
    message,
  });
}

function success<T>(value: T): Result<T, never> {
  return { ok: true, value };
}

function failure<E>(error: E): Result<never, E> {
  return { ok: false, error };
}
