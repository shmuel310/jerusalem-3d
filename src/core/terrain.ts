import bedrockData from '../data/bedrock-grid.json';
import { ORIGIN_ELEVATION_M } from './constants';

const GRID_N = bedrockData.gridN;
const EXTENT_X = bedrockData.extentX;
const EXTENT_Z = bedrockData.extentZ;
const ELEVATIONS = bedrockData.elevations;

/**
 * Bilinearly interpolates the real satellite-derived + archaeologically corrected
 * 1st-century AD Jerusalem bedrock elevation (meters ASL) at world (x, z).
 *
 * Data provenance: AWS Terrarium z=14 DEM (Copernicus/SRTM) with documented post-AD 70
 * rubble fill removed from the Tyropoeon, Kidron, and Bezetha Valleys (Ritmeyer 2015 pp. 11-13).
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
