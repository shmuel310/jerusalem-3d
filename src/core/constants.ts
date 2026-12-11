/**
 * Ground-truth architectural and topographical constants for Second Temple Jerusalem (c. AD 30-33).
 * Primary sources:
 *  - Leen & Kathleen Ritmeyer, Jerusalem: The Temple Mount (Carta, 2015)
 *  - R. Steven Notley, Jerusalem: City of the Great King (Carta, 2015)
 *  - Mishnah Middot 1:1-5:4; Josephus, Jewish War 5.184-247 & Antiquities 15.380-425
 *  - Surveyed Herodian platform quadrilateral cross-checked with Warren (1867-70) & openbibleinfo/3D-Temple-Mount
 */

/** 1 Three.js world unit = 1 meter. Origin (0,0,0) = Mount Moriah Foundation Stone at 743.0 m ASL. */
export const ROYAL_CUBIT = 0.525; // 20.67 inches (Ritmeyer p. 24)
export const ORIGIN_ELEVATION_M = 743.0; // Mount Moriah summit ASL (Ritmeyer p. 12)
export const WESTERN_HILL_ELEVATION_M = 773.0; // Upper City ASL (Ritmeyer p. 12)

export const WORLD_EXTENT_X = 2400; // meters (-1200 W to +1200 E)
export const WORLD_EXTENT_Z = 2200; // meters (-1100 N to +1100 S)

/**
 * Surveyed irregular quadrilateral of Herod's Temple Mount platform in local platform coordinates
 * (NW at [0,0], translated so the Holy of Holies sits directly over the Foundation Stone at world [0,0]).
 * Wall lengths: W = 485.0 m, E = 460.25 m, N = 315.0 m, S = 280.0 m.
 */
export const PLAT_LOCAL = {
  NW: [0.0, 0.0] as const,
  NE: [313.9, 26.0] as const,
  SE: [280.0, 485.0] as const,
  SW: [0.0, 485.0] as const,
};

// Offset placing es-Sakhra (Foundation Stone / Holy of Holies) at world (0, 0)
export const PLAT_ORIGIN_OFFSET_X = -105.0;
export const PLAT_ORIGIN_OFFSET_Z = -238.0;

export const TEMPLE_MOUNT = {
  westWallLen: Math.hypot(PLAT_LOCAL.SW[0] - PLAT_LOCAL.NW[0], PLAT_LOCAL.SW[1] - PLAT_LOCAL.NW[1]),
  eastWallLen: Math.hypot(PLAT_LOCAL.SE[0] - PLAT_LOCAL.NE[0], PLAT_LOCAL.SE[1] - PLAT_LOCAL.NE[1]),
  northWallLen: Math.hypot(PLAT_LOCAL.NE[0] - PLAT_LOCAL.NW[0], PLAT_LOCAL.NE[1] - PLAT_LOCAL.NW[1]),
  southWallLen: Math.hypot(PLAT_LOCAL.SE[0] - PLAT_LOCAL.SW[0], PLAT_LOCAL.SE[1] - PLAT_LOCAL.SW[1]),
  esplanadeY: 1.2, // Platform pavement ~744.2 m ASL (relative to 743 m origin)
  parapetHeight: 2.2,
  porticoWidth: 15.0, // 45 ft double porticoes (Ritmeyer p. 75)
  porticoHeight: 13.125, // 25 royal cubits
  sacredSquareSize: 500 * ROYAL_CUBIT, // 262.5 m (Ritmeyer p. 24)
  sacredSquareSkewRad: (4.223 * Math.PI) / 180, // Parallel to pre-Herodian Eastern Wall
  royalStoaRoofType: 'flat-metal-plated' as const, // Ritmeyer p. 69 & Notley p. 89: NO pre-70 terracotta tiles
  royalStoaColumns: 162, // Josephus Ant. 15.413 (4 rows of 40 + 2)
  hasThirdWallInAD30: false, // Agrippa I began Third Wall in AD 41-44 (Notley p. 33)
};

/** Middot 2:1 open-margin rank order inside the 500-cubit sacred square (South > East > North > West) */
export const MIDDOT_MARGINS = {
  west: 62,
  north: 95,
  east: 500 - 62 - 187 - 135, // 116 cubits
  south: 500 - 95 - 135, // 270 cubits
};

/** Herod's Temple Sanctuary & Inner Courts (Ritmeyer pp. 26-30, 122-125; Middot 4:6-5:1) */
export const SANCTUARY = {
  facadeWidth: 100 * ROYAL_CUBIT, // 52.5 m
  facadeHeight: 100 * ROYAL_CUBIT, // 52.5 m
  bodyWidth: 70 * ROYAL_CUBIT, // 36.75 m ("like a lion")
  bodyLength: 100 * ROYAL_CUBIT, // 52.5 m total depth
  upperWidth: 30 * ROYAL_CUBIT, // 15.75 m
  foundationHeight: 6 * ROYAL_CUBIT, // 3.15 m
  altarSize: 32 * ROYAL_CUBIT, // 16.8 m square
  altarHeight: 15 * ROYAL_CUBIT, // 7.875 m
  courtOfWomenSize: 135 * ROYAL_CUBIT, // ~70.875 m (Middot 2:5)
  innerCourtWidth: 135 * ROYAL_CUBIT,
  innerCourtLength: 187 * ROYAL_CUBIT, // Middot 5:1
  shushanGateAxisOffsetM: 0.4, // Within 0.6 m of Sanctuary E-W axis
};

/** Antonia Fortress (Ritmeyer pp. 88-91) */
export const ANTONIA = {
  rockscarpHeight: 9.75, // 32 ft
  towerHeightStandard: 50 * ROYAL_CUBIT, // 26.25 m (NW, NE, SW)
  towerHeightSE: 70 * ROYAL_CUBIT, // 36.75 m (SE watchtower overlooking courts)
  footprintW: 115,
  footprintD: 45,
};

/** Herod's Palace & Three Towers (Josephus War 5.161-175; Notley pp. 34-40) */
export const HEROD_TOWERS = {
  hippicus: { w: 25 * ROYAL_CUBIT, h: 80 * ROYAL_CUBIT },
  phasael: { w: 40 * ROYAL_CUBIT, h: 90 * ROYAL_CUBIT },
  mariamme: { w: 20 * ROYAL_CUBIT, h: 55 * ROYAL_CUBIT },
};

export type SolarSeason = 'spring' | 'summer' | 'autumn' | 'winter';

export const SOLAR_SEASON_DECLINATION: Record<
  SolarSeason,
  { declDeg: number; labelEn: string; labelZh: string }
> = {
  spring: { declDeg: 9.5, labelEn: 'Apr 14 · Passover', labelZh: '4月14日 · 逾越節' },
  summer: { declDeg: 23.44, labelEn: 'Jun 21 · Summer', labelZh: '6月21日 · 夏至' },
  autumn: { declDeg: -8.5, labelEn: 'Oct 15 · Sukkot', labelZh: '10月15日 · 住棚節' },
  winter: { declDeg: -23.44, labelEn: 'Dec 21 · Winter', labelZh: '12月21日 · 冬至' },
};

export interface SolarTelemetry {
  position: [number, number, number];
  altitudeDeg: number;
  azimuthDeg: number;
  azimuthRad: number;
  compass: string;
}

const COMPASS_DIRS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];

/**
 * Computes full astronomical solar position & telemetry for Jerusalem (31.778°N, 35.235°E).
 */
export function getJerusalemSolarTelemetry(
  hour: number,
  radius = 950,
  season: SolarSeason = 'spring',
): SolarTelemetry {
  const lat = (31.778 * Math.PI) / 180;
  const decl = (SOLAR_SEASON_DECLINATION[season].declDeg * Math.PI) / 180;
  const hourAngle = ((hour - 12) * 15 * Math.PI) / 180;

  const sinAlt =
    Math.sin(lat) * Math.sin(decl) + Math.cos(lat) * Math.cos(decl) * Math.cos(hourAngle);
  const alt = Math.asin(Math.max(-0.45, Math.min(1, sinAlt)));

  const cosAz =
    (Math.sin(decl) - Math.sin(alt) * Math.sin(lat)) /
    Math.max(0.001, Math.cos(alt) * Math.cos(lat));
  let az = Math.acos(Math.max(-1, Math.min(1, cosAz)));
  if (hour > 12) az = 2 * Math.PI - az;

  // Three.js coords: +X = East, -Z = North, +Z = South, +Y = Up
  const y = radius * Math.sin(alt);
  const horiz = radius * Math.cos(alt);
  const x = horiz * Math.sin(az);
  const z = -horiz * Math.cos(az);

  const azimuthDeg = ((az * 180) / Math.PI + 360) % 360;
  const altitudeDeg = (alt * 180) / Math.PI;
  const compass = COMPASS_DIRS[Math.round(azimuthDeg / 22.5) % 16];

  return {
    position: [x, y, z],
    altitudeDeg,
    azimuthDeg,
    azimuthRad: az,
    compass,
  };
}

/**
 * Compute sun vector for Jerusalem (31.778 deg N) for the selected season (default mid-April Passover).
 * @param hour Local solar hour (0..24)
 */
export function getJerusalemSunPosition(
  hour: number,
  radius = 950,
  season: SolarSeason = 'spring',
): [number, number, number] {
  return getJerusalemSolarTelemetry(hour, radius, season).position;
}
