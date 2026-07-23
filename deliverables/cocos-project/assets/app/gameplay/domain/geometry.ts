export interface Point2 {
  readonly x: number;
  readonly y: number;
}

export interface Rect2 {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface Transform2 {
  readonly x: number;
  readonly y: number;
  readonly rotationDegrees: number;
  readonly scaleX: number;
  readonly scaleY: number;
}

export type PlateArchetypeId =
  | 'Plate_3H_1'
  | 'Plate_3H_2'
  | 'Plate_4H_1'
  | 'Plate_5H_1';

export interface PlateArchetype {
  readonly id: PlateArchetypeId;
  readonly holeCenters: readonly Readonly<Point2>[];
  readonly coverageRects: readonly Readonly<Rect2>[];
}

const ARCHETYPES: Readonly<Record<PlateArchetypeId, PlateArchetype>> =
  Object.freeze({
    Plate_3H_1: archetype('Plate_3H_1', [
      point(0, -34), point(-44, 34), point(44, 34),
    ], [
      rect(0, -66, 30, 10), rect(0, -51, 70, 20),
      rect(0, -31, 115, 20), rect(0, -11, 150, 20),
      rect(0, 24, 180, 50), rect(0, 59, 160, 20),
    ]),
    Plate_3H_2: archetype('Plate_3H_2', [
      point(0, -60), point(-50, 40), point(50, 40),
    ], [
      rect(0, 110, 100, 20), rect(0, -110, 100, 20),
      rect(0, 90, 150, 20), rect(0, -90, 150, 20),
      rect(0, 70, 200, 20), rect(0, -70, 200, 20),
      rect(0, 50, 240, 20), rect(0, -50, 240, 20),
      rect(0, 0, 300, 80), rect(159, 0, 16, 50),
      rect(-159, 0, 16, 50),
    ]),
    Plate_4H_1: archetype('Plate_4H_1', [
      point(-95, -95), point(-95, 95), point(95, 95), point(95, -95),
    ], [
      rect(0, 0, 260, 260), rect(-110, 135, 40, 10),
      rect(-110, -135, 40, 10), rect(110, -135, 40, 10),
      rect(110, 135, 40, 10), rect(135, 110, 10, 40),
      rect(135, -110, 10, 40), rect(-135, 110, 10, 40),
      rect(-135, -110, 10, 40),
    ]),
    Plate_5H_1: archetype('Plate_5H_1', [
      point(-95, -95), point(-95, 95), point(95, 95), point(95, -95),
      point(0, 0),
    ], [
      rect(0, 0, 260, 260), rect(135, 110, 10, 40),
      rect(135, -110, 10, 40), rect(-135, -110, 10, 40),
      rect(-135, 110, 10, 40), rect(110, 135, 40, 10),
      rect(110, -135, 40, 10), rect(-110, -135, 40, 10),
      rect(-110, 135, 40, 10),
    ]),
  });

export function getPlateArchetype(value: string): PlateArchetype | undefined {
  return ARCHETYPES[value as PlateArchetypeId];
}

export function getPlateArchetypeByPrefabUuid(
  prefabUuid: string,
): PlateArchetype | undefined {
  const id = PREFAB_UUID_TO_ARCHETYPE[prefabUuid];
  return id === undefined ? undefined : ARCHETYPES[id];
}

export function transformedHolePolygon(
  localCenter: Readonly<Point2>,
  transform: Readonly<Transform2>,
): readonly Readonly<Point2>[] {
  return transformRect(rect(localCenter.x, localCenter.y, 54, 54), transform);
}

export function transformedCoveragePolygons(
  archetypeValue: Readonly<PlateArchetype>,
  transform: Readonly<Transform2>,
): readonly (readonly Readonly<Point2>[])[] {
  return Object.freeze(
    archetypeValue.coverageRects.map((value) => transformRect(value, transform)),
  );
}

/**
 * Mirrors Cocos BoxCollider polygon contact: world transforms are applied and
 * boundary-only contact is an intersection. Separation must therefore be
 * strict; equal projections intentionally remain colliding.
 */
export function convexPolygonsContactInclusive(
  first: readonly Readonly<Point2>[],
  second: readonly Readonly<Point2>[],
): boolean {
  if (first.length < 3 || second.length < 3) return false;
  for (const polygon of [first, second]) {
    for (let index = 0; index < polygon.length; index += 1) {
      const start = polygon[index];
      const end = polygon[(index + 1) % polygon.length];
      const axis = { x: -(end.y - start.y), y: end.x - start.x };
      if (axis.x === 0 && axis.y === 0) continue;
      const firstProjection = project(first, axis);
      const secondProjection = project(second, axis);
      if (firstProjection.maximum < secondProjection.minimum
        || secondProjection.maximum < firstProjection.minimum) return false;
    }
  }
  return true;
}

export function holeContactsPlateCoverage(
  holeCenter: Readonly<Point2>,
  holeTransform: Readonly<Transform2>,
  coveringArchetype: Readonly<PlateArchetype>,
  coveringTransform: Readonly<Transform2>,
): boolean {
  const holePolygon = transformedHolePolygon(holeCenter, holeTransform);
  return transformedCoveragePolygons(coveringArchetype, coveringTransform)
    .some((polygon) => convexPolygonsContactInclusive(holePolygon, polygon));
}

export function transformRect(
  value: Readonly<Rect2>,
  transform: Readonly<Transform2>,
): readonly Readonly<Point2>[] {
  const halfWidth = value.width / 2;
  const halfHeight = value.height / 2;
  return Object.freeze([
    transformPoint({ x: value.x - halfWidth, y: value.y - halfHeight }, transform),
    transformPoint({ x: value.x + halfWidth, y: value.y - halfHeight }, transform),
    transformPoint({ x: value.x + halfWidth, y: value.y + halfHeight }, transform),
    transformPoint({ x: value.x - halfWidth, y: value.y + halfHeight }, transform),
  ]);
}

export function transformPoint(
  value: Readonly<Point2>,
  transform: Readonly<Transform2>,
): Readonly<Point2> {
  const scaledX = value.x * transform.scaleX;
  const scaledY = value.y * transform.scaleY;
  const radians = transform.rotationDegrees * Math.PI / 180;
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);
  return Object.freeze({
    x: transform.x + scaledX * cosine - scaledY * sine,
    y: transform.y + scaledX * sine + scaledY * cosine,
  });
}

function project(
  polygon: readonly Readonly<Point2>[],
  axis: Readonly<Point2>,
): Readonly<{ minimum: number; maximum: number }> {
  let minimum = Number.POSITIVE_INFINITY;
  let maximum = Number.NEGATIVE_INFINITY;
  for (const vertex of polygon) {
    const scalar = vertex.x * axis.x + vertex.y * axis.y;
    minimum = Math.min(minimum, scalar);
    maximum = Math.max(maximum, scalar);
  }
  return { minimum, maximum };
}

function archetype(
  id: PlateArchetypeId,
  holeCenters: readonly Readonly<Point2>[],
  coverageRects: readonly Readonly<Rect2>[],
): PlateArchetype {
  return Object.freeze({
    id,
    holeCenters: Object.freeze(holeCenters),
    coverageRects: Object.freeze(coverageRects),
  });
}

function point(x: number, y: number): Readonly<Point2> {
  return Object.freeze({ x, y });
}

function rect(x: number, y: number, width: number, height: number): Readonly<Rect2> {
  return Object.freeze({ x, y, width, height });
}

const PREFAB_UUID_TO_ARCHETYPE: Readonly<Record<string, PlateArchetypeId>> =
  Object.freeze({
    'b4Bp8tLORLTofQnG0nO+J8': 'Plate_3H_1',
    'e5mL2qnXlM+bH3Xu2sz89m': 'Plate_3H_2',
    'a54lE2EwVPxI6mvN7mta4N': 'Plate_4H_1',
    '5aJgF++lNFHqN7+mISpMRi': 'Plate_5H_1',
  });
