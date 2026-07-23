import { err, ok } from '../../../game-kit/src/core/result.ts';
import {
  createBaseRuntimeError,
  createLevelIndex,
  createScrewPuzzleRunInput,
  validateScrewPuzzleRunOutput,
  type BaseRunCompletion,
  type BaseRunError,
  type ScrewPuzzleBaseLayer,
  type ScrewPuzzleRunInput,
} from '../../contracts/base-run.ts';
import {
  getLevelCatalogAvailability,
  isCanonicalLevelCatalogSummary,
  type LevelCatalogCapability,
} from '../../contracts/level-catalog.ts';
import { createGearboxOutputValidationContext } from '../output-context.ts';

/** Structural seam implemented by CocosBaseLayerComponent without importing cc. */
export interface CocosRunLevelPort {
  runLevel(levelIndex: number, randomSeed: number): Promise<unknown>;
}

/**
 * The only production bridge from Gearbox to the Stage 2 Cocos Base API.
 * It treats the Cocos result as unknown and recreates all Neutral proofs.
 */
export class BaseLayerRunAdapter implements ScrewPuzzleBaseLayer {
  constructor(
    private readonly port: CocosRunLevelPort,
    private readonly catalog: LevelCatalogCapability,
  ) {}

  async run(
    inputValue: Readonly<ScrewPuzzleRunInput>,
  ): Promise<BaseRunCompletion> {
    const input = createScrewPuzzleRunInput(inputValue);
    if (!input.ok) return err(input.error);

    let candidate: unknown;
    try {
      candidate = await this.port.runLevel(
        input.value.levelIndex,
        input.value.randomSeed,
      );
    } catch (cause) {
      return err(createBaseRuntimeError(
        'base-layer-adapter-port',
        `The Cocos Base run port threw: ${describeCause(cause)}`,
      ));
    }

    if (!isRecord(candidate) || typeof candidate.ok !== 'boolean') {
      return err(malformedCompletion());
    }
    if (candidate.ok === false) {
      if (!hasExactOwnKeys(candidate, ['ok', 'error'])) {
        return err(malformedCompletion());
      }
      return err(validateBaseError(
        candidate.error,
        input.value,
        this.catalog,
      ));
    }
    if (!hasExactOwnKeys(candidate, ['ok', 'value'])) {
      return err(malformedCompletion());
    }

    const context = createGearboxOutputValidationContext(
      this.catalog,
      input.value,
    );
    if (!context.ok) return err(context.error);
    const output = validateScrewPuzzleRunOutput(candidate.value, context.value);
    return output.ok ? ok(output.value) : err(output.error);
  }
}

function validateBaseError(
  value: unknown,
  input: Readonly<ScrewPuzzleRunInput>,
  catalog: LevelCatalogCapability,
): Readonly<BaseRunError> {
  if (!isRecord(value) || typeof value.code !== 'string') {
    return malformedBaseError();
  }

  if (value.code === 'invalid-input'
    && hasRequiredAndOptionalKeys(
      value,
      ['code', 'invariant', 'message'],
      ['path'],
    )
    && typeof value.invariant === 'string'
    && typeof value.message === 'string'
    && optionalString(value.path)) {
    return Object.freeze({
      code: 'invalid-input',
      invariant: value.invariant,
      message: value.message,
      ...(value.path === undefined ? {} : { path: value.path }),
    });
  }

  if (value.code === 'level-not-found'
    && hasExactOwnKeys(value, ['code', 'levelIndex', 'message'])
    && typeof value.message === 'string') {
    const levelIndex = createLevelIndex(value.levelIndex);
    if (levelIndex.ok && levelIndex.value === input.levelIndex) {
      return Object.freeze({
        code: 'level-not-found',
        levelIndex: levelIndex.value,
        message: value.message,
      });
    }
  }

  if (value.code === 'invalid-level-config'
    && hasRequiredAndOptionalKeys(
      value,
      ['code', 'invariant', 'message'],
      ['path'],
    )
    && typeof value.invariant === 'string'
    && typeof value.message === 'string'
    && optionalString(value.path)) {
    return Object.freeze({
      code: 'invalid-level-config',
      invariant: value.invariant,
      message: value.message,
      ...(value.path === undefined ? {} : { path: value.path }),
    });
  }

  if (value.code === 'level-config-integrity'
    && hasRequiredAndOptionalKeys(
      value,
      ['code', 'reference', 'message'],
      ['expectedDigest', 'actualDigest'],
    )
    && typeof value.reference === 'string'
    && typeof value.message === 'string'
    && optionalString(value.expectedDigest)
    && optionalString(value.actualDigest)) {
    return Object.freeze({
      code: 'level-config-integrity',
      reference: value.reference,
      message: value.message,
      ...(value.expectedDigest === undefined
        ? {}
        : { expectedDigest: value.expectedDigest }),
      ...(value.actualDigest === undefined
        ? {}
        : { actualDigest: value.actualDigest }),
    });
  }

  if (value.code === 'cancelled'
    && hasExactOwnKeys(value, [
      'code', 'reason', 'levelIndex', 'levelId', 'cleanup', 'message',
    ])
    && value.reason === 'confirmed-exit'
    && value.cleanup === 'settled-idempotent'
    && typeof value.levelId === 'string'
    && typeof value.message === 'string') {
    const levelIndex = createLevelIndex(value.levelIndex);
    const expectedLevelId = catalogLevelId(catalog, input);
    if (levelIndex.ok
      && levelIndex.value === input.levelIndex
      && value.levelId === expectedLevelId) {
      return Object.freeze({
        code: 'cancelled',
        reason: 'confirmed-exit',
        levelIndex: levelIndex.value,
        levelId: expectedLevelId,
        cleanup: 'settled-idempotent',
        message: value.message,
      });
    }
  }

  if (value.code === 'runtime-error'
    && hasRequiredAndOptionalKeys(
      value,
      ['code', 'invariant', 'message'],
      ['path'],
    )
    && typeof value.invariant === 'string'
    && typeof value.message === 'string'
    && optionalString(value.path)) {
    return Object.freeze({
      code: 'runtime-error',
      invariant: value.invariant,
      message: value.message,
      ...(value.path === undefined ? {} : { path: value.path }),
    });
  }

  return malformedBaseError();
}

function catalogLevelId(
  catalog: LevelCatalogCapability,
  input: Readonly<ScrewPuzzleRunInput>,
) {
  try {
    const summary = catalog.getSummary();
    if (!isCanonicalLevelCatalogSummary(summary)) return null;
    const availability = getLevelCatalogAvailability(summary, input.levelIndex);
    return availability.kind === 'available' ? availability.entry.levelId : null;
  } catch {
    return null;
  }
}

function malformedCompletion() {
  return createBaseRuntimeError(
    'base-layer-adapter-completion',
    'The Cocos Base run port returned a malformed Result envelope.',
  );
}

function malformedBaseError() {
  return createBaseRuntimeError(
    'base-layer-adapter-error',
    'The Cocos Base run port returned an invalid Base error.',
  );
}

function optionalString(value: unknown): value is string | undefined {
  return value === undefined || typeof value === 'string';
}

function hasRequiredAndOptionalKeys(
  value: object,
  required: readonly string[],
  optional: readonly string[],
): boolean {
  const keys = Reflect.ownKeys(value);
  return required.every((key) => keys.includes(key))
    && keys.every((key) =>
      typeof key === 'string'
      && (required.includes(key) || optional.includes(key)));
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

function describeCause(value: unknown): string {
  return value instanceof Error ? value.message : String(value);
}
