import { err, ok, type Result } from '../../game-kit/src/core/result.ts';
import {
  createBaseRuntimeError,
  createMulberry32Random,
  createScrewPuzzleCompletedRun,
  createScrewPuzzleRunOutputValidationContext,
  type BaseRunError,
  type CanonicalScrewPuzzleRunOutputValidationContext,
  type RunEnvelopeContractError,
  type ScrewPuzzleCompletedRun,
  type ScrewPuzzleRunInput,
} from '../contracts/base-run.ts';
import {
  CONFIGURED_PALETTE_IDS,
  getLevelCatalogAvailability,
  isCanonicalLevelCatalogSummary,
  type LevelCatalogCapability,
  type PaletteId,
} from '../contracts/level-catalog.ts';

/**
 * Reproduces the Base frozen-start color inventory from the canonical catalog
 * and injected seed, then delegates authority to the Neutral context factory.
 * The returned object therefore carries the same process-local WeakSet proof
 * used by output and completed-envelope validation.
 */
export function createGearboxOutputValidationContext(
  catalog: LevelCatalogCapability,
  input: Readonly<ScrewPuzzleRunInput>,
): Result<CanonicalScrewPuzzleRunOutputValidationContext, BaseRunError> {
  let summary: unknown;
  try {
    summary = catalog.getSummary();
  } catch (cause) {
    return err(createBaseRuntimeError(
      'gearbox-output-context-catalog',
      `The catalog provider failed while Gearbox recreated the Base output context: ${describeCause(cause)}`,
    ));
  }

  if (!isCanonicalLevelCatalogSummary(summary)) {
    return err(Object.freeze({
      code: 'invalid-level-config',
      invariant: 'catalog-verification',
      message: 'Gearbox output validation requires a canonical catalog summary.',
      path: '/',
    }));
  }

  const availability = getLevelCatalogAvailability(summary, input.levelIndex);
  if (availability.kind === 'not-configured') {
    return err(Object.freeze({
      code: 'level-not-found',
      levelIndex: input.levelIndex,
      message: `No exact configured level exists at index ${input.levelIndex}.`,
    }));
  }

  const stream = createMulberry32Random(input.randomSeed);
  if (!stream.ok) {
    return err(createBaseRuntimeError(
      'gearbox-output-context-seed',
      'Gearbox could not reproduce the Base frozen-start inventory.',
      '/randomSeed',
    ));
  }

  const totals = new Map<PaletteId, number>();
  for (const paletteId of CONFIGURED_PALETTE_IDS) totals.set(paletteId, 0);
  for (
    let tripleIndex = 0;
    tripleIndex < availability.entry.expectedTripleCount;
    tripleIndex += 1
  ) {
    const paletteId = CONFIGURED_PALETTE_IDS[
      Math.floor(stream.value.nextFloat() * CONFIGURED_PALETTE_IDS.length)
    ];
    totals.set(paletteId, (totals.get(paletteId) ?? 0) + 3);
  }

  return createScrewPuzzleRunOutputValidationContext(summary, input, {
    colorInventory: CONFIGURED_PALETTE_IDS.map((paletteId) => Object.freeze({
      paletteId,
      totalScrewCount: totals.get(paletteId) ?? 0,
    })),
  });
}

export interface RunAuthorityError {
  readonly code: 'unauthorized-run-envelope';
  readonly message: string;
}

/**
 * Composition-scoped proof that an exact envelope object was created by this
 * Preparation instance from one canonical Base context. This is authority,
 * not a durable run ledger: entries are weak, have no serialized identity and
 * do not deduplicate repeated Post submissions.
 */
export class ScrewPuzzleRunAuthority {
  readonly #contexts = new WeakMap<
    object,
    CanonicalScrewPuzzleRunOutputValidationContext
  >();

  register(
    run: ScrewPuzzleCompletedRun,
    context: CanonicalScrewPuzzleRunOutputValidationContext,
  ): Result<void, RunEnvelopeContractError> {
    const validated = createScrewPuzzleCompletedRun(run, context);
    if (!validated.ok) return err(validated.error);
    this.#contexts.set(run, context);
    return ok(undefined);
  }

  resolve(
    candidate: unknown,
  ): Result<CanonicalScrewPuzzleRunOutputValidationContext, RunAuthorityError> {
    if (typeof candidate !== 'object' || candidate === null) {
      return err(unauthorizedRun());
    }
    const context = this.#contexts.get(candidate);
    return context === undefined ? err(unauthorizedRun()) : ok(context);
  }
}

function unauthorizedRun(): Readonly<RunAuthorityError> {
  return Object.freeze({
    code: 'unauthorized-run-envelope',
    message: 'Post accepts only the exact completed envelope authorized by its paired Preparation composition.',
  });
}

function describeCause(value: unknown): string {
  return value instanceof Error ? value.message : String(value);
}
