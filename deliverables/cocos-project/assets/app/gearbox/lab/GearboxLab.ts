import type { PhaseError } from '../../../game-kit/src/core/Gearbox.ts';
import { err, ok, type Result } from '../../../game-kit/src/core/result.ts';
import {
  createLevelIndex,
  createRunSeed,
  createScrewPuzzleRunInput,
  type ScrewPuzzleCompletedRun,
} from '../../contracts/base-run.ts';
import type { LevelCatalogCapability } from '../../contracts/level-catalog.ts';
import type { SelectorProjection } from '../SelectorModel.ts';
import type { ScrewPuzzlePreparationPhase } from '../ScrewPuzzlePreparationPhase.ts';
import type { ScrewPuzzlePostPhase } from '../ScrewPuzzlePostPhase.ts';
import type { ScrewPuzzleGearbox } from '../ScrewPuzzleGearbox.ts';
import {
  ScrewPuzzleRunAuthority,
  createGearboxOutputValidationContext,
} from '../output-context.ts';

export const GEARBOX_LAB_SCENARIO_SCHEMA_VERSION = 1 as const;

export interface GearboxLabScenario {
  readonly schemaVersion: typeof GEARBOX_LAB_SCENARIO_SCHEMA_VERSION;
  readonly scenarioId: string;
  readonly levelIndex: number;
  readonly randomSeed: number;
}

export interface GearboxLabScenarioError {
  readonly code: 'invalid-lab-scenario' | 'lab-runtime-error';
  readonly message: string;
  readonly cause?: unknown;
}

export interface GearboxLabTraceEntry {
  readonly sequence: number;
  readonly kind: string;
  readonly detail: unknown;
}

export class GearboxLabTraceRecorder {
  readonly #entries: GearboxLabTraceEntry[] = [];

  record(kind: string, detail: unknown): void {
    if (kind.trim().length === 0) {
      throw new Error('GearboxLab trace kind must be non-blank.');
    }
    this.#entries.push(Object.freeze({
      sequence: this.#entries.length,
      kind,
      detail: freezeJsonClone(detail),
    }));
  }

  snapshot(): readonly Readonly<GearboxLabTraceEntry>[] {
    return Object.freeze([...this.#entries]);
  }
}

export interface GearboxLabRuntime {
  readonly gearbox: ScrewPuzzleGearbox;
  readonly preparation: ScrewPuzzlePreparationPhase;
  readonly post: ScrewPuzzlePostPhase;
  readonly trace: GearboxLabTraceRecorder;
  readonly catalog: LevelCatalogCapability;
  readonly authority: ScrewPuzzleRunAuthority;
}

export type GearboxLabRuntimeFactory = (
  scenario: Readonly<GearboxLabScenario>,
) => Readonly<GearboxLabRuntime>;

export interface GearboxLabRunRecord {
  readonly mode: 'preparation' | 'post' | 'together';
  readonly scenario: Readonly<GearboxLabScenario>;
  readonly projection: Readonly<SelectorProjection> | null;
  readonly result: unknown;
  readonly trace: readonly Readonly<GearboxLabTraceEntry>[];
  readonly digest: string;
}

export interface GearboxLabComparison {
  readonly records: readonly Readonly<GearboxLabRunRecord>[];
  readonly sameScenarioDeterminism: readonly Readonly<{
    readonly scenarioId: string;
    readonly digest: string;
    readonly equalToPreviousSameInput: boolean | null;
  }>[];
}

/** Pure Lab runner that invokes the same production selector/phases/wrapper. */
export class GearboxLab {
  constructor(private readonly createRuntime: GearboxLabRuntimeFactory) {}

  async runPreparation(
    scenarioValue: unknown,
  ): Promise<Result<Readonly<GearboxLabRunRecord>, GearboxLabScenarioError>> {
    const setup = this.#setup(scenarioValue);
    if (!setup.ok) return setup;
    const { scenario, runtime, projection } = setup.value;
    const armed = runtime.preparation.arm(projection);
    const result = armed.ok
      ? await runtime.preparation.execute(runContext(scenario))
      : armed;
    return ok(runRecord(
      'preparation',
      scenario,
      projection,
      result,
      runtime.trace.snapshot(),
    ));
  }

  async runPost(
    scenarioValue: unknown,
    run: ScrewPuzzleCompletedRun,
  ): Promise<Result<Readonly<GearboxLabRunRecord>, GearboxLabScenarioError>> {
    const scenario = createGearboxLabScenario(scenarioValue);
    if (!scenario.ok) return scenario;
    let runtime: Readonly<GearboxLabRuntime>;
    try {
      runtime = this.createRuntime(scenario.value);
    } catch (cause) {
      return err(labError('lab-runtime-error', 'Lab runtime creation failed.', cause));
    }
    const input = createScrewPuzzleRunInput(run.input);
    if (!input.ok) {
      return err(labError(
        'lab-runtime-error',
        'Lab Post fixture has an invalid Base input.',
        input.error,
      ));
    }
    const context = createGearboxOutputValidationContext(
      runtime.catalog,
      input.value,
    );
    if (!context.ok) {
      return err(labError(
        'lab-runtime-error',
        'Lab could not recreate the Post fixture context.',
        context.error,
      ));
    }
    const authorized = runtime.authority.register(run, context.value);
    if (!authorized.ok) {
      return err(labError(
        'lab-runtime-error',
        'Lab could not authorize its owned Post fixture.',
        authorized.error,
      ));
    }
    const result = await runtime.post.execute(run);
    return ok(runRecord(
      'post',
      scenario.value,
      null,
      result,
      runtime.trace.snapshot(),
    ));
  }

  async runTogether(
    scenarioValue: unknown,
  ): Promise<Result<Readonly<GearboxLabRunRecord>, GearboxLabScenarioError>> {
    const setup = this.#setup(scenarioValue);
    if (!setup.ok) return setup;
    const { scenario, runtime, projection } = setup.value;
    const result = await runtime.gearbox.challenge(
      projection,
      runContext(scenario),
    );
    return ok(runRecord(
      'together',
      scenario,
      projection,
      result,
      runtime.trace.snapshot(),
    ));
  }

  async compare(
    scenarios: readonly unknown[],
  ): Promise<Result<Readonly<GearboxLabComparison>, GearboxLabScenarioError>> {
    const records: Readonly<GearboxLabRunRecord>[] = [];
    const comparison: Array<Readonly<{
      scenarioId: string;
      digest: string;
      equalToPreviousSameInput: boolean | null;
    }>> = [];
    const previousByInput = new Map<string, string>();

    for (const candidate of scenarios) {
      const result = await this.runTogether(candidate);
      if (!result.ok) return result;
      records.push(result.value);
      const key = `${result.value.scenario.levelIndex}:${result.value.scenario.randomSeed}`;
      const previous = previousByInput.get(key);
      comparison.push(Object.freeze({
        scenarioId: result.value.scenario.scenarioId,
        digest: result.value.digest,
        equalToPreviousSameInput: previous === undefined
          ? null
          : previous === result.value.digest,
      }));
      previousByInput.set(key, result.value.digest);
    }
    return ok(Object.freeze({
      records: Object.freeze(records),
      sameScenarioDeterminism: Object.freeze(comparison),
    }));
  }

  #setup(scenarioValue: unknown): Result<Readonly<{
    readonly scenario: Readonly<GearboxLabScenario>;
    readonly runtime: Readonly<GearboxLabRuntime>;
    readonly projection: Readonly<SelectorProjection>;
  }>, GearboxLabScenarioError> {
    const scenario = createGearboxLabScenario(scenarioValue);
    if (!scenario.ok) return scenario;
    let runtime: Readonly<GearboxLabRuntime>;
    try {
      runtime = this.createRuntime(scenario.value);
    } catch (cause) {
      return err(labError('lab-runtime-error', 'Lab runtime creation failed.', cause));
    }
    const projection = runtime.gearbox.openSelector(scenario.value.levelIndex);
    if (!projection.ok) {
      return err(labError(
        'lab-runtime-error',
        'Lab could not open the configured selector scenario.',
        projection.error,
      ));
    }
    return ok(Object.freeze({
      scenario: scenario.value,
      runtime,
      projection: projection.value,
    }));
  }
}

export function createGearboxLabScenario(
  value: unknown,
): Result<Readonly<GearboxLabScenario>, GearboxLabScenarioError> {
  if (!isRecord(value)
    || !hasExactOwnKeys(value, [
      'schemaVersion', 'scenarioId', 'levelIndex', 'randomSeed',
    ])
    || value.schemaVersion !== GEARBOX_LAB_SCENARIO_SCHEMA_VERSION
    || typeof value.scenarioId !== 'string'
    || value.scenarioId.trim().length === 0) {
    return err(labError(
      'invalid-lab-scenario',
      'Lab scenario must have exact schemaVersion, scenarioId, levelIndex and randomSeed fields.',
    ));
  }
  const levelIndex = createLevelIndex(value.levelIndex);
  const randomSeed = createRunSeed(value.randomSeed);
  if (!levelIndex.ok || !randomSeed.ok) {
    return err(labError(
      'invalid-lab-scenario',
      'Lab levelIndex and randomSeed must satisfy the production scalar contracts.',
      levelIndex.ok ? randomSeed.error : levelIndex.error,
    ));
  }
  return ok(Object.freeze({
    schemaVersion: GEARBOX_LAB_SCENARIO_SCHEMA_VERSION,
    scenarioId: value.scenarioId,
    levelIndex: levelIndex.value,
    randomSeed: randomSeed.value,
  }));
}

function runContext(scenario: Readonly<GearboxLabScenario>) {
  return Object.freeze({
    requestedAtMs: 0,
    source: `gearbox-lab:${scenario.scenarioId}`,
  });
}

function runRecord(
  mode: GearboxLabRunRecord['mode'],
  scenario: Readonly<GearboxLabScenario>,
  projection: Readonly<SelectorProjection> | null,
  result: Result<unknown, PhaseError> | unknown,
  trace: readonly Readonly<GearboxLabTraceEntry>[],
): Readonly<GearboxLabRunRecord> {
  const digestSource = {
    mode,
    scenario: {
      schemaVersion: scenario.schemaVersion,
      levelIndex: scenario.levelIndex,
      randomSeed: scenario.randomSeed,
    },
    projection,
    result,
    trace,
  };
  return Object.freeze({
    mode,
    scenario,
    projection,
    result,
    trace,
    digest: fnv1a32(stableStringify(digestSource)),
  });
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value) ?? 'undefined';
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  const record = value as Record<string, unknown>;
  return `{${Object.keys(record).sort().map((key) =>
    `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(',')}}`;
}

function fnv1a32(value: string): string {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return `fnv1a32-${hash.toString(16).padStart(8, '0')}`;
}

function freezeJsonClone(value: unknown): unknown {
  if (Array.isArray(value)) {
    return Object.freeze(value.map((item) => freezeJsonClone(item)));
  }
  if (isRecord(value)) {
    const clone: Record<PropertyKey, unknown> = {};
    for (const key of Reflect.ownKeys(value)) {
      clone[key] = freezeJsonClone(value[key]);
    }
    return Object.freeze(clone);
  }
  return value;
}

function labError(
  code: GearboxLabScenarioError['code'],
  message: string,
  cause?: unknown,
): Readonly<GearboxLabScenarioError> {
  return Object.freeze({
    code,
    message,
    ...(cause === undefined ? {} : { cause }),
  });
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
