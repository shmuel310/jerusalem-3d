import { latLonToXZ, SITE_GPS } from '../core/geo';
import { BilingualText } from './landmarks';
import { CameraTarget } from '../store/useAppStore';

export interface PassionStage {
  stage: number;
  landmarkId: string;
  hour: number;
  timeLabel: BilingualText;
  title: BilingualText;
  detail: BilingualText;
  scripture: BilingualText;
  waypoints: Array<[number, number]>;
  camera: CameraTarget;
}

const pt = (gps: readonly [number, number]): [number, number] => latLonToXZ(gps[0], gps[1]);

const pGethsemane = pt(SITE_GPS.gethsemane);
const pCaiaphas = pt(SITE_GPS.houseOfCaiaphas);
const pCouncil = pt(SITE_GPS.councilChamber);
const pHerod = pt(SITE_GPS.herodsPalace);
const pHasmonean = pt(SITE_GPS.hasmoneanPalace);
const pGennath = pt(SITE_GPS.gennathGate);
const pGolgotha = pt(SITE_GPS.golgotha);
const pAntonia = pt(SITE_GPS.antoniaFortress);

/**
 * R. Steven Notley's 7-Stage Archaeological Reconstruction of Jesus' Last Day
 * (Jerusalem: City of the Great King, Carta 2015, pp. 39-45, Map p. 43),
 * projected from verified WGS-84 coordinates.
 */
export const PASSION_STAGES: PassionStage[] = [
  {
    stage: 1,
    landmarkId: 'gethsemane',
    hour: 22.5,
    timeLabel: { en: 'Late Night (~10:30 PM)', 'zh-Hant': '深夜（約 22:30）' },
    title: { en: '1. Arrest at Gethsemane', 'zh-Hant': '1. 客西馬尼園被捕' },
    detail: {
      en: 'Across the Kidron Valley on the western slope of the Mount of Olives, Jesus is betrayed by Judas and arrested by the temple guard.',
      'zh-Hant': '耶穌於橄欖山西麓客西馬尼園禱告後，被猶大出賣並遭聖殿守衛逮捕。',
    },
    scripture: { en: 'Mark 14:32–52; John 18:1–12', 'zh-Hant': '可 14:32–52；約 18:1–12' },
    waypoints: [pGethsemane],
    camera: {
      position: [pGethsemane[0] + 190, 120, pGethsemane[1] + 165],
      target: [pGethsemane[0], 0, pGethsemane[1]],
    },
  },
  {
    stage: 2,
    landmarkId: 'house-of-caiaphas',
    hour: 0.5,
    timeLabel: { en: 'Midnight (~12:30 AM)', 'zh-Hant': '午夜（約 00:30）' },
    title: { en: '2. Brought to Caiaphas', 'zh-Hant': '2. 押往大祭司該亞法府' },
    detail: {
      en: 'Led west across the Kidron Valley and up into the Upper City Priestly Quarter for an initial nocturnal interrogation.',
      'zh-Hant': '由客西馬尼園向西越過汲淪溪谷，登至上城祭司區接受大祭司的夜間初審。',
    },
    scripture: { en: 'John 18:13–24; Matt 26:57–68', 'zh-Hant': '約 18:13–24；太 26:57–68' },
    waypoints: [
      pGethsemane,
      latLonToXZ(31.7763, 35.2383),
      latLonToXZ(31.7745, 35.2355),
      pCaiaphas,
    ],
    camera: {
      position: [pCaiaphas[0] - 140, 145, pCaiaphas[1] + 210],
      target: [pCaiaphas[0], 25, pCaiaphas[1]],
    },
  },
  {
    stage: 3,
    landmarkId: 'house-of-caiaphas',
    hour: 4.5,
    timeLabel: { en: 'Pre-Dawn (~4:30 AM)', 'zh-Hant': '黎明前（約 04:30）' },
    title: { en: "3. Overnight Holding & Peter's Denial", 'zh-Hant': '3. 拘留過夜與彼得不認主' },
    detail: {
      en: 'Jesus is kept overnight at the high priest’s residence while Peter warms himself by the courtyard fire and denies him three times before the rooster crows.',
      'zh-Hant': '耶穌整夜被拘押於大祭司府中；彼得在中庭炭火旁三次否認認識耶穌，隨即雞叫。',
    },
    scripture: { en: 'Luke 22:54–62; Mark 14:66–72', 'zh-Hant': '路 22:54–62；可 14:66–72' },
    waypoints: [pCaiaphas],
    camera: {
      position: [pCaiaphas[0] + 150, 110, pCaiaphas[1] + 150],
      target: [pCaiaphas[0], 25, pCaiaphas[1]],
    },
  },
  {
    stage: 4,
    landmarkId: 'council-chamber',
    hour: 6.2,
    timeLabel: { en: 'Daybreak (~6:15 AM)', 'zh-Hant': '天亮時（約 06:15）' },
    title: { en: '4. Dawn Assembly at the Council Chamber', 'zh-Hant': '4. 清晨公會正式審訊' },
    detail: {
      en: 'At sunrise, the Sanhedrin convenes formally near the Temple Mount (Chamber of Hewn Stone / Council Chamber) to formulate charges for Rome.',
      'zh-Hant': '日出時分，公會於聖殿山旁正式集會審問，決定將耶穌交給羅馬總督彼拉多。',
    },
    scripture: { en: 'Luke 22:66–71', 'zh-Hant': '路 22:66–71' },
    waypoints: [pCaiaphas, latLonToXZ(31.7760, 35.2328), pCouncil],
    camera: {
      position: [pCouncil[0] - 135, 130, pCouncil[1] + 165],
      target: [pCouncil[0], 18, pCouncil[1]],
    },
  },
  {
    stage: 5,
    landmarkId: 'herods-palace',
    hour: 7.5,
    timeLabel: { en: 'Early Morning (~7:30 AM)', 'zh-Hant': '清早（約 07:30）' },
    title: { en: "5. Trial before Pilate at Herod's Palace", 'zh-Hant': '5. 希律王宮（總督府）受彼拉多審訊' },
    detail: {
      en: 'Jesus is led west along the First Wall to Herod’s Royal Palace (the Praetorium), where Pilate questions him on the stone pavement (Lithostratos / Gabbatha).',
      'zh-Hant': '耶穌沿第一道城牆西行至希律王宮（羅馬總督府），彼拉多在鋪華石處（厄巴大）審問耶穌。',
    },
    scripture: { en: 'Mark 15:1–16; John 18:28–19:13', 'zh-Hant': '可 15:1–16；約 18:28–19:13' },
    waypoints: [pCouncil, latLonToXZ(31.7768, 35.2312), pHerod],
    camera: {
      position: [pHerod[0] - 210, 175, pHerod[1] + 175],
      target: [pHerod[0], 35, pHerod[1]],
    },
  },
  {
    stage: 6,
    landmarkId: 'hasmonean-palace',
    hour: 8.5,
    timeLabel: { en: 'Morning (~8:30 AM)', 'zh-Hant': '上午（約 08:30）' },
    title: { en: '6. Sent to Herod Antipas & Returned', 'zh-Hant': '6. 押往哈斯蒙尼王宮見希律再押返' },
    detail: {
      en: 'Learning Jesus is Galilean, Pilate sends him east to Herod Antipas at the Hasmonean Palace; Antipas mocks him and sends him back to Pilate for sentencing.',
      'zh-Hant': '彼拉多得知耶穌屬加利利管轄，遂送往東側的哈斯蒙尼王宮見希律安提帕；希律戲弄後又將他押回希律王宮。',
    },
    scripture: { en: 'Luke 23:7–12', 'zh-Hant': '路 23:7–12' },
    waypoints: [pHerod, pHasmonean, pHerod],
    camera: {
      position: [(pHerod[0] + pHasmonean[0]) / 2, 180, pHerod[1] + 240],
      target: [(pHerod[0] + pHasmonean[0]) / 2, 28, (pHerod[1] + pHasmonean[1]) / 2],
    },
  },
  {
    stage: 7,
    landmarkId: 'golgotha',
    hour: 11.5,
    timeLabel: { en: 'Late Morning / Noon (~11:30 AM)', 'zh-Hant': '近午（約 11:30）' },
    title: { en: '7. Gennath Gate to Golgotha', 'zh-Hant': '7. 出花園門赴各各他受釘' },
    detail: {
      en: 'Condemned by Pilate, Jesus is led north through the Gennath (Garden) Gate in the First Wall to the limestone quarry and garden outside the Second Wall to be crucified.',
      'zh-Hant': '定罪後，耶穌由第一道城牆的花園門（Gennath Gate）被押往北面第二道城牆外的各各他採石場釘十字架。',
    },
    scripture: { en: 'John 19:16–42; Mark 15:20–39', 'zh-Hant': '約 19:16–42；可 15:20–39' },
    waypoints: [pHerod, pGennath, pGolgotha],
    camera: {
      position: [pGolgotha[0] - 185, 135, pGolgotha[1] - 150],
      target: [pGolgotha[0], 24, pGolgotha[1]],
    },
  },
];

/**
 * Optional Medieval Tradition comparison path (Antonia Fortress -> Via Dolorosa -> Golgotha).
 */
export const VIA_DOLOROSA_TRADITIONAL: Array<[number, number]> = [
  pAntonia,
  latLonToXZ(31.7801, 35.2325),
  latLonToXZ(31.7793, 35.2310),
  pGolgotha,
];
