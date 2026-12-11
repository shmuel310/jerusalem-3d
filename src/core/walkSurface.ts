import * as THREE from 'three';
import {
  PLAT_LOCAL,
  PLAT_ORIGIN_OFFSET_X,
  PLAT_ORIGIN_OFFSET_Z,
  SANCTUARY,
  TEMPLE_MOUNT,
} from './constants';
import { latLonToXZ, SITE_GPS } from './geo';
import { getTerrainY, sampleFootprintStats } from './terrain';

/** Natural human eye height above the walkable surface (meters). */
export const WALK_EYE_HEIGHT = 1.68;

// Precomputed Temple Mount world corners (clockwise: NW -> NE -> SE -> SW)
const TM_NW: [number, number] = [
  PLAT_LOCAL.NW[0] + PLAT_ORIGIN_OFFSET_X,
  PLAT_LOCAL.NW[1] + PLAT_ORIGIN_OFFSET_Z,
];
const TM_NE: [number, number] = [
  PLAT_LOCAL.NE[0] + PLAT_ORIGIN_OFFSET_X,
  PLAT_LOCAL.NE[1] + PLAT_ORIGIN_OFFSET_Z,
];
const TM_SE: [number, number] = [
  PLAT_LOCAL.SE[0] + PLAT_ORIGIN_OFFSET_X,
  PLAT_LOCAL.SE[1] + PLAT_ORIGIN_OFFSET_Z,
];
const TM_SW: [number, number] = [
  PLAT_LOCAL.SW[0] + PLAT_ORIGIN_OFFSET_X,
  PLAT_LOCAL.SW[1] + PLAT_ORIGIN_OFFSET_Z,
];

const STOA_CENTER_X = (TM_SW[0] + TM_SE[0]) / 2;
const DOUBLE_GATE_X = STOA_CENTER_X - 30; // 5.0
const TRIPLE_GATE_X = STOA_CENTER_X + 68; // 103.0
const SOUTH_WALL_Z = TM_SW[1]; // 247.0
const SOUTH_STAIR_TOP_Y = TEMPLE_MOUNT.esplanadeY - 6.5; // -5.3

// Precompute hero podium heights once so getWalkSurfaceY stays O(1) per frame
const [BET_X, BET_Z] = latLonToXZ(SITE_GPS.poolOfBethesda[0], SITE_GPS.poolOfBethesda[1]);
const BET_FLOOR_Y = sampleFootprintStats(BET_X, BET_Z, 72, 98, 0, 5).maxY + 0.5;

const [SIL_X, SIL_Z] = latLonToXZ(SITE_GPS.poolOfSiloam[0], SITE_GPS.poolOfSiloam[1]);
const SIL_RIM_Y = sampleFootprintStats(SIL_X, SIL_Z, 74, 52, 0, 5).maxY + 0.5 + 1.8;

const [CON_X, CON_Z] = latLonToXZ(SITE_GPS.councilChamber[0], SITE_GPS.councilChamber[1]);
const CON_FLOOR_Y = sampleFootprintStats(CON_X, CON_Z, 46, 40, 0, 5).maxY + 0.5;

const [, ROB_Z] = latLonToXZ(SITE_GPS.robinsonsArch[0], SITE_GPS.robinsonsArch[1]);
const ROB_STAIR_START_Z = ROB_Z + 9; // ~225.8
const ROB_STAIR_RUN = 78;
const ROB_STAIR_TOP_Y = TEMPLE_MOUNT.esplanadeY - 0.8; // 0.4
const ROB_STAIR_END_Y = getTerrainY(TM_SW[0] - 22, ROB_Z + ROB_STAIR_RUN) + 1.4;

const [, WIL_Z] = latLonToXZ(SITE_GPS.wilsonsArch[0], SITE_GPS.wilsonsArch[1]);
const WIL_DECK_Y = TEMPLE_MOUNT.esplanadeY - 0.5; // 0.7

const PLAZA_TOP_Y =
  sampleFootprintStats(DOUBLE_GATE_X, SOUTH_WALL_Z + 38, 76, 16, 0, 4).maxY + 0.55;

/**
 * Exact 2D point-in-quadrilateral check for the surveyed Herodian Temple Mount platform.
 * Positive `margin` shrinks the polygon inward; negative `margin` expands it outward.
 */
export function isInsideTempleMount(x: number, z: number, margin = 0): boolean {
  // West edge: x = -105
  if (x < TM_SW[0] + margin) return false;
  // South edge: z = 247
  if (z > TM_SW[1] - margin) return false;

  // North edge: line from NW(-105, -238) to NE(208.9, -212)
  const northT = (x - TM_NW[0]) / (TM_NE[0] - TM_NW[0]);
  const northZ = TM_NW[1] + northT * (TM_NE[1] - TM_NW[1]);
  if (z < northZ + margin) return false;

  // East edge: line from NE(208.9, -212) to SE(175, 247)
  const eastT = (z - TM_NE[1]) / (TM_SE[1] - TM_NE[1]);
  const eastX = TM_NE[0] + eastT * (TM_SE[0] - TM_NE[0]);
  if (x > eastX - margin) return false;

  return true;
}

/**
 * Checks whether (x, z) lies inside the enclosed Inner Court / Sanctuary walls
 * (excluding the open esplanade outside the Soreg).
 */
export function isInsideInnerCourtWalls(x: number, z: number, margin = 1.5): boolean {
  const totalLen = SANCTUARY.innerCourtLength + SANCTUARY.courtOfWomenSize; // ~169 m
  const courtHalfW = SANCTUARY.innerCourtWidth / 2; // ~35.44 m
  const courtCenterX = 39;
  const minX = courtCenterX - totalLen / 2 - margin;
  const maxX = courtCenterX + totalLen / 2 + margin;
  return x >= minX && x <= maxX && Math.abs(z) <= courtHalfW + margin;
}

/**
 * Returns the true walkable surface Y coordinate (meters, relative to Moriah 743 m ASL)
 * at world (x, z), accounting for the Temple Mount esplanade, Southern Steps & Plaza,
 * Wilson's Arch bridge, Robinson's Arch staircase, hero landmark podiums, and bedrock terrain.
 */
export function getWalkSurfaceY(x: number, z: number): number {
  // 1. Temple Mount Esplanade
  if (isInsideTempleMount(x, z, -0.5)) {
    return TEMPLE_MOUNT.esplanadeY;
  }

  // 2. Wilson's Arch Great Bridge deck (connecting Western Wall to Upper City / Xystus)
  if (x >= TM_SW[0] - 96 && x <= TM_SW[0] + 1 && Math.abs(z - WIL_Z) <= 9.5) {
    return WIL_DECK_Y;
  }

  // 3. Robinson's Arch Southwestern Access Staircase (descending south along Western Wall)
  if (
    x >= TM_SW[0] - 29 &&
    x <= TM_SW[0] + 1 &&
    z >= ROB_Z - 6 &&
    z <= ROB_STAIR_START_Z + ROB_STAIR_RUN + 4
  ) {
    const t = Math.max(0, Math.min(1, (z - ROB_STAIR_START_Z) / ROB_STAIR_RUN));
    return ROB_STAIR_TOP_Y * (1 - t) + ROB_STAIR_END_Y * t;
  }

  // 4. Southern Steps (Double Gate & Triple Gate monumental staircases)
  const inDoubleStairs = Math.abs(x - DOUBLE_GATE_X) <= 34 && z >= SOUTH_WALL_Z && z <= SOUTH_WALL_Z + 31;
  const inTripleStairs = Math.abs(x - TRIPLE_GATE_X) <= 15 && z >= SOUTH_WALL_Z && z <= SOUTH_WALL_Z + 32;
  if (inDoubleStairs || inTripleStairs) {
    const t = Math.max(0, Math.min(1, (z - (SOUTH_WALL_Z + 1)) / 29.5));
    const footY = inDoubleStairs ? PLAZA_TOP_Y : getTerrainY(x, SOUTH_WALL_Z + 32) + 0.5;
    return SOUTH_STAIR_TOP_Y * (1 - t) + footY * t;
  }

  // 5. Southern Approach Flagstone Plaza
  if (Math.abs(x - DOUBLE_GATE_X) <= 38 && z >= SOUTH_WALL_Z + 30 && z <= SOUTH_WALL_Z + 48) {
    return PLAZA_TOP_Y;
  }

  // 6. Pool of Bethesda podium
  if (Math.abs(x - BET_X) <= 36 && Math.abs(z - BET_Z) <= 49) {
    return BET_FLOOR_Y;
  }

  // 7. Pool of Siloam rim & colonnaded plaza
  if (Math.abs(x - SIL_X) <= 37 && Math.abs(z - SIL_Z) <= 27) {
    return SIL_RIM_Y;
  }

  // 8. Council Chamber (Bouleuterion / Xystus) podium
  if (Math.abs(x - CON_X) <= 24 && Math.abs(z - CON_Z) <= 21) {
    return CON_FLOOR_Y;
  }

  // 9. Natural Jerusalem bedrock terrain + street flagstone allowance
  return getTerrainY(x, z) + 0.45;
}

/**
 * Ensures a 3D walk camera position stays safely above the walkable surface
 * (never sinking underground or inside the Temple Mount retaining podium).
 */
export function harmonizeWalkPoint(
  point: THREE.Vector3,
  eyeHeight = WALK_EYE_HEIGHT,
): THREE.Vector3 {
  const minY = getWalkSurfaceY(point.x, point.z) + eyeHeight;
  if (point.y < minY) {
    point.y = minY;
  }
  return point;
}

/**
 * Checks whether a segment crosses the solid Temple Mount retaining perimeter
 * outside of legitimate architectural access points (Robinson's Arch, Wilson's Arch,
 * Southern Steps / Huldah Gates, Shushan Gate).
 */
export function isLegitimatePlatformThreshold(x: number, z: number): boolean {
  // Robinson's Arch SW access (x near -105, z near 212..232)
  if (Math.abs(x - TM_SW[0]) < 14 && z >= 205 && z <= 238) return true;
  // Wilson's Arch bridge access (x near -105, z near 76..96)
  if (Math.abs(x - TM_SW[0]) < 14 && Math.abs(z - WIL_Z) < 14) return true;
  // Southern Huldah Double & Triple Gates
  if (Math.abs(z - SOUTH_WALL_Z) < 12 && (Math.abs(x - DOUBLE_GATE_X) < 34 || Math.abs(x - TRIPLE_GATE_X) < 16)) {
    return true;
  }
  return false;
}

/**
 * Builds a ground-harmonized Catmull-Rom walk curve between two stops so every
 * sampled point along the path respects surface height and avoids underground dips.
 */
export function buildHarmonizedCurve(
  start: [number, number, number],
  waypoints: [number, number, number][] | undefined,
  end: [number, number, number],
): THREE.CatmullRomCurve3 {
  const rawPts: THREE.Vector3[] = [
    harmonizeWalkPoint(new THREE.Vector3(...start)),
    ...(waypoints ?? []).map((p) => harmonizeWalkPoint(new THREE.Vector3(...p))),
    harmonizeWalkPoint(new THREE.Vector3(...end)),
  ];
  const baseCurve = new THREE.CatmullRomCurve3(rawPts, false, 'centripetal', 0.5);
  // Densify and surface-clamp along terrain crests & stair landings so the spline never dips underground
  const totalLen = Math.max(1, baseCurve.getLength());
  const samples = Math.max(16, Math.min(120, Math.ceil(totalLen / 10)));
  const densePts: THREE.Vector3[] = [];
  for (let i = 0; i <= samples; i++) {
    const pt = baseCurve.getPoint(i / samples);
    harmonizeWalkPoint(pt, WALK_EYE_HEIGHT);
    densePts.push(pt);
  }
  return new THREE.CatmullRomCurve3(densePts, false, 'centripetal', 0.5);
}
