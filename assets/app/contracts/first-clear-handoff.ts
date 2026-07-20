import type { Result } from '../../game-kit/src/core/result.ts';
import { createCapabilityToken } from '../../game-kit/src/core/tokens.ts';
import type { LevelIndex, RunId } from './base-run.ts';

declare const FIRST_CLEAR_HANDOFF_ID_BRAND: unique symbol;

/** Opaque observed payload. It is deliberately not a currency or inventory amount. */
export const FIRST_CLEAR_HANDOFF_VALUE = 2 as const;

export type FirstClearHandoffId = `first-clear:${string}` & {
  readonly [FIRST_CLEAR_HANDOFF_ID_BRAND]: 'FirstClearHandoffId';
};

export interface FirstClearHandoffRequest {
  readonly runId: RunId;
  readonly levelIndex: LevelIndex;
  readonly idempotencyId: FirstClearHandoffId;
  readonly value: typeof FIRST_CLEAR_HANDOFF_VALUE;
}

export interface FirstClearHandoffReceipt {
  readonly idempotencyId: FirstClearHandoffId;
  readonly status: 'accepted' | 'duplicate';
}

export type FirstClearHandoffError =
  | {
    readonly code: 'unavailable' | 'rejected' | 'runtime-error';
    readonly message: string;
    readonly cause?: unknown;
  };

/** Optional platform boundary resolved explicitly by the composition root. */
export interface FirstClearHandoffCapability {
  handoff(
    request: Readonly<FirstClearHandoffRequest>,
  ): Promise<Result<FirstClearHandoffReceipt, FirstClearHandoffError>>;
}

export const FIRST_CLEAR_HANDOFF = createCapabilityToken<FirstClearHandoffCapability>(
  'giai-do-vit.first-clear-handoff',
);

export function firstClearHandoffIdFor(runId: RunId): FirstClearHandoffId {
  return `first-clear:${runId}` as FirstClearHandoffId;
}

export function createFirstClearHandoffRequest(
  runId: RunId,
  levelIndex: LevelIndex,
): Readonly<FirstClearHandoffRequest> {
  return Object.freeze({
    runId,
    levelIndex,
    idempotencyId: firstClearHandoffIdFor(runId),
    value: FIRST_CLEAR_HANDOFF_VALUE,
  });
}
