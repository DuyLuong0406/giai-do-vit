import assert from 'node:assert/strict';
import test from 'node:test';
import {
  convexPolygonsContactInclusive,
  transformRect,
} from '../../../assets/app/gameplay/domain/geometry.ts';

const identity = Object.freeze({
  x: 0,
  y: 0,
  rotationDegrees: 0,
  scaleX: 1,
  scaleY: 1,
});

test('polygon contact includes exact shared edges and corners', () => {
  const first = transformRect({ x: 0, y: 0, width: 54, height: 54 }, identity);
  const sharedEdge = transformRect(
    { x: 54, y: 0, width: 54, height: 54 },
    identity,
  );
  const sharedCorner = transformRect(
    { x: 54, y: 54, width: 54, height: 54 },
    identity,
  );
  const separated = transformRect(
    { x: 54.000001, y: 0, width: 54, height: 54 },
    identity,
  );
  assert.equal(convexPolygonsContactInclusive(first, sharedEdge), true);
  assert.equal(convexPolygonsContactInclusive(first, sharedCorner), true);
  assert.equal(convexPolygonsContactInclusive(first, separated), false);
});

test('coverage contact applies plate translation, rotation and non-uniform scale', () => {
  const coverage = transformRect(
    { x: 0, y: 0, width: 40, height: 20 },
    { x: 100, y: 25, rotationDegrees: 90, scaleX: 2, scaleY: 0.5 },
  );
  // Rotated/scaled coverage spans world x=[95,105], y=[-15,65].
  const edgeTouchingHole = transformRect(
    { x: 132, y: 25, width: 54, height: 54 },
    identity,
  );
  const separatedHole = transformRect(
    { x: 132.000001, y: 25, width: 54, height: 54 },
    identity,
  );
  assert.equal(convexPolygonsContactInclusive(coverage, edgeTouchingHole), true);
  assert.equal(convexPolygonsContactInclusive(coverage, separatedHole), false);

  const untransformedCoverage = transformRect(
    { x: 0, y: 0, width: 40, height: 20 },
    identity,
  );
  assert.equal(
    convexPolygonsContactInclusive(untransformedCoverage, edgeTouchingHole),
    false,
  );
});
