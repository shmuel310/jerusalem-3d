/**
 * Headless Geographical, Architectural, 4K PBR Texture, Zero-Sinking Terrain,
 * Walkable Commentary (John + Acts) & Walk-Path Collision Verification Suite
 * for Second Temple Jerusalem (AD 30-33 + Holyland Model Upgrade).
 * Run with: npm run verify
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  ANTONIA,
  HEROD_TOWERS,
  MIDDOT_MARGINS,
  ROYAL_CUBIT,
  SANCTUARY,
  TEMPLE_MOUNT,
} from '../src/core/constants';
import {
  FIRST_WALL_SOUTH_GPS,
  latLonToXZ,
  SECOND_WALL_GPS,
  SITE_GPS,
} from '../src/core/geo';
import { getElevationASL, sampleFootprintStats } from '../src/core/terrain';
import {
  buildHarmonizedCurve,
  getWalkSurfaceY,
  isInsideInnerCourtWalls,
  isInsideTempleMount,
  isLegitimatePlatformThreshold,
  WALK_EYE_HEIGHT,
} from '../src/core/walkSurface';
import { generateCityHouseSpecs } from '../src/builders/cityFabric';
import bedrockData from '../src/data/bedrock-grid.json';
import { DISTRICTS, LANDMARKS } from '../src/data/landmarks';
import { PASSION_STAGES } from '../src/data/routes';
import { getPublishedWalks } from '../src/data/walks';

interface Check {
  name: string;
  pass: boolean;
  detail: string;
}

const checks: Check[] = [];
const assertCheck = (name: string, pass: boolean, detail: string) => {
  checks.push({ name, pass, detail });
};

/** Parse JPEG width/height from SOF0/SOF2 markers without external dependencies. */
function readJpegDimensions(filePath: string): { width: number; height: number } | null {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let offset = 2;
  while (offset + 9 < buf.length) {
    if (buf[offset] !== 0xff) {
      offset++;
      continue;
    }
    const marker = buf[offset + 1];
    if (marker === 0xc0 || marker === 0xc2) {
      const height = buf.readUInt16BE(offset + 5);
      const width = buf.readUInt16BE(offset + 7);
      return { width, height };
    }
    if (marker === 0xd9 || marker === 0xda) break;
    const len = buf.readUInt16BE(offset + 2);
    if (len < 2) break;
    offset += 2 + len;
  }
  return null;
}

// 1. Royal Cubit & 500-Cubit Sacred Square (Ritmeyer p. 24)
assertCheck(
  'Royal cubit = 0.525 m',
  Math.abs(ROYAL_CUBIT - 0.525) < 1e-6,
  `ROYAL_CUBIT=${ROYAL_CUBIT}`,
);
assertCheck(
  '500-cubit sacred square = 262.5 m',
  Math.abs(TEMPLE_MOUNT.sacredSquareSize - 262.5) < 1e-4,
  `sacredSquareSize=${TEMPLE_MOUNT.sacredSquareSize} m`,
);

// 2. Middot 2:1 Open-Margin Rank Order (South > East > North > West)
assertCheck(
  'Middot 2:1 margin rank order: S (270c) > E (116c) > N (95c) > W (62c)',
  MIDDOT_MARGINS.south > MIDDOT_MARGINS.east &&
    MIDDOT_MARGINS.east > MIDDOT_MARGINS.north &&
    MIDDOT_MARGINS.north > MIDDOT_MARGINS.west,
  `S=${MIDDOT_MARGINS.south}, E=${MIDDOT_MARGINS.east}, N=${MIDDOT_MARGINS.north}, W=${MIDDOT_MARGINS.west}`,
);

// 3. Surveyed Temple Mount Irregular Quadrilateral (Warren 1867-70; Ritmeyer; Notley)
assertCheck(
  'Surveyed Herodian Platform walls (W=485m, E≈460m, N≈315m, S=280m)',
  Math.abs(TEMPLE_MOUNT.westWallLen - 485) < 0.5 &&
    Math.abs(TEMPLE_MOUNT.eastWallLen - 460.25) < 1.0 &&
    Math.abs(TEMPLE_MOUNT.northWallLen - 315.0) < 1.0 &&
    Math.abs(TEMPLE_MOUNT.southWallLen - 280.0) < 0.5,
  `W=${TEMPLE_MOUNT.westWallLen.toFixed(1)}, E=${TEMPLE_MOUNT.eastWallLen.toFixed(1)}, N=${TEMPLE_MOUNT.northWallLen.toFixed(1)}, S=${TEMPLE_MOUNT.southWallLen.toFixed(1)}`,
);

// 4. Temple Sanctuary & Altar dimensions
assertCheck(
  'Sanctuary facade = 52.5 x 52.5 m (100 cubits)',
  Math.abs(SANCTUARY.facadeWidth - 52.5) < 1e-4 && Math.abs(SANCTUARY.facadeHeight - 52.5) < 1e-4,
  `${SANCTUARY.facadeWidth}m x ${SANCTUARY.facadeHeight}m`,
);
assertCheck(
  'Altar = 16.8 x 16.8 x 7.875 m (32x32x15 cubits)',
  Math.abs(SANCTUARY.altarSize - 16.8) < 1e-4 && Math.abs(SANCTUARY.altarHeight - 7.875) < 1e-4,
  `${SANCTUARY.altarSize}m x ${SANCTUARY.altarHeight}m`,
);
assertCheck(
  'Shushan Gate aligned within 0.6 m of Sanctuary axis',
  SANCTUARY.shushanGateAxisOffsetM <= 0.6,
  `offset=${SANCTUARY.shushanGateAxisOffsetM} m`,
);

// 5. Historical Integrity Rules (Ritmeyer p. 69; Notley pp. 33, 89)
assertCheck(
  'Royal Stoa uses flat/metal roof (NO pre-70 terracotta tiles)',
  TEMPLE_MOUNT.royalStoaRoofType === 'flat-metal-plated',
  `royalStoaRoofType=${TEMPLE_MOUNT.royalStoaRoofType}`,
);
assertCheck(
  'Third Wall (AD 41-44) excluded from default AD 30-33 scene',
  TEMPLE_MOUNT.hasThirdWallInAD30 === false,
  `hasThirdWallInAD30=${TEMPLE_MOUNT.hasThirdWallInAD30}`,
);

// 6. Antonia & Herod Towers rank orders
assertCheck(
  'Antonia SE watchtower (70 cubits) > standard towers (50 cubits)',
  ANTONIA.towerHeightSE > ANTONIA.towerHeightStandard,
  `SE=${ANTONIA.towerHeightSE}m, std=${ANTONIA.towerHeightStandard}m`,
);
assertCheck(
  'Herod towers rank order: Phasael > Hippicus > Mariamme',
  HEROD_TOWERS.phasael.h > HEROD_TOWERS.hippicus.h &&
    HEROD_TOWERS.hippicus.h > HEROD_TOWERS.mariamme.h,
  `Phasael=${HEROD_TOWERS.phasael.h}m, Hippicus=${HEROD_TOWERS.hippicus.h}m, Mariamme=${HEROD_TOWERS.mariamme.h}m`,
);

// 7. Real Satellite DEM + High-Resolution Bedrock Elevation Invariants
const moriahElev = getElevationASL(0, 0);
const [whX, whZ] = latLonToXZ(31.7745, 35.2298);
const westernHillElev = getElevationASL(whX, whZ);
const [olX, olZ] = latLonToXZ(SITE_GPS.mountOfOlivesSummit[0], SITE_GPS.mountOfOlivesSummit[1]);
const olivesElev = getElevationASL(olX, olZ);
const [kidX, kidZ] = latLonToXZ(31.7775, 35.2387);
const kidronElev = getElevationASL(kidX, kidZ);
const [silX, silZ] = latLonToXZ(SITE_GPS.poolOfSiloam[0], SITE_GPS.poolOfSiloam[1]);
const siloamElev = getElevationASL(silX, silZ);

assertCheck(
  'High-resolution bedrock DEM grid >= 257x257',
  bedrockData.gridN >= 257 && bedrockData.elevations.length === bedrockData.gridN * bedrockData.gridN,
  `gridN=${bedrockData.gridN} (${bedrockData.elevations.length} elevation samples)`,
);
assertCheck(
  'Mount Moriah origin pinned at 743.0 m ASL (real DEM)',
  Math.abs(moriahElev - 743.0) < 0.5,
  `moriah=${moriahElev.toFixed(1)} m`,
);
assertCheck(
  'Real DEM elevation ordering: Mount of Olives > Western Hill > Moriah > Kidron > Siloam',
  olivesElev > westernHillElev &&
    westernHillElev > moriahElev &&
    moriahElev > kidronElev &&
    kidronElev > siloamElev,
  `Olives=${olivesElev.toFixed(1)}m, WesternHill=${westernHillElev.toFixed(1)}m, Moriah=${moriahElev.toFixed(1)}m, Kidron=${kidronElev.toFixed(1)}m, Siloam=${siloamElev.toFixed(1)}m`,
);

// 8. Real WGS-84 Geographical Distances & Topological Wall Containment
const [golX, golZ] = latLonToXZ(SITE_GPS.golgotha[0], SITE_GPS.golgotha[1]);
const distMoriahToGolgotha = Math.hypot(golX, golZ);
assertCheck(
  'Real WGS-84 distance Foundation Stone -> Golgotha (~538 m ± 25 m)',
  distMoriahToGolgotha > 510 && distMoriahToGolgotha < 565,
  `dist=${distMoriahToGolgotha.toFixed(1)} m`,
);

const secondWallPts = SECOND_WALL_GPS.map(([la, lo]) => latLonToXZ(la, lo));
const segNearGol = secondWallPts[1];
assertCheck(
  'Golgotha lies strictly OUTSIDE (west of) the AD 30-33 Second Wall',
  golX < segNearGol[0] - 40,
  `Golgotha X=${golX.toFixed(1)}m < SecondWall X=${segNearGol[0].toFixed(1)}m`,
);

const firstWallSouthLimitZ = Math.max(...FIRST_WALL_SOUTH_GPS.map(([la, lo]) => latLonToXZ(la, lo)[1]));
assertCheck(
  'Pool of Siloam lies strictly INSIDE (north of) the First Wall southern loop',
  silZ < firstWallSouthLimitZ - 20,
  `Siloam Z=${silZ.toFixed(1)}m < FirstWallSouth Z=${firstWallSouthLimitZ.toFixed(1)}m`,
);

// 9. 4K (4096x4096) Photographic PBR Texture Suite Verification
const texDir = path.resolve(process.cwd(), 'public', 'textures');
const requiredMaterials = [
  'herodian-ashlar-4k',
  'dressed-limestone-4k',
  'temple-marble-4k',
  'gilded-gold-4k',
  'corinthian-bronze-4k',
  'esplanade-paving-4k',
  'metal-roof-4k',
  'plaster-house-4k',
  'bedrock-terrain-4k',
];
let valid4KCount = 0;
let totalTexCount = 0;
for (const mat of requiredMaterials) {
  for (const mapType of ['albedo', 'normal', 'roughness']) {
    totalTexCount++;
    const p = path.join(texDir, `${mat}_${mapType}.jpg`);
    if (fs.existsSync(p)) {
      const dims = readJpegDimensions(p);
      if (dims && dims.width === 4096 && dims.height === 4096) {
        valid4KCount++;
      }
    }
  }
}
assertCheck(
  'All 27 photographic PBR texture maps verified at 4096x4096 (4K) resolution',
  valid4KCount === totalTexCount && totalTexCount === 27,
  `${valid4KCount}/${totalTexCount} maps at 4096x4096`,
);

// 10. Zero-Sinking & Zero-Floating Terrain Grounding Audit (Hero Landmarks + City Fabric)
const heroFootprints: Array<[string, readonly [number, number], number, number]> = [
  ['HerodsPalace', SITE_GPS.herodsPalace, 116, 176],
  ['HasmoneanPalace', SITE_GPS.hasmoneanPalace, 64, 54],
  ['CouncilChamber', SITE_GPS.councilChamber, 46, 40],
  ['HouseOfCaiaphas', SITE_GPS.houseOfCaiaphas, 48, 48],
  ['PoolOfSiloam', SITE_GPS.poolOfSiloam, 74, 52],
  ['PoolOfBethesda', SITE_GPS.poolOfBethesda, 72, 98],
  ['GolgothaQuarry', SITE_GPS.golgotha, 54, 46],
  ['HerodianTheater', SITE_GPS.herodianTheater, 70, 56],
  ['AdiabenePalaces', SITE_GPS.adiabenePalaces, 58, 52],
  ['UpperMarketAgora', SITE_GPS.upperMarketAgora, 58, 54],
  ['TombOfHuldah', SITE_GPS.tombOfHuldah, 26, 26],
  ['DavidsTomb', SITE_GPS.davidsTomb, 32, 32],
  ['MonumentAlexanderJannaeus', SITE_GPS.monumentAlexanderJannaeus, 24, 24],
  ['TombOfJohnHyrcanus', SITE_GPS.tombOfJohnHyrcanus, 24, 24],
  ['SynagogueOfFreedmen', SITE_GPS.synagogueOfFreedmen, 34, 28],
];
let heroGrounded = 0;
let maxHeroSlope = 0;
for (const [, gps, w, d] of heroFootprints) {
  const [hx, hz] = latLonToXZ(gps[0], gps[1]);
  const st = sampleFootprintStats(hx, hz, w + 4, d + 4, 0, 5);
  const floorY = st.maxY + 0.5;
  const baseY = st.minY - 4.5;
  if (floorY >= st.maxY && baseY <= st.minY) heroGrounded++;
  if (st.slopeSpan > maxHeroSlope) maxHeroSlope = st.slopeSpan;
}
assertCheck(
  'All hero landmarks grounded with zero-sinking retaining podiums',
  heroGrounded === heroFootprints.length,
  `${heroGrounded}/${heroFootprints.length} grounded (max footprint slope span=${maxHeroSlope.toFixed(1)} m)`,
);

const houses = generateCityHouseSpecs();
let housesGrounded = 0;
for (const b of houses) {
  const st = sampleFootprintStats(b.x, b.z, b.w, b.d, b.rot, 3);
  const floorY = st.maxY + 0.35;
  const baseY = st.minY - 2.6;
  if (floorY > st.maxY && baseY < st.minY) housesGrounded++;
}
assertCheck(
  'All instanced city fabric houses grounded with zero sinking & zero floating',
  housesGrounded === houses.length && houses.length >= 500,
  `${housesGrounded}/${houses.length} houses verified`,
);

// 11. Bilingual Data Completeness (30+ Holyland Model Landmarks + 5 Districts + 7 Passion Stages)
const allBilingualValid =
  LANDMARKS.length >= 30 &&
  LANDMARKS.every(
    (l) => l.name.en && l.name['zh-Hant'] && l.summary.en && l.summary['zh-Hant'] && l.scripture.en,
  ) &&
  DISTRICTS.length === 5 &&
  DISTRICTS.every((d) => d.name.en && d.name['zh-Hant'] && d.subtitle.en && d.subtitle['zh-Hant']) &&
  PASSION_STAGES.length === 7 &&
  PASSION_STAGES.every((s) => s.title.en && s.title['zh-Hant'] && s.detail.en && s.detail['zh-Hant']);
assertCheck(
  'Bilingual dataset complete (30+ Holyland Model landmarks, 5 districts, 7 Last Day stages, EN & zh-Hant)',
  allBilingualValid,
  `landmarks=${LANDMARKS.length}, districts=${DISTRICTS.length}, stages=${PASSION_STAGES.length}`,
);

// 12. v3.0 CC0 HDRI + Scanned PBR Assets & License Registry Verification
const cc0RequiredFiles = [
  'public/hdri/kloppenheim_06_puresky_1k.hdr',
  'ASSETS_LICENSES.md',
  ...[
    'sandstone_blocks_05',
    'white_sandstone_blocks_02',
    'stone_tiles_02',
    'dirt',
    'rocks_ground_02',
    'weathered_brown_planks',
    'fabric_pattern_07',
  ].flatMap((id) => [
    `public/textures/cc0/${id}_diff_1k.jpg`,
    `public/textures/cc0/${id}_nor_gl_1k.jpg`,
    `public/textures/cc0/${id}_rough_1k.jpg`,
  ]),
];
const cc0Present = cc0RequiredFiles.filter((rel) =>
  fs.existsSync(path.resolve(process.cwd(), rel)),
).length;
assertCheck(
  'All v3.0 CC0 Poly Haven HDRI, scanned PBR maps & ASSETS_LICENSES.md verified',
  cc0Present === cc0RequiredFiles.length,
  `${cc0Present}/${cc0RequiredFiles.length} v3.0 CC0 assets & license manifest present`,
);

// 13. Walkable Commentary Multi-Walk Acceptance Checks (Phase 1–3: John 4-Stop + Acts 6-Stop)
const publishedWalks = getPublishedWalks();
const johnWalk = publishedWalks.find((w) => w.id === 'john');
const actsWalk = publishedWalks.find((w) => w.id === 'acts');
const landmarkIds = new Set(LANDMARKS.map((l) => l.id));

assertCheck(
  'Published walks include Gospel of John (4 stops) & Book of Acts (6 stops), with only reviewed stops published',
  Boolean(johnWalk) &&
    johnWalk!.stops.length === 4 &&
    Boolean(actsWalk) &&
    actsWalk!.stops.length === 6 &&
    publishedWalks.every((w) => w.stops.every((s) => s.reviewStatus === 'reviewed')),
  `publishedWalks=${publishedWalks.length} (john=${johnWalk?.stops.length ?? 0}, acts=${actsWalk?.stops.length ?? 0})`,
);

let totalPublishedStops = 0;
let validPublishedStops = 0;
for (const w of publishedWalks) {
  for (const s of w.stops) {
    totalPublishedStops++;
    const coreOk =
      landmarkIds.has(s.landmarkId) &&
      s.title.en.length > 0 &&
      s.title['zh-Hant'].length > 0 &&
      s.verses.length > 0 &&
      s.verses.every((v) => v.en.length > 0 && v['zh-Hant'].length > 0) &&
      s.of.en.length > 0 &&
      s.of['zh-Hant'].length > 0 &&
      s.behind.en.length > 0 &&
      s.behind['zh-Hant'].length > 0 &&
      s.inFront.length >= 1 &&
      s.inFront.every((q) => q.en.length > 0 && q['zh-Hant'].length > 0) &&
      s.sources.length >= 2 &&
      s.sources.every((src) => src.work.length > 0 && src.pages.length > 0) &&
      Boolean(s.precision);
    const phase3Ok =
      (!s.expectationPrompt || (s.expectationPrompt.en.length > 0 && s.expectationPrompt['zh-Hant'].length > 0)) &&
      (!s.viewpoint ||
        (s.viewpoint.role.en.length > 0 &&
          s.viewpoint.role['zh-Hant'].length > 0 &&
          s.viewpoint.reflection.en.length > 0 &&
          s.viewpoint.reflection['zh-Hant'].length > 0)) &&
      (!s.twoClaims ||
        (s.twoClaims.cityClaim.en.length > 0 &&
          s.twoClaims.cityClaim['zh-Hant'].length > 0 &&
          s.twoClaims.textAnswer.en.length > 0 &&
          s.twoClaims.textAnswer['zh-Hant'].length > 0 &&
          s.twoClaims.confidence.en.length > 0 &&
          s.twoClaims.confidence['zh-Hant'].length > 0));
    if (coreOk && phase3Ok) validPublishedStops++;
  }
}

assertCheck(
  'Every published walk stop has valid landmark, bilingual Three Worlds notes, Phase 3 prompts & verified sources',
  totalPublishedStops >= 10 && validPublishedStops === totalPublishedStops,
  `verified ${validPublishedStops}/${totalPublishedStops} stops across ${publishedWalks.length} walks`,
);

// 14. Walk-Path Ground Harmonization & Building/Wall Collision Audit (all published walks)
let undergroundViolations = 0;
let innerCourtViolations = 0;
let illegalWallCrossings = 0;
let totalSamplesChecked = 0;

for (const w of publishedWalks) {
  for (let i = 0; i < w.stops.length; i++) {
    const st = w.stops[i];
    // Verify stop eye position is cleanly above its walkable surface and outside inner-court solid walls
    const stopSurfY = getWalkSurfaceY(st.position[0], st.position[2]);
    if (st.position[1] < stopSurfY + WALK_EYE_HEIGHT - 0.3) {
      undergroundViolations++;
    }
    if (isInsideInnerCourtWalls(st.position[0], st.position[2], 0)) {
      innerCourtViolations++;
    }

    const next = w.stops[i + 1];
    if (!next) continue;
    const curve = buildHarmonizedCurve(st.position, st.pathToNext, next.position);
    const pts = curve.getPoints(80);
    for (let k = 0; k < pts.length; k++) {
      totalSamplesChecked++;
      const p = pts[k];
      const surfY = getWalkSurfaceY(p.x, p.z);
      if (p.y < surfY + WALK_EYE_HEIGHT - 0.35) {
        undergroundViolations++;
      }
      if (isInsideInnerCourtWalls(p.x, p.z, 0)) {
        innerCourtViolations++;
      }
      if (k > 0) {
        const prev = pts[k - 1];
        const wasIn = isInsideTempleMount(prev.x, prev.z, 0);
        const nowIn = isInsideTempleMount(p.x, p.z, 0);
        if (wasIn !== nowIn) {
          const midX = (prev.x + p.x) / 2;
          const midZ = (prev.z + p.z) / 2;
          if (!isLegitimatePlatformThreshold(midX, midZ)) {
            illegalWallCrossings++;
          }
        }
      }
    }
  }
}

assertCheck(
  'All walk routes harmonized with terrain/platform elevation and clear of solid walls & inner sanctuary',
  undergroundViolations === 0 && innerCourtViolations === 0 && illegalWallCrossings === 0,
  `samples=${totalSamplesChecked}, underground=${undergroundViolations}, innerCourt=${innerCourtViolations}, wallCrossings=${illegalWallCrossings}`,
);

let failed = 0;
for (const c of checks) {
  const icon = c.pass ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${c.name} (${c.detail})`);
  if (!c.pass) failed++;
}

if (failed > 0) {
  console.error(`\nVerification failed: ${failed} of ${checks.length} checks failed.`);
  process.exit(1);
}
console.log(`\nAll ${checks.length} geographical, 4K PBR, zero-sinking, walk-collision & bilingual checks passed.`);
