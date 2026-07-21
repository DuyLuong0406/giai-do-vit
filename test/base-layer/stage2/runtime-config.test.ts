import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  RuntimeLevelRepository,
  type RuntimeConfigBundle,
} from '../../../assets/app/gameplay/config/runtime-config.ts';
import { CONFIGURED_PALETTE_IDS } from '../../../assets/app/gameplay/contracts/level-catalog.ts';
import { sha256Utf8 } from '../../../assets/app/gameplay/crypto/sha256.ts';

const ROOT = 'assets/app/gameplay/config';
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
