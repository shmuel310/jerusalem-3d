/**
 * Headless Geographical, Architectural & Bilingual Content Verification Suite
 * for Second Temple Jerusalem (AD 30-33).
 * Run with: npm run verify
 */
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
import { getElevationASL } from '../src/core/terrain';
import { LANDMARKS } from '../src/data/landmarks';
import { PASSION_STAGES } from '../src/data/routes';

interface Check {
  name: string;
  pass: boolean;
  detail: string;
}

const checks: Check[] = [];
const assertCheck = (name: string, pass: boolean, detail: string) => {
  checks.push({ name, pass, detail });
};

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
  'Third Wall (AD 41-44) excluded from AD 30-33 scene',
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

// 7. Real Satellite DEM + Archaeological Bedrock Elevation Invariants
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

// 9. Phase 2-4 Bilingual Data Completeness (14 Landmarks + 7 Passion Stages)
const allBilingualValid =
  LANDMARKS.length >= 14 &&
  LANDMARKS.every(
    (l) => l.name.en && l.name['zh-Hant'] && l.summary.en && l.summary['zh-Hant'] && l.scripture.en,
  ) &&
  PASSION_STAGES.length === 7 &&
  PASSION_STAGES.every((s) => s.title.en && s.title['zh-Hant'] && s.detail.en && s.detail['zh-Hant']);
assertCheck(
  'Bilingual dataset complete (14+ landmarks, 7 Last Day stages, EN & zh-Hant)',
  allBilingualValid,
  `landmarks=${LANDMARKS.length}, stages=${PASSION_STAGES.length}`,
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
console.log(`\nAll ${checks.length} geographical, historical & bilingual checks passed.`);
