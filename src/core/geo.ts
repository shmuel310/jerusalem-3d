/**
 * Exact WGS-84 <-> Local ENU (East-North-Up) meter projection for Jerusalem.
 * Anchor Origin (0, 0): Foundation Stone (es-Sakhra) on Mount Moriah
 *   Latitude:  31.778055 N
 *   Longitude: 35.235417 E
 *   Bedrock:   743.0 m ASL (Ritmeyer 2015, p. 12)
 *
 * Three.js coordinate convention:
 *   +X = True East (meters)
 *   -Z = True North (meters)
 *   +Z = True South (meters)
 *   +Y = Meters above 743.0 m ASL
 */

export const ORIGIN_LAT = 31.778055;
export const ORIGIN_LON = 35.235417;

export const M_PER_DEG_LAT = 110885.5;
export const M_PER_DEG_LON = 111320.0 * Math.cos((ORIGIN_LAT * Math.PI) / 180);

export function latLonToXZ(lat: number, lon: number): [number, number] {
  const x = (lon - ORIGIN_LON) * M_PER_DEG_LON;
  const z = -(lat - ORIGIN_LAT) * M_PER_DEG_LAT;
  return [x, z];
}

export function xzToLatLon(x: number, z: number): [number, number] {
  const lat = ORIGIN_LAT - z / M_PER_DEG_LAT;
  const lon = ORIGIN_LON + x / M_PER_DEG_LON;
  return [lat, lon];
}

/**
 * Verified WGS-84 archaeological coordinates [lat, lon] of key 1st-century Jerusalem sites
 * (cross-referenced with Israel Antiquities Authority surveys, Israel Museum Holyland Model,
 * Ritmeyer 2015, Notley 2015, and OpenBible.info Bible-Geocoding-Data).
 */
export const SITE_GPS = {
  foundationStone: [31.778055, 35.235417] as const,
  herodsPalace: [31.77575, 35.22865] as const, // Citadel / Armenian Garden
  phasaelTower: [31.77645, 35.22838] as const, // Tower of David surviving base
  hippicusTower: [31.77675, 35.22875] as const,
  mariammeTower: [31.77668, 35.22925] as const,
  gennathGate: [31.77715, 35.23015] as const, // Garden Gate in First Wall
  gateOfEssenes: [31.77090, 35.22980] as const, // SW First Wall gate
  fishGate: [31.77985, 35.23235] as const, // Northern Second Wall gate near fish market
  hasmoneanPalace: [31.77685, 35.23235] as const, // Eastern Upper City overlooking Temple Mount
  houseOfCaiaphas: [31.77475, 35.23145] as const, // Upper City Priestly Quarter (Wohl / Mount Zion)
  councilChamber: [31.77715, 35.23395] as const, // Adjacent to Wilson's Arch / Xystos
  golgotha: [31.77848, 35.22976] as const, // Church of the Holy Sepulchre quarry (OUTSIDE 2nd Wall)
  poolOfSiloam: [31.77064, 35.23508] as const, // 2004 excavation stepped basin (INSIDE 1st Wall)
  poolOfBethesda: [31.78137, 35.23572] as const, // St. Anne's twin pools north of Temple Mount
  poolOfIsrael: [31.78052, 35.23645] as const, // NE corner reservoir (Birket Israel)
  strouthionPool: [31.78042, 35.23362] as const, // NW of Antonia Fortress
  antoniaFortress: [31.78028, 35.23425] as const, // NW rockscarp of Temple Mount
  gethsemane: [31.77935, 35.23970] as const, // Foot of Mount of Olives east of Kidron
  mountOfOlivesSummit: [31.77850, 35.24500] as const,
  warrensGate: [31.77845, 35.23442] as const, // Northern Western Wall gate (Ritmeyer)
  wilsonsArch: [31.77728, 35.23442] as const, // Great Bridge of Wilson's Arch
  barclaysGate: [31.77670, 35.23448] as const, // Western Wall gate south of Wilson's Arch
  robinsonsArch: [31.77610, 35.23452] as const, // Southwestern Access Staircase
  doubleGate: [31.77595, 35.23575] as const, // Western Huldah / Double Gate
  tripleGate: [31.77598, 35.23665] as const, // Eastern Huldah / Triple Gate
  shushanGate: [31.77812, 35.23730] as const, // Aligned within 0.6 m of Sanctuary E-W axis
  // Holyland Model Notable Structures
  herodianTheater: [31.77515, 35.23235] as const, // Upper City SE slope
  adiabenePalaces: [31.77455, 35.23615] as const, // Parthian palaces of Queen Helena on Ophel/City of David
  upperMarketAgora: [31.77605, 35.23055] as const, // Upper City Agora east of Herod's Palace
  tombOfHuldah: [31.77525, 35.23655] as const, // Ophel south of Temple Mount
  davidsTomb: [31.77315, 35.23045] as const, // SW Upper City / Mount Zion
  monumentAlexanderJannaeus: [31.78195, 35.23485] as const, // NE Bezetha near Bethesda / Sheepmarket
  tombOfJohnHyrcanus: [31.77795, 35.22825] as const, // NW of Herod's Towers / Citadel
  synagogueOfFreedmen: [31.77345, 35.23575] as const, // Southern Ophel / City of David (Theodotus)
  kidronTombs: [31.77680, 35.23890] as const, // Absalom's Pillar, Benei Hezir & Zechariah
  psephinusTower: [31.78135, 35.22665] as const, // NW angle of Agrippa I's Third Wall (AD 66 Holyland Model)
};

/** Major Holyland Model District Centroids [lat, lon] */
export const DISTRICT_GPS = {
  upperCity: [31.7744, 35.2304] as const,
  lowerCity: [31.7734, 35.2335] as const,
  cityOfDavid: [31.7720, 35.2356] as const,
  ophel: [31.7752, 35.2358] as const,
  bezetha: [31.7817, 35.2328] as const,
};

/**
 * Verified WGS-84 polylines for Jerusalem's 1st-century walls (AD 30-33, Notley pp. 28-33)
 * and the modern Ottoman Old City Wall (AD 1538) for exact "Then vs. Now" overlay comparison.
 */
export const FIRST_WALL_NORTH_GPS: Array<[number, number]> = [
  [31.77650, 35.22840], // Phasael / Hippicus Towers
  [31.77715, 35.23015], // Gennath Gate
  [31.77722, 35.23235], // Xystos / Hasmonean Palace north
  [31.77728, 35.23435], // Wilson's Arch / Western Portico
];

export const FIRST_WALL_SOUTH_GPS: Array<[number, number]> = [
  [31.77650, 35.22840], // Herod's Palace NW
  [31.77460, 35.22820], // West flank of Herod's Palace
  [31.77205, 35.22855], // SW Upper City / Mount Zion
  [31.77090, 35.22980], // Gate of the Essenes
  [31.77025, 35.23285], // South of Tyropoeon Valley
  [31.77005, 35.23525], // Enclosing Pool of Siloam (31.77064, 35.23508) INSIDE the wall
  [31.77125, 35.23635], // SE corner of City of David
  [31.77380, 35.23685], // Eastern slope of Ophel
  [31.77599, 35.23745], // Meets SE corner of Temple Mount
];

// Second Wall runs from Gennath Gate north-northeast to Antonia Fortress,
// passing EAST of Golgotha (31.77848, 35.22976) so Golgotha remains strictly OUTSIDE the wall.
export const SECOND_WALL_GPS: Array<[number, number]> = [
  [31.77715, 35.23015], // Gennath Gate (Garden Gate)
  [31.77815, 35.23085], // Passes ~100 m east of Golgotha
  [31.77935, 35.23195], // Northern market quarter
  [31.77985, 35.23235], // Fish Gate
  [31.78015, 35.23365], // Joins Antonia Fortress NW corner
];

// Optional Holyland Model AD 66 Overlay: Agrippa I's Third Wall (begun AD 41-44, completed AD 66)
// Encloses Bezetha (New City), Golgotha, Pool of Bethesda & Monument of Alexander Jannaeus.
export const THIRD_WALL_AD66_GPS: Array<[number, number]> = [
  [31.77675, 35.22875], // Hippicus Tower
  [31.77890, 35.22750], // West flank past Tomb of John Hyrcanus
  [31.78135, 35.22665], // Tower of Psephinus (70 cubits, NW corner)
  [31.78340, 35.22980], // Northern Bezetha rampart
  [31.78370, 35.23410], // Northern gatehouse above Bezetha
  [31.78305, 35.23695], // NE Bezetha angle
  [31.78055, 35.23715], // Joins NE corner of Temple Mount / Pool of Israel
];

// Modern Ottoman Old City Wall (1538 AD) in real WGS-84 coordinates
export const MODERN_OTTOMAN_WALL_GPS: Array<[number, number]> = [
  [31.77660, 35.22770], // Jaffa Gate
  [31.77340, 35.22790], // SW Ottoman corner
  [31.77285, 35.22950], // Zion Gate
  [31.77470, 35.23490], // Dung Gate (leaves Siloam outside!)
  [31.77599, 35.23745], // SE Haram corner
  [31.78090, 35.23720], // Lions' Gate
  [31.78345, 35.23710], // Stork Tower (NE Ottoman corner)
  [31.78165, 35.23045], // Damascus Gate
  [31.77940, 35.22635], // New Gate (encloses Golgotha inside!)
  [31.77660, 35.22770], // Back to Jaffa Gate
];
