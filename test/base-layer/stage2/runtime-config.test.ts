import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  RuntimeLevelRepository,
  type RuntimeCatalogActivation,
  type RuntimeConfigBundle,
} from '../../../assets/app/gameplay/config/runtime-config.ts';
import { CONFIGURED_PALETTE_IDS } from '../../../assets/app/gameplay/contracts/level-catalog.ts';
import { sha256Bytes, sha256Utf8 } from '../../../assets/app/gameplay/crypto/sha256.ts';

const ROOT = 'assets/app/gameplay/config';
const ACTIVATION_PATH = `${ROOT}/runtime-activation.v2.json`;
const QC_ROOT = 'docs/quality/stage2-implement-base-layer-ten-levels';
const SEEDS = [0, 0x1234_5678, 0xdead_beef] as const;

test('portable SHA-256 matches UTF-8 standard vectors', () => {
  assert.equal(
    sha256Utf8(''),
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  );
  assert.equal(
    sha256Utf8('abc'),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  );
  assert.equal(
    sha256Utf8('Giải đố vít 🔩'),
    'b73b1527839c41daaa66b32118c6d3d22bc94badc7faaf747b64df50b57b6676',
  );
});

test('portable SHA-256 hashes packaged binary bytes', () => {
  assert.equal(
    sha256Bytes(Uint8Array.from([0x61, 0x62, 0x63])),
    'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
  );
});

test('portable SHA-256 fallback matches standard replacement semantics', () => {
  const original = globalThis.TextEncoder;
  try {
    Object.defineProperty(globalThis, 'TextEncoder', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    const vectors = [
      ['', 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'],
      ['abc', 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'],
      ['Giải', '33317b71ecc80047496daae3a6027813ed5155bdc55d2ee597632930ac56f25e'],
      ['🔩', '9d3213950ac5a66438e8706f81e5c6a979ab052b250b874fd7a331f92091ca66'],
      ['\ud800', '83d544ccc223c057d2bf80d3f2a32982c32c3c0db8e2674820da5064783fb097'],
      ['\udc00', '83d544ccc223c057d2bf80d3f2a32982c32c3c0db8e2674820da5064783fb097'],
    ] as const;
    for (const [value, digest] of vectors) assert.equal(sha256Utf8(value), digest);
  } finally {
    Object.defineProperty(globalThis, 'TextEncoder', {
      configurable: true,
      writable: true,
      value: original,
    });
  }
});

test('unapproved authoring candidate cannot create a production repository', () => {
  const result = RuntimeLevelRepository.create(loadBundle());
  assert.equal(result.ok, false);
  if (result.ok) assert.fail('Candidate catalog must remain verification-only.');
  assert.equal(result.error.code, 'invalid-level-config');
  if (result.error.code === 'invalid-level-config') {
    assert.equal(result.error.invariant, 'runtime-activation-missing');
  }
});

test('QC-bound activation verifies every copied resource byte before production use', () => {
  const activation = loadActivation();
  assert.equal(activation.resources.length, 15);
  assert.equal(
    new Set(activation.resources.map((resource) => resource.id)).size,
    activation.resources.length,
  );
  const repository = mustValue(RuntimeLevelRepository.create(loadProductionBundle()));
  assert.deepEqual(repository.runtimeActivation, {
    qualityCheckId: 'qc-stage2-base-layer-ten-levels',
    resourceDisposition: 'PASS_RESOURCE_PREFLIGHT',
    visualReviewStatus: 'not-yet-reviewed',
    gate2Status: 'not-approved',
    catalogDigest: '757ddf904212faa6922d072fd7ef39900b772bcb3827b67317d111bed82fab52',
    resourceCount: 15,
    artifactCount: 29,
  });
  assert.equal(repository.runtimeActivation?.resourceCount, activation.resources.length);
  const prepared = mustValue(repository.prepareForProduction({ levelIndex: 0, randomSeed: 0 }));
  assert.equal(prepared.snapshot.identity.levelId, 'level-01');
});

test('activation artifact closure is exactly the QC-approved Base source inventory', () => {
  const activation = loadActivation();
  const resourceManifestBytes = new Uint8Array(readFileSync(`${QC_ROOT}/RESOURCE-MANIFEST.json`));
  const resourceReportBytes = new Uint8Array(readFileSync(`${QC_ROOT}/RESOURCE-REPORT.md`));
  assert.equal(
    sha256Bytes(resourceManifestBytes),
    activation.approval.resourceManifestSha256,
  );
  assert.equal(
    sha256Bytes(resourceReportBytes),
    activation.approval.resourceReportSha256,
  );

  const manifest = JSON.parse(new TextDecoder().decode(resourceManifestBytes)) as {
    readonly authority: {
      readonly serializedMainPackSha256: string;
      readonly mainConfigSha256: string;
    };
    readonly sprites: readonly ResourceManifestRow[];
    readonly audio: readonly ResourceManifestRow[];
    readonly prefabs: readonly ResourceManifestRow[];
    readonly animations: readonly ResourceManifestRow[];
  };
  const expected = new Map<string, string>();
  for (const row of [...manifest.sprites, ...manifest.audio]) {
    if (row.owner !== 'base-layer' || row.plannedRuntimePath === null) continue;
    expected.set(`db://${row.plannedRuntimePath}`, row.sha256);
  }
  expected.set(
    'db://assets/app/gameplay/resources/source/serialized/0fbac74ab.25e1b.json',
    manifest.authority.serializedMainPackSha256,
  );
  expected.set(
    'db://assets/app/gameplay/resources/source/serialized/config.5c69d.json',
    manifest.authority.mainConfigSha256,
  );

  const serializedPack = readFileSync(
    'assets/app/gameplay/resources/source/serialized/0fbac74ab.25e1b.json',
    'utf8',
  );
  const serializedConfig = readFileSync(
    'assets/app/gameplay/resources/source/serialized/config.5c69d.json',
    'utf8',
  );
  const baseSprites = manifest.sprites.filter((row) => row.owner === 'base-layer');
  const basePrefabs = manifest.prefabs.filter((row) => row.owner === 'base-layer');
  const baseAnimations = manifest.animations.filter((row) => row.owner === 'base-layer');
  assert.equal(baseSprites.length, 22);
  assert.equal(basePrefabs.length, 15);
  assert.equal(baseAnimations.length, 1);
  for (const row of [...baseSprites, ...basePrefabs, ...baseAnimations]) {
    assert.ok(row.assetUuid);
    assert.equal(serializedPack.includes(row.assetUuid), true, row.assetUuid);
    assert.equal(serializedConfig.includes(row.assetUuid), true, row.assetUuid);
    if (row.textureUuid) {
      assert.equal(serializedPack.includes(row.textureUuid), true, row.textureUuid);
      assert.equal(serializedConfig.includes(row.textureUuid), true, row.textureUuid);
    }
  }

  const actual = new Map<string, string>();
  for (const resource of activation.resources) {
    for (const artifact of resource.artifacts) {
      const prior = actual.get(artifact.runtimePath);
      assert.ok(prior === undefined || prior === artifact.contentSha256);
      actual.set(artifact.runtimePath, artifact.contentSha256);
    }
  }
  assert.equal(expected.size, 29);
  assert.deepEqual([...actual].sort(), [...expected].sort());
  for (const [runtimePath, expectedDigest] of expected) {
    assert.equal(
      sha256Bytes(new Uint8Array(readFileSync(filePathForRuntimeResource(runtimePath)))),
      expectedDigest,
      runtimePath,
    );
  }
});

test('production activation fails closed on absent, drifted, or undeclared resource bytes', () => {
  const good = loadProductionBundle();
  const noBytes = RuntimeLevelRepository.create({
    catalog: good.catalog,
    sourceLayouts: good.sourceLayouts,
    activation: good.activation,
  });
  assertInvalidInvariant(noBytes, 'runtime-activation-resource-bytes');

  const firstAsset = good.resourceAssets?.[0];
  assert.ok(firstAsset);
  const driftedBytes = new Uint8Array(firstAsset.bytes);
  driftedBytes[0] ^= 0xff;
  const drifted = RuntimeLevelRepository.create({
    ...good,
    resourceAssets: Object.freeze([
      Object.freeze({ path: firstAsset.path, bytes: driftedBytes }),
      ...(good.resourceAssets?.slice(1) ?? []),
    ]),
  });
  assert.equal(drifted.ok, false);
  if (drifted.ok) assert.fail('Expected resource byte integrity failure.');
  assert.equal(drifted.error.code, 'level-config-integrity');

  const activation = loadActivation();
  const falseVisualClaim = RuntimeLevelRepository.create({
    ...good,
    activation: {
      ...activation,
      approval: { ...activation.approval, visualReviewStatus: 'passed' },
    } as unknown as RuntimeCatalogActivation,
  });
  assertInvalidInvariant(falseVisualClaim, 'runtime-activation-qc-preflight');

  const undeclared = RuntimeLevelRepository.create({
    ...good,
    resourceAssets: Object.freeze([
      ...(good.resourceAssets ?? []),
      Object.freeze({
        path: 'db://assets/app/gameplay/resources/source/undeclared.bin',
        bytes: Uint8Array.of(1),
      }),
    ]),
  });
  assertInvalidInvariant(undeclared, 'runtime-activation-artifact-closure');
});

test('runtime package validates exact catalog/layout bytes and prepares all 10x3 boards', () => {
  const repository = mustValue(RuntimeLevelRepository.createVerificationFixture(loadBundle()));
  assert.deepEqual([...CONFIGURED_PALETTE_IDS], [
    'yellow', 'green', 'pink', 'orange', 'brown',
  ]);
  let preparedCount = 0;
  for (let levelIndex = 0; levelIndex < 10; levelIndex += 1) {
    for (const randomSeed of SEEDS) {
      const prepared = mustValue(repository.prepareForVerification({ levelIndex, randomSeed }));
      assert.equal(prepared.board.plates.length, prepared.snapshot.identity.expectedPlateCount);
      assert.equal(prepared.board.holes.length, prepared.snapshot.identity.expectedHoleCount);
      assert.equal(prepared.startFacts.trace.drawCount,
        prepared.snapshot.identity.expectedTripleCount
          + prepared.snapshot.identity.expectedHoleCount);
      assert.equal(prepared.startFacts.trace.swapCount,
        prepared.snapshot.identity.expectedHoleCount);
      assert.equal(Object.isFrozen(prepared.board), true);
      assert.equal(Object.isFrozen(prepared.board.plates), true);
      assert.equal(Object.isFrozen(prepared.board.holes), true);
      preparedCount += 1;
    }
  }
  assert.equal(preparedCount, 30);
  const levelEight = mustValue(repository.prepareForVerification({ levelIndex: 7, randomSeed: 0 }));
  assert.equal(levelEight.board.sourceLayoutId, 'Customs8');
  assert.equal(levelEight.board.rootOffsetX, -26);
  assert.equal(levelEight.board.holes[0].holeIndex, 0);
  assert.equal(levelEight.board.holes.at(-1)?.holeIndex, 92);

  const tutorialLevels = new Set([0, 2, 3, 8, 9]);
  for (let levelIndex = 0; levelIndex < 10; levelIndex += 1) {
    const prepared = mustValue(repository.prepareForVerification({ levelIndex, randomSeed: 0 }));
    const tutorial = prepared.snapshot.definition.tutorial as {
      readonly profileId: string;
      readonly sourceRootNames: readonly string[];
    };
    if (tutorialLevels.has(levelIndex)) {
      assert.equal(tutorial.profileId, 'tutorial.source-god-finger-v1');
      assert.deepEqual(tutorial.sourceRootNames, ['GodFinger']);
      const root = prepared.board.tutorialRoots.find((candidate) => candidate.name === 'GodFinger');
      assert.ok(root?.active, `level ${levelIndex + 1}`);
      assert.equal(Number.isFinite(root.transform.x), true);
      assert.equal(Number.isFinite(root.transform.y), true);
    } else {
      assert.equal(tutorial.profileId, 'tutorial.none-v1');
      assert.deepEqual(tutorial.sourceRootNames, []);
    }
  }
});

test('runtime package fails closed before interaction on missing, duplicate or drifted layout data', () => {
  const good = loadBundle();
  assertErrorInvariant(
    RuntimeLevelRepository.createVerificationFixture({
      catalog: good.catalog,
      sourceLayouts: good.sourceLayouts.slice(0, 7),
    }),
    'source-layout-bundle-count',
  );
  assertErrorInvariant(
    RuntimeLevelRepository.createVerificationFixture({
      catalog: good.catalog,
      sourceLayouts: [...good.sourceLayouts.slice(0, 7), good.sourceLayouts[0]],
    }),
    'source-layout-duplicate',
  );
  const drifted = {
    ...good.sourceLayouts[0],
    text: good.sourceLayouts[0].text.replace('"plateCount": 4', '"plateCount": 5'),
  };
  const integrity = RuntimeLevelRepository.createVerificationFixture({
    catalog: good.catalog,
    sourceLayouts: [drifted, ...good.sourceLayouts.slice(1)],
  });
  assert.equal(integrity.ok, false);
  if (integrity.ok) assert.fail('Expected source-layout integrity failure.');
  assert.equal(integrity.error.code, 'level-config-integrity');

  const repository = mustValue(RuntimeLevelRepository.createVerificationFixture(good));
  const absent = repository.prepareForVerification({ levelIndex: 10, randomSeed: 0 });
  assert.equal(absent.ok, false);
  if (absent.ok) assert.fail('Expected exact lookup failure.');
  assert.equal(absent.error.code, 'level-not-found');
});

function loadBundle(): RuntimeConfigBundle {
  return Object.freeze({
    catalog: textAsset(`${ROOT}/level-catalog.v2.json`),
    sourceLayouts: Object.freeze(Array.from(
      { length: 8 },
      (_, index) => textAsset(
        `${ROOT}/source-layouts/level-${String(index + 1).padStart(2, '0')}.json`,
      ),
    )),
  });
}

function loadProductionBundle(): RuntimeConfigBundle {
  const activation = loadActivation();
  const paths = [...new Set(activation.resources.flatMap(
    (resource) => resource.artifacts.map((artifact) => artifact.runtimePath),
  ))].sort();
  return Object.freeze({
    ...loadBundle(),
    activation,
    resourceAssets: Object.freeze(paths.map((path) => Object.freeze({
      path,
      bytes: new Uint8Array(readFileSync(filePathForRuntimeResource(path))),
    }))),
  });
}

function loadActivation(): RuntimeCatalogActivation {
  return JSON.parse(readFileSync(ACTIVATION_PATH, 'utf8')) as RuntimeCatalogActivation;
}

function filePathForRuntimeResource(runtimePath: string): string {
  assert.match(runtimePath, /^db:\/\/assets\/app\/gameplay\/resources\//);
  return runtimePath.slice('db://'.length);
}

interface ResourceManifestRow {
  readonly owner: string;
  readonly plannedRuntimePath: string | null;
  readonly sha256: string;
  readonly assetUuid?: string;
  readonly textureUuid?: string;
}

function textAsset(path: string) {
  return Object.freeze({ path, text: readFileSync(path, 'utf8') });
}

function mustValue<T, E>(result: { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: E }): T {
  if (!result.ok) assert.fail(`Expected success: ${JSON.stringify(result.error)}`);
  return result.value;
}

function assertErrorInvariant(
  result: ReturnType<typeof RuntimeLevelRepository.createVerificationFixture>,
  invariant: string,
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail(`Expected ${invariant}.`);
  assert.equal(result.error.code, 'runtime-error');
  if (result.error.code === 'runtime-error') {
    assert.equal(result.error.invariant, invariant);
  }
}

function assertInvalidInvariant(
  result: ReturnType<typeof RuntimeLevelRepository.create>,
  invariant: string,
): void {
  assert.equal(result.ok, false);
  if (result.ok) assert.fail(`Expected ${invariant}.`);
  assert.equal(result.error.code, 'invalid-level-config');
  if (result.error.code === 'invalid-level-config') {
    assert.equal(result.error.invariant, invariant);
  }
}
