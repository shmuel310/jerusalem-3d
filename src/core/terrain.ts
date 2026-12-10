import bedrockData from '../data/bedrock-grid.json';
import { ORIGIN_ELEVATION_M } from './constants';

const GRID_N = bedrockData.gridN;
const EXTENT_X = bedrockData.extentX;
const EXTENT_Z = bedrockData.extentZ;
const ELEVATIONS = bedrockData.elevations;

export interface FootprintTerrainStats {
  minY: number;
  maxY: number;
  avgY: number;
  centerY: number;
  slopeSpan: number;
}

/**
 * Bilinearly interpolates the real satellite-derived + archaeologically corrected
 * 1st-century AD Jerusalem bedrock elevation (meters ASL) at world (x, z).
 *
 * Data provenance: AWS Terrarium z=14 DEM (Copernicus/SRTM) 257x257 high-res grid
 * with documented post-AD 70 rubble fill removed from the Tyropoeon, Kidron, and
 * Bezetha Valleys (Ritmeyer 2015 pp. 11-13; Warren 1867-70).
 */
export function getElevationASL(x: number, z: number): number {
  const u = Math.max(0, Math.min(1, (x + EXTENT_X / 2) / EXTENT_X));
  const v = Math.max(0, Math.min(1, (z + EXTENT_Z / 2) / EXTENT_Z));

  const fx = u * (GRID_N - 1);
  const fz = v * (GRID_N - 1);
  const ix = Math.min(GRID_N - 2, Math.floor(fx));
  const iz = Math.min(GRID_N - 2, Math.floor(fz));
  const dx = fx - ix;
  const dz = fz - iz;

  const idx = (row: number, col: number) => row * GRID_N + col;
  const e00 = ELEVATIONS[idx(iz, ix)];
  const e10 = ELEVATIONS[idx(iz, ix + 1)];
  const e01 = ELEVATIONS[idx(iz + 1, ix)];
  const e11 = ELEVATIONS[idx(iz + 1, ix + 1)];

  return (
    e00 * (1 - dx) * (1 - dz) +
    e10 * dx * (1 - dz) +
    e01 * (1 - dx) * dz +
    e11 * dx * dz
  );
}

/**
 * Returns Three.js local Y coordinate (0 = Mount Moriah Foundation Stone at 743.0 m ASL).
 */
export function getTerrainY(x: number, z: number): number {
  return getElevationASL(x, z) - ORIGIN_ELEVATION_M;
}

/**
 * Computes local bedrock slope magnitude (dy / horizontal meters) using central differences.
 */
export function getTerrainSlope(x: number, z: number, step = 4.0): number {
  const gx = (getTerrainY(x + step, z) - getTerrainY(x - step, z)) / (2 * step);
  const gz = (getTerrainY(x, z + step) - getTerrainY(x, z - step)) / (2 * step);
  return Math.hypot(gx, gz);
}

/**
 * Samples terrain elevation across a rotated rectangular building footprint.
 * Guarantees buildings placed at floorY >= maxY never sink into hillsides while
 * retaining podiums extending down to minY - skirt never float on the downhill side.
 */
export function sampleFootprintStats(
  cx: number,
  cz: number,
  width: number,
  depth: number,
  rotationY = 0,
  gridSamples = 5,
): FootprintTerrainStats {
  const cos = Math.cos(rotationY);
  const sin = Math.sin(rotationY);
  const n = Math.max(2, gridSamples);

  let minY = Infinity;
  let maxY = -Infinity;
  let sumY = 0;
  let count = 0;

  for (let ix = 0; ix < n; ix++) {
    const lx = ((ix / (n - 1)) - 0.5) * width;
    for (let iz = 0; iz < n; iz++) {
      const lz = ((iz / (n - 1)) - 0.5) * depth;
      const wx = cx + lx * cos + lz * sin;
      const wz = cz - lx * sin + lz * cos;
      const y = getTerrainY(wx, wz);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      sumY += y;
      count++;
    }
  }

  const centerY = getTerrainY(cx, cz);
  return {
    minY,
    maxY,
    avgY: sumY / count,
    centerY,
    slopeSpan: maxY - minY,
  };
}

/**
 * Samples elevation bounds along a line segment (for walls, viaducts, and stepped streets).
 */
export function sampleSegmentStats(
  x0: number,
  z0: number,
  x1: number,
  z1: number,
  samples = 5,
): { minY: number; maxY: number; startY: number; endY: number } {
  let minY = Infinity;
  let maxY = -Infinity;
  const n = Math.max(2, samples);
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const y = getTerrainY(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  return {
    minY,
    maxY,
    startY: getTerrainY(x0, z0),
    endY: getTerrainY(x1, z1),
  };
}
