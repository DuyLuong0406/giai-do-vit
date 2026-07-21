import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';

const GAMEPLAY_ROOT = 'assets/app/gameplay';
const MANIFEST_PATH =
  'docs/quality/stage2-implement-base-layer-ten-levels/RESOURCE-MANIFEST.json';

interface ManifestSprite {
  readonly owner: string;
  readonly plannedRuntimePath: string | null;
  readonly sha256: string;
  readonly spriteFrame: {
    readonly rect: { readonly x: number; readonly y: number; readonly width: number; readonly height: number };
    readonly offset: { readonly x: number; readonly y: number };
    readonly originalSize: { readonly width: number; readonly height: number };
    readonly capInsets: readonly [number, number, number, number];
    readonly rotated: boolean;
  };
}

interface ManifestBinary {
  readonly owner: string;
  readonly plannedRuntimePath: string | null;
  readonly sha256: string;
}

interface ResourceManifest {
  readonly authority: {
    readonly serializedMainPackSha256: string;
    readonly mainConfigSha256: string;
  };
  readonly sprites: readonly ManifestSprite[];
  readonly audio: readonly ManifestBinary[];
}

interface CocosMeta {
  readonly importer?: string;
  readonly imported?: boolean;
  readonly uuid?: string;
  readonly userData?: Record<string, unknown>;
  readonly subMetas?: Readonly<Record<string, CocosMeta & {
    readonly name?: string;
    readonly userData?: Record<string, unknown>;
  }>>;
}

const REQUIRED_CHECKPOINT_SCRIPTS = [
  'assets/app/gameplay/GameBaseLayer.ts',
  'assets/app/gameplay/config/runtime-config.ts',
  'assets/app/gameplay/contracts/level-catalog.ts',
  'assets/app/gameplay/crypto/sha256.ts',
  'assets/app/gameplay/domain/geometry.ts',
  'assets/app/gameplay/domain/ScrewPuzzleDomain.ts',
  'assets/app/gameplay/domain/ScrewPuzzleReplay.ts',
  'assets/app/gameplay/domain/ScrewPuzzleSolver.ts',
  'assets/app/gameplay/presentation/CocosBaseRunDriver.ts',
  'assets/app/gameplay/presentation/CocosTouchEndInputPort.ts',
  'assets/app/gameplay/presentation/CocosTouchEndInputPortCore.ts',
] as const;

test('Editor-generated Base SpriteFrame metadata matches all 22 QC import contracts', () => {
  const manifest = readJson<ResourceManifest>(MANIFEST_PATH);
  const sprites = manifest.sprites.filter(
    (row) => row.owner === 'base-layer' && row.plannedRuntimePath !== null,
  );
  assert.equal(sprites.length, 22);

  for (const row of sprites) {
    const assetPath = requirePath(row.plannedRuntimePath);
    assert.equal(sha256(assetPath), row.sha256, assetPath);

    const meta = readJson<CocosMeta>(`${assetPath}.meta`);
    assert.equal(meta.importer, 'image', assetPath);
    assert.equal(meta.imported, true, assetPath);
    assert.equal(meta.userData?.type, 'sprite-frame', assetPath);

    const subMetas = Object.values(meta.subMetas ?? {});
    const texture = subMetas.find((candidate) => candidate.importer === 'texture');
    const spriteFrame = subMetas.find((candidate) => candidate.importer === 'sprite-frame');
    assert.ok(texture, `${assetPath}: Texture2D subasset`);
    assert.ok(spriteFrame, `${assetPath}: SpriteFrame subasset`);

    assert.deepEqual(
      pick(texture.userData, [
        'wrapModeS',
        'wrapModeT',
        'minfilter',
        'magfilter',
        'mipfilter',
        'anisotropy',
      ]),
      {
        wrapModeS: 'clamp-to-edge',
        wrapModeT: 'clamp-to-edge',
        minfilter: 'linear',
        magfilter: 'linear',
        mipfilter: 'none',
        anisotropy: 0,
      },
      `${assetPath}: sampler contract`,
    );

    const frame = row.spriteFrame;
    assert.deepEqual(
      pick(spriteFrame.userData, [
        'trimType',
        'rotated',
        'offsetX',
        'offsetY',
        'trimX',
        'trimY',
        'width',
        'height',
        'rawWidth',
        'rawHeight',
        'borderLeft',
        'borderTop',
        'borderRight',
        'borderBottom',
        'packable',
        'pivotX',
        'pivotY',
      ]),
      {
        trimType: 'custom',
        rotated: frame.rotated,
        offsetX: frame.offset.x,
        offsetY: frame.offset.y,
        trimX: frame.rect.x,
        trimY: frame.rect.y,
        width: frame.rect.width,
        height: frame.rect.height,
        rawWidth: frame.originalSize.width,
        rawHeight: frame.originalSize.height,
        borderLeft: frame.capInsets[0],
        borderTop: frame.capInsets[1],
        borderRight: frame.capInsets[2],
        borderBottom: frame.capInsets[3],
        packable: true,
        pivotX: 0.5,
        pivotY: 0.5,
      },
      `${assetPath}: SpriteFrame contract`,
    );
  }
});

test('all 29 QC-authorized Base resource bytes remain exact', () => {
  const manifest = readJson<ResourceManifest>(MANIFEST_PATH);
  const expected = new Map<string, string>();

  for (const row of [...manifest.sprites, ...manifest.audio]) {
    if (row.owner === 'base-layer' && row.plannedRuntimePath !== null) {
      expected.set(row.plannedRuntimePath, row.sha256);
    }
  }
  expected.set(
    'assets/app/gameplay/resources/source/serialized/0fbac74ab.25e1b.json',
    manifest.authority.serializedMainPackSha256,
  );
  expected.set(
    'assets/app/gameplay/resources/source/serialized/config.5c69d.json',
    manifest.authority.mainConfigSha256,
  );

  assert.equal(expected.size, 29);
  for (const [assetPath, digest] of expected) {
    assert.equal(sha256(assetPath), digest, assetPath);
  }
});

test('checkpoint scripts and every current Base asset have Editor-generated metadata', () => {
  assert.equal(REQUIRED_CHECKPOINT_SCRIPTS.length, 11);
  for (const scriptPath of REQUIRED_CHECKPOINT_SCRIPTS) {
    const meta = readJson<CocosMeta>(`${scriptPath}.meta`);
    assert.equal(meta.importer, 'typescript', scriptPath);
    assert.equal(meta.imported, true, scriptPath);
    assert.match(meta.uuid ?? '', /^[0-9a-f-]{36}$/i, scriptPath);
  }

  const assetPaths = walk(GAMEPLAY_ROOT);
  const sourceFiles = assetPaths.filter((assetPath) => !assetPath.endsWith('.meta'));
  const descendantDirectories = directories(GAMEPLAY_ROOT);
  assert.ok(sourceFiles.length + descendantDirectories.length >= 61);
  for (const assetPath of [...sourceFiles, ...descendantDirectories]) {
    assert.equal(existsSync(`${assetPath}.meta`), true, `${assetPath}.meta`);
  }

  const uuids: string[] = [];
  for (const metaPath of assetPaths.filter((assetPath) => assetPath.endsWith('.meta'))) {
    const meta = readJson<CocosMeta>(metaPath);
    if (meta.uuid) uuids.push(meta.uuid);
    for (const subMeta of Object.values(meta.subMetas ?? {})) {
      if (subMeta.uuid) uuids.push(subMeta.uuid);
    }
  }
  assert.ok(uuids.length >= 105);
  assert.equal(new Set(uuids).size, uuids.length, 'primary/subasset UUID uniqueness');
});

function pick(
  value: Readonly<Record<string, unknown>> | undefined,
  keys: readonly string[],
): Record<string, unknown> {
  assert.ok(value);
  return Object.fromEntries(keys.map((key) => [key, value[key]]));
}

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(path, 'utf8')) as T;
}

function requirePath(path: string | null): string {
  assert.notEqual(path, null);
  return path as string;
}

function sha256(path: string): string {
  return createHash('sha256').update(readFileSync(path)).digest('hex');
}

function walk(root: string): string[] {
  return readdirSync(root).flatMap((name) => {
    const path = `${root}/${name}`;
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function directories(root: string): string[] {
  return readdirSync(root).flatMap((name) => {
    const path = `${root}/${name}`;
    return statSync(path).isDirectory() ? [path, ...directories(path)] : [];
  });
}
