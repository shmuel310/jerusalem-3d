import { DISTRICT_GPS, latLonToXZ, SITE_GPS } from '../core/geo';
import { EraFilter } from '../store/useAppStore';

export type PrecisionLevel = 'named' | 'architectural' | 'court-level' | 'disputed';
export type LandmarkCategory = 'temple' | 'palace' | 'gate' | 'water' | 'civic' | 'monument';
export type DistrictId =
  | 'temple-mount'
  | 'upper-city'
  | 'lower-city'
  | 'city-of-david'
  | 'ophel'
  | 'bezetha'
  | 'kidron';

export interface BilingualText {
  en: string;
  'zh-Hant': string;
}

export interface DistrictData {
  id: Exclude<DistrictId, 'temple-mount' | 'kidron'>;
  gps: readonly [number, number];
  position: [number, number];
  yOffset: number;
  name: BilingualText;
  subtitle: BilingualText;
}

export const DISTRICT_LABELS: Record<DistrictId, BilingualText> = {
  'temple-mount': { en: 'Temple Mount', 'zh-Hant': '聖殿山' },
  'upper-city': { en: 'Upper City', 'zh-Hant': '上城' },
  'lower-city': { en: 'Lower City', 'zh-Hant': '下城' },
  'city-of-david': { en: 'City of David', 'zh-Hant': '大衛城' },
  ophel: { en: 'Ophel', 'zh-Hant': '俄斐勒' },
  bezetha: { en: 'Bezetha (New City)', 'zh-Hant': '伯賽大新城' },
  kidron: { en: 'Kidron & Olives', 'zh-Hant': '汲淪溪與橄欖山' },
};

/** 5 Major Districts of the Israel Museum Holyland Model of Jerusalem */
export const DISTRICTS: DistrictData[] = [
  {
    id: 'upper-city',
    gps: DISTRICT_GPS.upperCity,
    position: latLonToXZ(DISTRICT_GPS.upperCity[0], DISTRICT_GPS.upperCity[1]),
    yOffset: 68,
    name: { en: 'UPPER CITY', 'zh-Hant': '上城（西山貴族區）' },
    subtitle: { en: 'Priestly mansions, palaces & Agora', 'zh-Hant': '祭司豪宅、王宮與上城廣場' },
  },
  {
    id: 'lower-city',
    gps: DISTRICT_GPS.lowerCity,
    position: latLonToXZ(DISTRICT_GPS.lowerCity[0], DISTRICT_GPS.lowerCity[1]),
    yOffset: 54,
    name: { en: 'LOWER CITY', 'zh-Hant': '下城（中央谷市集區）' },
    subtitle: { en: 'Tyropoeon Valley & artisan quarters', 'zh-Hant': '中央谷地與平民工匠街區' },
  },
  {
    id: 'city-of-david',
    gps: DISTRICT_GPS.cityOfDavid,
    position: latLonToXZ(DISTRICT_GPS.cityOfDavid[0], DISTRICT_GPS.cityOfDavid[1]),
    yOffset: 52,
    name: { en: 'CITY OF DAVID', 'zh-Hant': '大衛城（東南山脊）' },
    subtitle: { en: 'Southeastern hill & Siloam ascent', 'zh-Hant': '古耶布斯山脊與西羅亞朝聖大道' },
  },
  {
    id: 'ophel',
    gps: DISTRICT_GPS.ophel,
    position: latLonToXZ(DISTRICT_GPS.ophel[0], DISTRICT_GPS.ophel[1]),
    yOffset: 52,
    name: { en: 'OPHEL', 'zh-Hant': '俄斐勒（聖殿南麓）' },
    subtitle: { en: 'Southern approaches, mikva’ot & Adiabene palaces', 'zh-Hant': '南側潔淨池、公眾建築與亞底亞賓宮殿' },
  },
  {
    id: 'bezetha',
    gps: DISTRICT_GPS.bezetha,
    position: latLonToXZ(DISTRICT_GPS.bezetha[0], DISTRICT_GPS.bezetha[1]),
    yOffset: 62,
    name: { en: 'BEZETHA (NEW CITY)', 'zh-Hant': '伯賽大（北郊新城）' },
    subtitle: { en: 'Northern suburb enclosed by AD 66 Third Wall', 'zh-Hant': '主後 66 年第三道城牆納入之北郊' },
  },
];

export interface LandmarkData {
  id: string;
  position: [number, number]; // Projected from verified WGS-84 GPS [x, z] in world meters
  gps: readonly [number, number];
  yOffset?: number;
  eras: Exclude<EraFilter, 'all'>[];
  category: LandmarkCategory;
  district: DistrictId;
  precision: PrecisionLevel;
  requiresHolyland66?: boolean;
  plateImage?: string;
  name: BilingualText;
  scripture: BilingualText;
  dimensions: BilingualText;
  summary: BilingualText;
  scholarlyNote: BilingualText;
}

export const LANDMARKS: LandmarkData[] = [
  {
    id: 'herods-temple',
    gps: SITE_GPS.foundationStone,
    position: latLonToXZ(SITE_GPS.foundationStone[0], SITE_GPS.foundationStone[1]),
    yOffset: 58,
    eras: ['holyland', 'early', 'ministry', 'passion'],
    category: 'temple',
    district: 'temple-mount',
    precision: 'named',
    plateImage: './plates/temple-mount-plate.jpg',
    name: { en: "Herod's Temple Sanctuary", 'zh-Hant': '希律聖殿主殿（聖所與至聖所）' },
    scripture: {
      en: 'Luke 1:9–20; John 2:19–21; John 15:1; Matt 27:51',
      'zh-Hant': '路 1:9–20；約 2:19–21；約 15:1；太 27:51',
    },
    dimensions: {
      en: '100 × 100 royal cubits (52.5 × 52.5 m) facade; 49 × 24.5 ft gilded entrance doors; 38 three-story side chambers over es-Sakhra (743 m ASL)',
      'zh-Hant': '正面寬高各 100 皇家肘（52.5 × 52.5 米）；大門高 49 呎寬 24.5 呎；外圍三層 38 間旁屋，建於磐石之上（海拔 743 米）',
    },
    summary: {
      en: 'Built on Mount Moriah with a gilded white-marble front, monumental Josephan doors, Babylonian outer veil, Golden Vine with grape clusters, and three-story side chambers (Tza’lot).',
      'zh-Hant': '矗立於摩利亞山頂，潔白大理石配鎏金正面、巨型雙開金門、巴比倫織錦外幔、金葡萄樹與葡萄串，兩側設三層共三十八間旁屋。',
    },
    scholarlyNote: {
      en: 'Press X to toggle the Sanctuary Cutaway along its E–W axis. Avi-Yonah’s Holyland Model follows Josephus’s monumental 49 × 24.5 ft doorway proportions (paralleled by Rome’s Pantheon).',
      'zh-Hant': '按 X 鍵開啟主殿縱向剖面。以色列博物館聖地模型依約瑟夫記載塑造 49 × 24.5 呎巨型聖殿大門（尺度與羅馬萬神殿相當）。',
    },
  },
  {
    id: 'court-of-women',
    gps: [31.77805, 35.23605],
    position: latLonToXZ(31.77805, 35.23605),
    yOffset: 24,
    eras: ['holyland', 'early', 'ministry', 'passion'],
    category: 'temple',
    district: 'temple-mount',
    precision: 'court-level',
    plateImage: './plates/temple-mount-plate.jpg',
    name: { en: 'Court of the Women & Nicanor Gate', 'zh-Hant': '婦女院與尼加諾爾門（銀庫）' },
    scripture: {
      en: 'Luke 2:22–38; John 8:12, 20; Luke 21:1–4',
      'zh-Hant': '路 2:22–38；約 8:12, 20；路 21:1–4',
    },
    dimensions: {
      en: '135 × 135 cubits (~70.9 m); elevated women’s gallery, 13 trumpet-shaped bronze Treasury chests (Shofarot), 15 semicircular steps to Nicanor Gate',
      'zh-Hant': '135 × 135 肘（約 70.9 米）；內設高架婦女觀禮廊與十三個號角形銅奉獻箱（銀庫），十五級半圓台階通往尼加諾爾門',
    },
    summary: {
      en: 'Housed the 13 trumpet-shaped Treasury chests where Jesus praised the poor widow, proclaimed "I am the Light of the World" at Tabernacles, and was presented as an infant.',
      'zh-Hant': '院內設十三個號角形奉獻箱（銀庫）。耶穌嬰孩時期在此被獻與主，住棚節時在此宣告「我是世界的光」，並於此稱讚獻上兩個小錢的窮寡婦。',
    },
    scholarlyNote: {
      en: 'Mary’s purification (Luke 2:22–24) took place at the southern side gate of the Nicanor Gate; 12-year-old Jesus sat among teachers on the hel terrace (Ritmeyer Appendix 1, #5–7).',
      'zh-Hant': '馬利亞行潔淨禮（路 2:22–24）位於尼加諾爾門南側旁門；十二歲耶穌與教師對談則在外圍露台（hel）（Ritmeyer 附錄一 #5–7）。',
    },
  },
  {
    id: 'royal-stoa',
    gps: SITE_GPS.doubleGate,
    position: latLonToXZ(SITE_GPS.doubleGate[0], SITE_GPS.doubleGate[1]),
    yOffset: 30,
    eras: ['holyland', 'ministry', 'passion'],
    category: 'temple',
    district: 'temple-mount',
    precision: 'architectural',
    plateImage: './plates/temple-mount-plate.jpg',
    name: { en: 'Royal Stoa (Southern Basilica)', 'zh-Hant': '皇家柱廊（南側大廳）' },
    scripture: {
      en: 'Matt 21:12–14; Mark 11:15–17; John 2:14–16',
      'zh-Hant': '太 21:12–14；可 11:15–17；約 2:14–16',
    },
    dimensions: {
      en: '280 m (912 ft) Southern Wall; 162 Corinthian columns in 4 rows; flat/metal-plated roof (Ritmeyer p. 69; Notley p. 89)',
      'zh-Hant': '南牆長 280 米（912 呎）；四排共 162 根哥林多石柱；平頂或金屬板屋頂（Ritmeyer p. 69；Notley p. 89）',
    },
    summary: {
      en: 'Herod’s grand civic basilica overlooking the 30-step Southern Stairway and ritual baths (mikva’ot), used for temple commerce, money-changing, and public gatherings.',
      'zh-Hant': '希律在聖殿山南端興建的宏偉巴西利卡柱廊，俯瞰三十級南側大台階與潔淨池，為兌換聖殿稅銀與公共集會中心。',
    },
    scholarlyNote: {
      en: 'Following Ritmeyer, Notley (p. 89), and Murphy-O’Connor’s critique of the physical Holyland Model, this reconstruction omits red terracotta roof tiles (introduced only after AD 70 by Legio X Fretensis).',
      'zh-Hant': '依 Ritmeyer、Notley（p. 89）及 Murphy-O’Connor 對實體聖地模型的修訂考證，本重建不採用紅陶瓦屋頂——紅陶瓦乃主後 70 年後由羅馬第十軍團引入。',
    },
  },
  {
    id: 'solomons-porch',
    gps: [31.77875, 35.23725],
    position: latLonToXZ(31.77875, 35.23725),
    yOffset: 24,
    eras: ['holyland', 'ministry', 'passion'],
    category: 'temple',
    district: 'temple-mount',
    precision: 'named',
    plateImage: './plates/gethsemane-kidron-plate.jpg',
    name: { en: "Solomon's Porch (Eastern Portico)", 'zh-Hant': '所羅門廊（東側柱廊）' },
    scripture: {
      en: 'John 10:22–23; Acts 3:11; 5:12',
      'zh-Hant': '約 10:22–23；徒 3:11；5:12',
    },
    dimensions: {
      en: 'Double portico, 15 m wide, 25-cubit (13.1 m) monolithic marble columns along the 460 m (1,536 ft) East Wall',
      'zh-Hant': '雙排大理石柱廊，寬 15 米，柱高 25 肘（13.1 米），沿 460 米（1,536 呎）東牆興建',
    },
    summary: {
      en: 'The eastern double colonnade sheltering worshippers from winter winds—where Jesus walked during the Feast of Dedication (Hanukkah).',
      'zh-Hant': '位於聖殿山東緣的雙排柱廊，修殿節（光明節）冬天時耶穌曾在此行走教導，亦是初期教會門徒聚集之處。',
    },
    scholarlyNote: {
      en: 'Retains the pre-Herodian eastern retaining wall line overlooking the Kidron Valley and Shushan Gate causeway.',
      'zh-Hant': '沿襲前希律時期東牆軸線，俯瞰汲淪溪谷與書珊門高架通道。',
    },
  },
  {
    id: 'shushan-gate',
    gps: SITE_GPS.shushanGate,
    position: latLonToXZ(SITE_GPS.shushanGate[0], SITE_GPS.shushanGate[1]),
    yOffset: 22,
    eras: ['holyland', 'passion'],
    category: 'gate',
    district: 'temple-mount',
    precision: 'architectural',
    name: { en: 'Shushan Gate (Eastern Gate)', 'zh-Hant': '書珊門（聖殿東門）' },
    scripture: { en: 'Mishnah Middot 1:3; Ezek 44:1–2', 'zh-Hant': '《米示拿·尺寸篇》1:3；結 44:1–2' },
    dimensions: {
      en: 'Only eastern entrance to the Temple Mount; aligned within 0.6 m of the Sanctuary E–W axis with a double-arched causeway across the Kidron',
      'zh-Hant': '聖殿山唯一東側出入口，與主殿東西軸線偏差小於 0.6 米，外接跨汲淪溪高架拱道',
    },
    summary: {
      en: 'Named after Susa (Shushan) whose relief was sculpted above the portal. Used for the Red Heifer procession to the Mount of Olives and the Yom Kippur scapegoat.',
      'zh-Hant': '因門楣刻有波斯書珊城浮雕而得名，為紅母牛祭禮前往橄欖山與贖罪日阿撒瀉勒羊出城之專用通道。',
    },
    scholarlyNote: {
      en: 'The Holyland Model depicts the Shushan Gate on the lower Herodian wall directly beneath the later Golden Gate.',
      'zh-Hant': '聖地模型將書珊門建於希律東牆下層，位於後世金門正下方。',
    },
  },
  {
    id: 'wilsons-arch',
    gps: SITE_GPS.wilsonsArch,
    position: latLonToXZ(SITE_GPS.wilsonsArch[0], SITE_GPS.wilsonsArch[1]),
    yOffset: 22,
    eras: ['holyland', 'passion'],
    category: 'gate',
    district: 'temple-mount',
    precision: 'architectural',
    name: { en: "Great Bridge of Wilson's Arch", 'zh-Hant': '威爾遜拱門大橋（中央谷高架橋）' },
    scripture: { en: 'Josephus, War 6.325, 377', 'zh-Hant': '約瑟夫《猶太戰記》6.325, 377' },
    dimensions: {
      en: '4-arch semicircular stone viaduct spanning the Tyropoeon Valley from the Upper City to the Western Wall, carrying both foot traffic and the Lower Aqueduct',
      'zh-Hant': '四連半圓石拱高架橋，橫跨中央谷連接上城與西牆，橋面通行人並承載下水道引水渠',
    },
    summary: {
      en: 'The primary level bridge connecting Herod’s and the Hasmonean palaces in the Upper City directly onto the Temple esplanade.',
      'zh-Hant': '連接上城貴族區、哈斯蒙尼王宮與聖殿山平臺的主要高架橋樑，同時將伯利恆南面水源導入聖殿。',
    },
    scholarlyNote: {
      en: 'One of the four Western Wall gates (with Warren’s Gate, Barclay’s Gate, and Robinson’s Arch) documented by Ritmeyer and featured prominently in the Holyland Model.',
      'zh-Hant': '與沃倫門、巴克萊門、羅賓遜拱門並列為西牆四大入口（Ritmeyer 與聖地模型重點結構）。',
    },
  },
  {
    id: 'robinsons-arch',
    gps: SITE_GPS.robinsonsArch,
    position: latLonToXZ(SITE_GPS.robinsonsArch[0], SITE_GPS.robinsonsArch[1]),
    yOffset: 22,
    eras: ['holyland', 'ministry'],
    category: 'gate',
    district: 'temple-mount',
    precision: 'architectural',
    name: { en: "Southwestern Staircase (Robinson's Arch)", 'zh-Hant': '西南階梯拱門（羅賓遜拱門）' },
    scripture: { en: 'Josephus, Ant. 15.410', 'zh-Hant': '約瑟夫《猶太古史》15.410' },
    dimensions: {
      en: '15.2 m wide vaulted span turning 90° south down 6 graduated semicircular arches to the paved Tyropoeon Pilgrim Street',
      'zh-Hant': '寬 15.2 米巨型拱券，折向南方沿六座漸降石拱階梯下達中央谷朝聖大道',
    },
    summary: {
      en: 'Monumental L-shaped stone staircase descending from the Royal Stoa directly into the bustling Tyropoeon Valley commercial street and shops.',
      'zh-Hant': '自皇家柱廊西端直下的 L 形宏偉石階，銜接中央谷兩側商舖林立的朝聖石板大道。',
    },
    scholarlyNote: {
      en: 'Excavations by Benjamin Mazar confirmed that Robinson’s Arch supported a stepped pier staircase rather than a full valley bridge (later updated in the Holyland Model).',
      'zh-Hant': '馬扎爾（Mazar）考古證實羅賓遜拱門支撐的是折返式大階梯而非跨谷長橋，以色列博物館聖地模型亦據此修訂。',
    },
  },
  {
    id: 'western-wall-gates',
    gps: SITE_GPS.warrensGate,
    position: latLonToXZ(SITE_GPS.warrensGate[0], SITE_GPS.warrensGate[1]),
    yOffset: 20,
    eras: ['holyland'],
    category: 'gate',
    district: 'temple-mount',
    precision: 'architectural',
    name: { en: "Warren's Gate & Barclay's Gate", 'zh-Hant': '沃倫門與巴克萊門（西牆通道）' },
    scripture: { en: 'Josephus, Ant. 15.410', 'zh-Hant': '約瑟夫《猶太古史》15.410' },
    dimensions: {
      en: 'Two subterranean street-level entrances on the 1,590 ft Western Retaining Wall flanking Wilson’s Arch',
      'zh-Hant': '位於 1,590 呎西牆上的兩座街道層地下通道門，分列威爾遜拱門南北兩側',
    },
    summary: {
      en: 'Along with Wilson’s Arch and Robinson’s Arch, Warren’s Gate (north) and Barclay’s Gate (south) completed Josephus’s four Western Wall approaches.',
      'zh-Hant': '與威爾遜拱門、羅賓遜拱門共同構成約瑟夫記載的西牆四門，讓下城與中央谷朝聖者可經地下階梯登上聖殿廣場。',
    },
    scholarlyNote: {
      en: 'Ritmeyer’s architectural survey identifies Barclay’s Gate by its massive surviving lintel at the southern end of the modern Western Wall Plaza.',
      'zh-Hant': 'Ritmeyer 測繪考證指出巴克萊門的巨型門楣至今仍可見於現代西牆廣場南端。',
    },
  },
  {
    id: 'southern-gates',
    gps: SITE_GPS.tripleGate,
    position: latLonToXZ(SITE_GPS.tripleGate[0], SITE_GPS.tripleGate[1]),
    yOffset: 22,
    eras: ['holyland', 'ministry'],
    category: 'gate',
    district: 'ophel',
    precision: 'named',
    name: { en: 'Southern Huldah Gates & Ophel Baths', 'zh-Hant': '南側戶勒大雙門、三門與潔淨池' },
    scripture: { en: 'Mishnah Middot 1:3; Acts 2:41', 'zh-Hant': '《米示拿·尺寸篇》1:3；徒 2:41' },
    dimensions: {
      en: 'Double Gate (west) & Triple Gate (east) with 30-step monumental stairways, ritual mikva’ot complex & Ophel public building between them',
      'zh-Hant': '西側雙門與東側三門，附三十級大台階，兩座台階之間建有大型浸禮潔淨池群與俄斐勒公眾建築',
    },
    summary: {
      en: 'The primary pilgrim entrances to the Temple Mount from the Ophel and City of David; worshippers immersed in dozens of mikva’ot before ascending through vaulted ramps.',
      'zh-Hant': '朝聖者自大衛城與俄斐勒登上聖殿山的主入口；信徒先於台階前數十座潔淨池行浸禮，再經拱頂坡道步入外邦人院。',
    },
    scholarlyNote: {
      en: 'Ritmeyer highlights the ritual bathing complex and public building excavated between the Double and Triple Gate stairways.',
      'zh-Hant': 'Ritmeyer 特別指出考古於雙門與三門台階之間發掘出完整的潔淨池群與公眾集會廳。',
    },
  },
  {
    id: 'antonia-fortress',
    gps: SITE_GPS.antoniaFortress,
    position: latLonToXZ(SITE_GPS.antoniaFortress[0], SITE_GPS.antoniaFortress[1]),
    yOffset: 52,
    eras: ['holyland', 'passion', 'lastday'],
    category: 'palace',
    district: 'temple-mount',
    precision: 'disputed',
    plateImage: './plates/temple-mount-plate.jpg',
    name: { en: 'Antonia Fortress', 'zh-Hant': '安東尼亞堡' },
    scripture: {
      en: 'Acts 21:31–40 (Medieval tradition: Praetorium)',
      'zh-Hant': '徒 21:31–40（中世紀傳統誤認為總督府）',
    },
    dimensions: {
      en: 'Built on 9.75 m rockscarp overlooking a 165 ft trench; 3 towers at 50 cubits, SE watchtower at 70 cubits (36.75 m / ~115 ft); garrison ~600 soldiers',
      'zh-Hant': '建於 9.75 米岩石峭壁並臨 165 呎護城深溝；三座角樓高 50 肘，東南瞭望塔高 70 肘（36.75 米），可駐軍約 600 人',
    },
    summary: {
      en: 'Four-winged Roman garrison fortress enclosing a central paved courtyard with twin colonnaded stairs descending directly onto the Temple porticoes.',
      'zh-Hant': '四翼環繞中庭的羅馬駐軍要塞，設雙座列柱石階直通聖殿西北柱廊，以便士兵迅速制止節期騷動（參徒 21:35）。',
    },
    scholarlyNote: {
      en: 'Josephus and modern archaeology (Notley pp. 39–44) identify Herod’s Royal Palace in the Upper City—not Antonia—as Pilate’s Praetorium.',
      'zh-Hant': '約瑟夫與現代考古學界（Notley pp. 39–44）普遍認定上城希律王宮才是彼拉多的總督府，而非安東尼亞堡。',
    },
  },
  {
    id: 'pool-of-israel',
    gps: SITE_GPS.poolOfIsrael,
    position: latLonToXZ(SITE_GPS.poolOfIsrael[0], SITE_GPS.poolOfIsrael[1]),
    yOffset: 18,
    eras: ['holyland'],
    category: 'water',
    district: 'temple-mount',
    precision: 'architectural',
    name: { en: 'Pool of Israel (Birket Israel)', 'zh-Hant': '以色列池（聖殿東北蓄水壕溝）' },
    scripture: { en: 'Josephus, War 5.149', 'zh-Hant': '約瑟夫《猶太戰記》5.149' },
    dimensions: {
      en: 'Massive ~110 × 38 m dammed valley reservoir forming an integral part of the Northern Temple Mount retaining wall & defensive moat',
      'zh-Hant': '約 110 × 38 米大型築壩蓄水池，緊貼聖殿山北牆東北段，兼具供水與防禦護城溝功能',
    },
    summary: {
      en: 'Dammed across the Bezetha tributary ravine along the northeast flank of the Temple Mount, storing rainwater while shielding the northern wall from siege engines.',
      'zh-Hant': '截斷伯賽大支谷建成的大型蓄水池，既供應聖殿龐大用水，也成為抵禦北方攻城器械的天然深壕。',
    },
    scholarlyNote: {
      en: 'Both Ritmeyer and the Holyland Model treat the Pool of Israel as an architectural component of Herod’s Northern Temple Mount defenses.',
      'zh-Hant': 'Ritmeyer 與聖地模型皆將以色列池視為希律聖殿山北側防禦體系不可分割的一部分。',
    },
  },
  {
    id: 'pool-of-bethesda',
    gps: SITE_GPS.poolOfBethesda,
    position: latLonToXZ(SITE_GPS.poolOfBethesda[0], SITE_GPS.poolOfBethesda[1]),
    yOffset: 16,
    eras: ['holyland', 'ministry'],
    category: 'water',
    district: 'bezetha',
    precision: 'named',
    name: { en: 'Pool of Bethesda (Bethzatha)', 'zh-Hant': '畢士大池（羊門旁）' },
    scripture: { en: 'John 5:1–15', 'zh-Hant': '約 5:1–15' },
    dimensions: {
      en: 'Twin trapezoidal reservoirs north of the Temple Mount with 5 porticoes (4 outer + 1 central dividing dam)',
      'zh-Hant': '聖殿山北側雙水池結構，設有五個廊子（四周四廊加中央分隔一廊）',
    },
    summary: {
      en: 'Located in the Bezetha quarter outside the Second Wall near the Sheep Gate, where Jesus healed the man paralyzed for 38 years.',
      'zh-Hant': '位於第二道城牆外北郊羊門附近，耶穌在此醫治病了三十八年的癱子。',
    },
    scholarlyNote: {
      en: 'Archaeological excavations at St. Anne’s confirmed John 5:2’s exact five-portico twin-pool geometry (Notley p. 74).',
      'zh-Hant': '聖安妮教堂遺址考古證實了約翰福音 5:2 所載「五個廊子」的雙池建築形制（Notley p. 74）。',
    },
  },
  {
    id: 'monument-alexander-jannaeus',
    gps: SITE_GPS.monumentAlexanderJannaeus,
    position: latLonToXZ(SITE_GPS.monumentAlexanderJannaeus[0], SITE_GPS.monumentAlexanderJannaeus[1]),
    yOffset: 24,
    eras: ['holyland'],
    category: 'monument',
    district: 'bezetha',
    precision: 'architectural',
    name: { en: 'Monument of King Alexander Jannaeus', 'zh-Hant': '亞歷山大·詹納烏斯王紀念碑' },
    scripture: { en: 'Josephus, War 5.304', 'zh-Hant': '約瑟夫《猶太戰記》5.304' },
    dimensions: {
      en: 'Stepped Hellenistic podium with Doric peristyle and pyramidal spire north of the Sheepmarket / Bethesda',
      'zh-Hant': '位於羊市與畢士大池北側的希臘化風格階梯基座、多立克柱廊與角錐尖頂紀念碑',
    },
    summary: {
      en: 'Funerary monument of the Hasmonean king-high priest Alexander Jannaeus (103–76 BC), marking a major landmark in the northern Bezetha quarter.',
      'zh-Hant': '哈斯蒙尼王朝君王兼大祭司亞歷山大·詹納烏斯（主前 103–76 年）之陵墓紀念碑，為北郊伯賽大區重要地標。',
    },
    scholarlyNote: {
      en: 'Explicitly modeled in Avi-Yonah’s Holyland Model north of the Pool of Bethesda as a landmark cited during Titus’s AD 70 siege.',
      'zh-Hant': '聖地模型依約瑟夫記載將其置於畢士大池以北，該碑亦為提多主後 70 年攻城時的方位座標。',
    },
  },
  {
    id: 'pool-of-siloam',
    gps: SITE_GPS.poolOfSiloam,
    position: latLonToXZ(SITE_GPS.poolOfSiloam[0], SITE_GPS.poolOfSiloam[1]),
    yOffset: 16,
    eras: ['holyland', 'ministry'],
    category: 'water',
    district: 'city-of-david',
    precision: 'named',
    plateImage: './plates/siloam-pilgrim-street-plate.jpg',
    name: { en: 'Pool of Siloam & Pilgrim Street', 'zh-Hant': '西羅亞池與朝聖階梯大道' },
    scripture: { en: 'John 9:1–11; Luke 13:4', 'zh-Hant': '約 9:1–11；路 13:4' },
    dimensions: {
      en: '68.6 m (225 ft) stepped limestone basin (~644 m ASL) feeding the stepped Tyropoeon Street north to Robinson’s Arch',
      'zh-Hant': '長 68.6 米的階梯式石灰岩水池（海拔約 644 米），沿中央谷朝聖大道北上通往羅賓遜拱門',
    },
    summary: {
      en: 'Fed by Hezekiah’s Tunnel inside the First Wall at the start of the pilgrim ascent street; here Jesus sent the man born blind to wash.',
      'zh-Hant': '位於第一道城牆內、承接希西家水道水源，為朝聖階梯大道起點；耶穌在此差遣生來瞎眼的人去洗。',
    },
    scholarlyNote: {
      en: 'Press M to see how the 1st-century First Wall enclosed Siloam, whereas the later Ottoman wall left it outside.',
      'zh-Hant': '按 M 鍵可對照第一道城牆如何將西羅亞池納入城內，而後世鄂圖曼城牆則將其留在牆外。',
    },
  },
  {
    id: 'adiabene-palaces',
    gps: SITE_GPS.adiabenePalaces,
    position: latLonToXZ(SITE_GPS.adiabenePalaces[0], SITE_GPS.adiabenePalaces[1]),
    yOffset: 24,
    eras: ['holyland'],
    category: 'palace',
    district: 'ophel',
    precision: 'architectural',
    name: { en: 'Palaces of Queen Helena of Adiabene', 'zh-Hant': '亞底亞賓海倫娜女王宮殿（帕提亞式）' },
    scripture: { en: 'Josephus, War 5.253; 6.355; Ant. 20.17–53', 'zh-Hant': '約瑟夫《猶太戰記》5.253；《猶太古史》20.17–53' },
    dimensions: {
      en: 'Parthian ochre mud-brick & fired-brick courtyard palace with four corner towers, stepped battlements, and recessed iwan entrance on the Lower City ridge',
      'zh-Hant': '位於下城山脊的帕提亞風格赭色磚砌中庭宮殿，具四座角樓、階梯垛口與內凹伊萬（iwan）大門',
    },
    summary: {
      en: 'Built by Queen Helena and her sons Izates and Monobazus—royal converts to Judaism from Mesopotamia who relieved Jerusalem during the famine of Acts 11:28.',
      'zh-Hant': '美索不達米亞亞底亞賓王室歸信猶太教後所建，海倫娜女王於主後 46 年大饑荒期間（參徒 11:28）曾慷慨賑濟耶路撒冷。',
    },
    scholarlyNote: {
      en: 'In the Holyland Model, Avi-Yonah rendered Queen Helena’s palaces in warm Mesopotamian brick to contrast with Jerusalem’s white limestone.',
      'zh-Hant': '聖地模型刻意以美索不達米亞暖赭磚色塑造此宮殿群，使其在潔白石灰岩民居之間獨樹一幟。',
    },
  },
  {
    id: 'synagogue-of-freedmen',
    gps: SITE_GPS.synagogueOfFreedmen,
    position: latLonToXZ(SITE_GPS.synagogueOfFreedmen[0], SITE_GPS.synagogueOfFreedmen[1]),
    yOffset: 18,
    eras: ['holyland', 'ministry'],
    category: 'civic',
    district: 'city-of-david',
    precision: 'architectural',
    name: { en: 'Synagogue of the Freedmen (Theodotus)', 'zh-Hant': '利百地拿會堂（提阿多圖會堂）' },
    scripture: { en: 'Acts 6:9; Theodotus Inscription (1st c. AD)', 'zh-Hant': '徒 6:9；第一世紀提阿多圖希臘文碑銘' },
    dimensions: {
      en: 'Basal assembly hall with pilgrim hostel wing and ritual immersion cisterns in the southern Ophel / City of David',
      'zh-Hant': '位於大衛城與俄斐勒交界之猶太會堂，附設外地朝聖客棧與潔淨池',
    },
    summary: {
      en: 'Linked to the Greek Theodotus Inscription discovered in the City of David—describing a synagogue built for reading the Torah and lodging overseas pilgrims.',
      'zh-Hant': '對應於大衛城出土的「提阿多圖碑銘」，記載該會堂專為宣讀律法、教導誡命及接待海外猶太朝聖者而建。',
    },
    scholarlyNote: {
      en: 'Featured in the Israel Museum Holyland Model on the eastern hill south of the Adiabene palaces.',
      'zh-Hant': '以色列博物館聖地模型將此會堂置於亞底亞賓宮殿群南側的大衛城山脊上。',
    },
  },
  {
    id: 'tomb-of-huldah',
    gps: SITE_GPS.tombOfHuldah,
    position: latLonToXZ(SITE_GPS.tombOfHuldah[0], SITE_GPS.tombOfHuldah[1]),
    yOffset: 18,
    eras: ['holyland'],
    category: 'monument',
    district: 'ophel',
    precision: 'disputed',
    name: { en: 'Tomb of the Prophetess Huldah', 'zh-Hant': '女先知戶勒大之墓' },
    scripture: { en: '2 Kgs 22:14; Tosefta Bava Batra 1:11', 'zh-Hant': '王下 22:14；《托賽夫塔》Bava Batra 1:11' },
    dimensions: {
      en: 'Small walled limestone tomb enclosure on the Ophel slope south of the Triple Gate',
      'zh-Hant': '位於三門以南俄斐勒山坡上的石灰岩圓頂墓室與矮牆圍院',
    },
    summary: {
      en: 'Rabbinic tradition held that only the tombs of the House of David and the prophetess Huldah remained inside Jerusalem’s city walls.',
      'zh-Hant': '拉比文獻記載耶路撒冷城牆之內僅容許保留兩處古墓：大衛王族墓園與女先知戶勒大之墓。',
    },
    scholarlyNote: {
      en: 'Included in the Holyland Model on the Ophel ridge directly south of the Huldah Gates.',
      'zh-Hant': '聖地模型據此傳統將戶勒大墓立於南側戶勒大門外的俄斐勒坡地。',
    },
  },
  {
    id: 'herodian-theater',
    gps: SITE_GPS.herodianTheater,
    position: latLonToXZ(SITE_GPS.herodianTheater[0], SITE_GPS.herodianTheater[1]),
    yOffset: 24,
    eras: ['holyland'],
    category: 'civic',
    district: 'upper-city',
    precision: 'architectural',
    name: { en: 'Herodian Theater', 'zh-Hant': '希律羅馬劇場' },
    scripture: { en: 'Josephus, Ant. 15.268', 'zh-Hant': '約瑟夫《猶太古史》15.268' },
    dimensions: {
      en: 'Semicircular Greco-Roman cavea with 8 stepped stone seating tiers, upper colonnade (porticus in summa cavea), and pedimented scaenae frons',
      'zh-Hant': '半圓形希臘羅馬階梯劇場，具八層石座、頂部環形柱廊與三角楣飾舞台立面',
    },
    summary: {
      en: 'Built by Herod the Great inside Jerusalem for quadrennial games honoring Augustus, provoking fierce opposition from traditional Judeans.',
      'zh-Hant': '大希律為慶祝凱撒奧古斯都四年一度競技會而建於城內的羅馬式劇場，曾引發保守猶太人的強烈抗議。',
    },
    scholarlyNote: {
      en: 'Avi-Yonah placed the theater on the southeastern slope of the Upper City overlooking the Tyropoeon Valley (the Holyland Model later removed the unconfirmed Hippodrome).',
      'zh-Hant': '聖地模型將劇場置於上城東南緩坡；原先模型中的賽馬場因缺乏考古佐證已於以色列博物館時期移除。',
    },
  },
  {
    id: 'upper-market-agora',
    gps: SITE_GPS.upperMarketAgora,
    position: latLonToXZ(SITE_GPS.upperMarketAgora[0], SITE_GPS.upperMarketAgora[1]),
    yOffset: 20,
    eras: ['holyland'],
    category: 'civic',
    district: 'upper-city',
    precision: 'architectural',
    name: { en: 'Upper Market (Agora)', 'zh-Hant': '上城市集廣場（阿哥拉）' },
    scripture: { en: 'Josephus, War 2.305; 5.137', 'zh-Hant': '約瑟夫《猶太戰記》2.305；5.137' },
    dimensions: {
      en: '4-sided colonnaded peristyle plaza (~54 × 50 m) east of Herod’s Palace with central fountain and shaded market stalls',
      'zh-Hant': '位於希律王宮以東之四面柱廊廣場（約 54 × 50 米），中央設噴泉與布棚商攤',
    },
    summary: {
      en: 'The civic and commercial heart of the Upper City, adjoining Herod’s Palace and the First Wall northern street.',
      'zh-Hant': '上城的公共集會與商業中心，緊鄰希律王宮與第一道城牆東西大道。',
    },
    scholarlyNote: {
      en: 'Josephus uses "Upper Market" interchangeably for the Upper City plateau and its central Hellenistic agora.',
      'zh-Hant': '約瑟夫常以「上城市集」泛指整個上城高地及其核心希臘式列柱廣場。',
    },
  },
  {
    id: 'davids-tomb',
    gps: SITE_GPS.davidsTomb,
    position: latLonToXZ(SITE_GPS.davidsTomb[0], SITE_GPS.davidsTomb[1]),
    yOffset: 20,
    eras: ['holyland'],
    category: 'monument',
    district: 'upper-city',
    precision: 'disputed',
    name: { en: "Tomb of King David (Mount Zion)", 'zh-Hant': '大衛王墓（錫安山傳統址）' },
    scripture: { en: '1 Kgs 2:10; Acts 2:29', 'zh-Hant': '王上 2:10；徒 2:29' },
    dimensions: {
      en: 'Monumental vaulted ashlar tomb shrine with dome & colonnaded porch in the southwest Upper City',
      'zh-Hant': '位於上城西南隅之圓頂石砌紀念墓殿與柱廊門廳',
    },
    summary: {
      en: 'Peter appealed to David’s well-known tomb ("with us to this day") in his Pentecost sermon. Later tradition located it on the western hill (Mount Zion).',
      'zh-Hant': '五旬節講道中彼得提及大衛的墳墓「直到今日還在我們這裡」；後世傳統將其置於上城西南山丘。',
    },
    scholarlyNote: {
      en: 'Historically the royal Judahite tombs lay in the City of David, while the Holyland Model also marks the traditional southwestern Upper City memorial.',
      'zh-Hant': '考古學界認為歷史上的大衛王族陵墓位於東南山脊大衛城，而聖地模型亦標示上城西南隅的傳統紀念址。',
    },
  },
  {
    id: 'last-supper-upper-room',
    gps: [31.7736, 35.2299],
    position: latLonToXZ(31.7736, 35.2299),
    yOffset: 20,
    eras: ['passion'],
    category: 'civic',
    district: 'upper-city',
    precision: 'architectural',
    name: { en: 'Upper Room (Last Supper)', 'zh-Hant': '馬可樓／最後晚餐樓房（上城）' },
    scripture: {
      en: 'Mark 14:12–26; Luke 22:7–23; John 13–17',
      'zh-Hant': '可 14:12–26；路 22:7–23；約 13–17',
    },
    dimensions: {
      en: 'Upper City residential courtyard house inside the First Wall (Notley pp. 46–54)',
      'zh-Hant': '位於第一道城牆內上城住宅區之二層樓房（Notley pp. 46–54）',
    },
    summary: {
      en: 'Where Jesus celebrated the Passover meal with the Twelve, instituted the New Covenant cup, washed the disciples’ feet, and departed across the Kidron to Gethsemane.',
      'zh-Hant': '耶穌與十二門徒守逾越節晚餐、設立新約聖餐、為門徒洗腳之處，餐後隨即出城過汲淪溪往客西馬尼園。',
    },
    scholarlyNote: {
      en: 'Notley (pp. 46–54) refutes the "Essene Quarter on Mount Zion" hypothesis and places the Last Supper within standard Upper City housing.',
      'zh-Hant': 'Notley（pp. 46–54）駁斥「錫安山愛色尼區」假說，將最後晚餐置於上城一般猶太住宅區內。',
    },
  },
  {
    id: 'gethsemane',
    gps: SITE_GPS.gethsemane,
    position: latLonToXZ(SITE_GPS.gethsemane[0], SITE_GPS.gethsemane[1]),
    yOffset: 24,
    eras: ['passion', 'lastday'],
    category: 'monument',
    district: 'kidron',
    precision: 'named',
    plateImage: './plates/gethsemane-kidron-plate.jpg',
    name: { en: 'Gethsemane (Mount of Olives)', 'zh-Hant': '客西馬尼園（橄欖山麓）' },
    scripture: {
      en: 'Matt 26:36–56; Mark 14:32–52; Luke 22:39–53; John 18:1–12',
      'zh-Hant': '太 26:36–56；可 14:32–52；路 22:39–53；約 18:1–12',
    },
    dimensions: {
      en: 'Olive grove & oil press across the Kidron Valley east of the Temple Mount (~706 m ASL)',
      'zh-Hant': '位於汲淪溪以東、橄欖山西麓的橄欖園與榨油處（海拔約 706 米）',
    },
    summary: {
      en: 'Stage 1 of Jesus’ Last Day: after crossing the Kidron Valley from the Last Supper, Jesus prayed in agony and was arrested by night.',
      'zh-Hant': '最後一日行程第一站：最後晚餐後耶穌過汲淪溪至此禱告，並於夜間在此被捕。',
    },
    scholarlyNote: {
      en: 'Notley (p. 43) marks Gethsemane as Stage 1 of the Passion night route across the Kidron.',
      'zh-Hant': 'Notley（p. 43）以此為最後一日七站路線的起點。',
    },
  },
  {
    id: 'kidron-tombs',
    gps: SITE_GPS.kidronTombs,
    position: latLonToXZ(SITE_GPS.kidronTombs[0], SITE_GPS.kidronTombs[1]),
    yOffset: 22,
    eras: ['holyland'],
    category: 'monument',
    district: 'kidron',
    precision: 'architectural',
    name: { en: 'Kidron Valley Tombs (Absalom, Benei Hezir, Zechariah)', 'zh-Hant': '汲淪溪谷古墓群（押沙龍柱、希悉家族墓、撒迦利亞墓）' },
    scripture: { en: 'Matt 23:27–29 (Second Temple necropolis)', 'zh-Hant': '太 23:27–29（第二聖殿時期王公祭司墓群）' },
    dimensions: {
      en: 'Three rock-cut Hellenistic-Herodian monuments (conical tholos, Doric distyle facade, monolithic pyramid) facing the Temple East Wall',
      'zh-Hant': '三座鑿岩而建的希臘化與希律時期巨型墓碑（圓錐頂、多立克柱面、金字塔頂），正對聖殿山東牆',
    },
    summary: {
      en: 'Monumental 1st-century BC–1st-century AD tombs carved out of the Mount of Olives bedrock across from the Temple Mount.',
      'zh-Hant': '主前一世紀至主後一世紀鑿於橄欖山西坡岩壁的宏偉墓葬群，至今仍屹立於汲淪溪畔。',
    },
    scholarlyNote: {
      en: 'These gleaming whitewashed limestone monuments stood directly in view from Solomon’s Porch and the Mount of Olives road.',
      'zh-Hant': '潔白石灰岩墓群自所羅門廊與橄欖山坡清晰可見，為第一世紀耶路撒冷最具代表性的東谷景觀。',
    },
  },
  {
    id: 'house-of-caiaphas',
    gps: SITE_GPS.houseOfCaiaphas,
    position: latLonToXZ(SITE_GPS.houseOfCaiaphas[0], SITE_GPS.houseOfCaiaphas[1]),
    yOffset: 22,
    eras: ['holyland', 'lastday'],
    category: 'palace',
    district: 'upper-city',
    precision: 'architectural',
    name: { en: 'House of Caiaphas (Priestly Quarter)', 'zh-Hant': '大祭司該亞法府邸（上城祭司區）' },
    scripture: {
      en: 'Matt 26:57–75; Mark 14:53–72; Luke 22:54–62; John 18:13–27',
      'zh-Hant': '太 26:57–75；可 14:53–72；路 22:54–62；約 18:13–27',
    },
    dimensions: {
      en: 'Upper City courtyard mansion (> 600 sq m) with private mikva’ot (Notley pp. 42–45)',
      'zh-Hant': '上城大型中庭豪宅（面積逾 600 平方米），附多座潔淨池（Notley pp. 42–45）',
    },
    summary: {
      en: 'Stages 2 & 3 of Jesus’ Last Day: Jesus was brought to Caiaphas in the Upper City, held overnight, and Peter denied him in the courtyard before dawn.',
      'zh-Hant': '最後一日行程第二、三站：耶穌被押往祭司長府邸受訊並拘留過夜，彼得在天亮前於中庭三次不認主。',
    },
    scholarlyNote: {
      en: 'Excavations in Jerusalem’s Jewish Quarter (Palatial Mansion, Burnt House) reveal the exact wealth and courtyard layout of 1st-century priestly homes.',
      'zh-Hant': '耶路撒冷上城考古（如貴族豪宅遺址）重現了第一世紀大祭司家族宅邸的格局。',
    },
  },
  {
    id: 'council-chamber',
    gps: SITE_GPS.councilChamber,
    position: latLonToXZ(SITE_GPS.councilChamber[0], SITE_GPS.councilChamber[1]),
    yOffset: 22,
    eras: ['holyland', 'lastday'],
    category: 'civic',
    district: 'upper-city',
    precision: 'architectural',
    name: { en: 'Council Chamber (Bouleuterion / Xystus)', 'zh-Hant': '公會大廳（長老院／西斯圖廣場）' },
    scripture: { en: 'Luke 22:66–71', 'zh-Hant': '路 22:66–71' },
    dimensions: {
      en: 'Adjacent to Wilson’s Arch & the Xystus civic terrace (plus the Chamber of Hewn Stone inside the Inner Temple Court)',
      'zh-Hant': '緊鄰威爾遜拱橋與西斯圖廣場（聖殿內院東南側亦建有琢石廳）',
    },
    summary: {
      en: 'Stage 4 of Jesus’ Last Day: at daybreak the elders, chief priests, and scribes convened formally to examine Jesus before delivering him to Pilate.',
      'zh-Hant': '最後一日行程第四站：天一亮，民間眾長老、祭司長與文士在此召開正式公會審訊，隨後將耶穌解往彼拉多處。',
    },
    scholarlyNote: {
      en: 'Notley (p. 60) notes both the Chamber of Hewn Stone (modeled inside the Inner Court) and the Herodian Council House beside Wilson’s Arch.',
      'zh-Hant': 'Notley（p. 60）指出學界將聖殿內院琢石廳與威爾遜拱橋旁的希律議事廳並列為主要候選地點。',
    },
  },
  {
    id: 'herods-palace',
    gps: SITE_GPS.herodsPalace,
    position: latLonToXZ(SITE_GPS.herodsPalace[0], SITE_GPS.herodsPalace[1]),
    yOffset: 38,
    eras: ['holyland', 'lastday'],
    category: 'palace',
    district: 'upper-city',
    precision: 'architectural',
    plateImage: './plates/upper-city-golgotha-plate.jpg',
    name: { en: "Herod's Royal Palace (Praetorium)", 'zh-Hant': '希律王宮（羅馬總督府／鋪華石處）' },
    scripture: {
      en: 'Mark 15:16; John 18:28; John 19:13–16',
      'zh-Hant': '可 15:16；約 18:28；約 19:13–16',
    },
    dimensions: {
      en: 'Twin marble wings (Caesareum & Agrippeum) flanking terraced reflection pools & twin dovecote towers (~773 m ASL)',
      'zh-Hant': '凱撒廳與亞基帕廳雙大理石宮翼，中庭設階梯式水池花園與雙鴿舍塔樓（海拔約 773 米）',
    },
    summary: {
      en: 'Stage 5 of Jesus’ Last Day: Pontius Pilate’s official Jerusalem residence during Passover. Here Jesus was tried on the Lithostratos (Gabbatha), scourged, and sentenced.',
      'zh-Hant': '最後一日行程第五站：羅馬巡撫彼拉多逾越節期間駐蹕之總督府。耶穌在此「鋪華石處」（厄巴大）受審、被鞭打並定罪。',
    },
    scholarlyNote: {
      en: 'Strong archaeological and Josephan consensus (Notley pp. 34–45; Philo, Embassy 299) places the Praetorium here rather than Antonia.',
      'zh-Hant': '約瑟夫、斐羅及當代考古學界（Notley pp. 34–45）高度共識認定此處為彼拉多總督府。',
    },
  },
  {
    id: 'herodian-towers',
    gps: SITE_GPS.hippicusTower,
    position: latLonToXZ(SITE_GPS.hippicusTower[0], SITE_GPS.hippicusTower[1]),
    yOffset: 56,
    eras: ['holyland'],
    category: 'palace',
    district: 'upper-city',
    precision: 'architectural',
    name: { en: 'Herodian Towers (Phasael, Hippicus, Mariamne)', 'zh-Hant': '希律三巨塔（法賽爾、希庇古、瑪麗亞姆妮）' },
    scripture: { en: 'Josephus, War 5.161–175', 'zh-Hant': '約瑟夫《猶太戰記》5.161–175' },
    dimensions: {
      en: 'Phasael: 90 cubits (47.25 m, Pharos-style peristyle); Hippicus: 80 cubits (42 m, cistern + double crown); Mariamne: 55 cubits (28.9 m, ornate marble belvedere)',
      'zh-Hant': '法賽爾塔 90 肘（47.25 米，仿亞歷山大燈塔柱廊）；希庇古塔 80 肘（42 米，蓄水雙冠）；瑪麗亞姆妮塔 55 肘（28.9 米，華麗大理石頂閣）',
    },
    summary: {
      en: 'Three massive citadel towers guarding the northwest corner of the Upper City and Herod’s Palace, named after Herod’s brother, friend, and Hasmonean wife.',
      'zh-Hant': '守衛上城西北角與希律王宮的三座巨型堡壘塔樓，分別以希律的兄長、摯友及哈斯蒙尼王后命名；主後 70 年提多特令保留以顯城防之堅。',
    },
    scholarlyNote: {
      en: 'Phasael’s surviving Herodian podium forms the core of today’s "Tower of David" Citadel at Jaffa Gate.',
      'zh-Hant': '法賽爾塔現存的希律巨石基座即為今日雅法門旁「大衛塔」城堡之核心。',
    },
  },
  {
    id: 'hasmonean-palace',
    gps: SITE_GPS.hasmoneanPalace,
    position: latLonToXZ(SITE_GPS.hasmoneanPalace[0], SITE_GPS.hasmoneanPalace[1]),
    yOffset: 28,
    eras: ['holyland', 'lastday'],
    category: 'palace',
    district: 'upper-city',
    precision: 'architectural',
    name: { en: 'Hasmonean Palace (Twin-Spired)', 'zh-Hant': '哈斯蒙尼王宮（雙尖塔行宮）' },
    scripture: { en: 'Luke 23:7–12; Josephus, Ant. 20.189–192', 'zh-Hant': '路 23:7–12；約瑟夫《猶太古史》20.189–192' },
    dimensions: {
      en: 'Eastern ridge of Upper City overlooking the Temple Mount with twin pyramidal corner towers & Agrippa II’s eastern dining loggia',
      'zh-Hant': '位於上城東緣俯瞰聖殿山，具標誌性雙角錐尖塔與亞基帕二世東向觀殿宴會廊',
    },
    summary: {
      en: 'Stage 6 of Jesus’ Last Day: Pilate sent Jesus to Herod Antipas, who lodged in the older Hasmonean Palace overlooking the Temple courts.',
      'zh-Hant': '最後一日行程第六站：彼拉多將耶穌送往在耶路撒冷過節的加利利分封王希律安提帕處；希律戲弄後再押回彼拉多府。',
    },
    scholarlyNote: {
      en: 'Modeled after the Holyland Model’s distinctive "twin-spired Palace of the Hasmoneans" overlooking the Xystus and Temple esplanade.',
      'zh-Hant': '依聖地模型經典的「雙尖塔哈斯蒙尼王宮」外觀塑造，展現其俯瞰聖殿外院的建築視角。',
    },
  },
  {
    id: 'gennath-gate',
    gps: SITE_GPS.gennathGate,
    position: latLonToXZ(SITE_GPS.gennathGate[0], SITE_GPS.gennathGate[1]),
    yOffset: 20,
    eras: ['holyland', 'lastday'],
    category: 'gate',
    district: 'upper-city',
    precision: 'architectural',
    name: { en: 'Gennath Gate (Garden Gate)', 'zh-Hant': '花園門（第一道城牆北門）' },
    scripture: { en: 'Josephus, War 5.146; Heb 13:12', 'zh-Hant': '約瑟夫《猶太戰記》5.146；來 13:12' },
    dimensions: {
      en: 'Junction of First Wall and Second Wall ~150 m south of Golgotha Quarry',
      'zh-Hant': '第一道城牆與第二道城牆交會處，距各各他採石場以南約 150 米',
    },
    summary: {
      en: 'The western gate in the First Wall through which Jesus was led from Herod’s Palace out to Golgotha outside the city walls.',
      'zh-Hant': '位於第一道城牆北段之城門，耶穌被判刑後即由此門被帶出城外，前往第二道城牆外的各各他。',
    },
    scholarlyNote: {
      en: 'Josephus identifies Gennath Gate as the exact starting point where the Second Wall branched north toward Antonia.',
      'zh-Hant': '約瑟夫明載第二道城牆正是從花園門起向北延伸至安東尼亞堡。',
    },
  },
  {
    id: 'gate-of-essenes',
    gps: SITE_GPS.gateOfEssenes,
    position: latLonToXZ(SITE_GPS.gateOfEssenes[0], SITE_GPS.gateOfEssenes[1]),
    yOffset: 20,
    eras: ['holyland'],
    category: 'gate',
    district: 'upper-city',
    precision: 'architectural',
    name: { en: 'Gate of the Essenes', 'zh-Hant': '愛色尼門（第一道城牆西南門）' },
    scripture: { en: 'Josephus, War 5.145', 'zh-Hant': '約瑟夫《猶太戰記》5.145' },
    dimensions: {
      en: 'Fortified southwestern gatehouse in the First Wall overlooking the Hinnom Valley',
      'zh-Hant': '位於第一道城牆西南角之堡壘城門，俯瞰欣嫩子谷',
    },
    summary: {
      en: 'Southwestern gate along the First Wall above the Hinnom Valley, excavated by Frederick Bliss & Archibald Dickie in 1894–97.',
      'zh-Hant': '位於錫安山南坡第一道城牆上的重要城門，1894–97 年由 Bliss 與 Dickie 考古發掘證實其門檻遺構。',
    },
    scholarlyNote: {
      en: 'Marks the southern bend of the First Wall before it descends eastward toward the Pool of Siloam.',
      'zh-Hant': '標誌第一道城牆於西南山崖轉折向東、包圍西羅亞池的關鍵轉角。',
    },
  },
  {
    id: 'fish-gate',
    gps: SITE_GPS.fishGate,
    position: latLonToXZ(SITE_GPS.fishGate[0], SITE_GPS.fishGate[1]),
    yOffset: 20,
    eras: ['holyland'],
    category: 'gate',
    district: 'bezetha',
    precision: 'architectural',
    name: { en: 'Fish Gate (Northern Second Wall)', 'zh-Hant': '魚門（第二道城牆北門）' },
    scripture: { en: 'Neh 3:3; 12:39; Zeph 1:10', 'zh-Hant': '尼 3:3；12:39；番 1:10' },
    dimensions: {
      en: 'Twin-towered Second Wall gatehouse flanked by Tyrian fish-market stalls near the northern Tyropoeon valley',
      'zh-Hant': '第二道城牆雙塔城門，鄰近北中央谷與推羅漁貨市集布棚',
    },
    summary: {
      en: 'Northern commercial gate opening toward the coastal road from Joppa and Tyre, where Mediterranean merchants brought fish into the city.',
      'zh-Hant': '面向約帕與推羅大道的北側商業城門，地中海沿岸商販經此將漁獲運入耶路撒冷市集。',
    },
    scholarlyNote: {
      en: 'Included in the Holyland Model’s northern Second Wall circuit between Gennath Gate and Antonia Fortress.',
      'zh-Hant': '聖地模型將魚門置於花園門與安東尼亞堡之間的第二道城牆北段。',
    },
  },
  {
    id: 'tomb-of-john-hyrcanus',
    gps: SITE_GPS.tombOfJohnHyrcanus,
    position: latLonToXZ(SITE_GPS.tombOfJohnHyrcanus[0], SITE_GPS.tombOfJohnHyrcanus[1]),
    yOffset: 20,
    eras: ['holyland'],
    category: 'monument',
    district: 'upper-city',
    precision: 'architectural',
    name: { en: 'Tomb of John Hyrcanus', 'zh-Hant': '約翰·許爾堪大祭司之墓' },
    scripture: { en: 'Josephus, War 5.259, 356, 468', 'zh-Hant': '約瑟夫《猶太戰記》5.259, 356, 468' },
    dimensions: {
      en: 'Hasmonean stepped ashlar monument with conical tholos roof northwest of Herod’s Citadel',
      'zh-Hant': '位於希律三巨塔西北側的哈斯蒙尼階梯基座圓錐頂墓碑',
    },
    summary: {
      en: 'Funerary monument of the Hasmonean ruler and high priest John Hyrcanus I (134–104 BC), standing outside the First Wall west of Golgotha.',
      'zh-Hant': '哈斯蒙尼統治者兼大祭司約翰·許爾堪一世（主前 134–104 年）之陵墓，位於第一道城牆西北郊、各各他以西。',
    },
    scholarlyNote: {
      en: 'Frequently cited by Josephus as a tactical reference point during the Roman siege of the western walls; prominently modeled in the Holyland Model.',
      'zh-Hant': '約瑟夫於圍城記載中多次以其為西線攻城座標，聖地模型完整重現其圓頂石碑形制。',
    },
  },
  {
    id: 'golgotha',
    gps: SITE_GPS.golgotha,
    position: latLonToXZ(SITE_GPS.golgotha[0], SITE_GPS.golgotha[1]),
    yOffset: 22,
    eras: ['holyland', 'lastday'],
    category: 'monument',
    district: 'bezetha',
    precision: 'named',
    plateImage: './plates/upper-city-golgotha-plate.jpg',
    name: { en: 'Golgotha Quarry & Garden', 'zh-Hant': '各各他（採石場與園中墳墓）' },
    scripture: {
      en: 'Matt 27:33; Mark 15:22; Luke 23:33; John 19:17, 41',
      'zh-Hant': '太 27:33；可 15:22；路 23:33；約 19:17, 41',
    },
    dimensions: {
      en: '1st-century limestone quarry & kokh tombs outside the Second Wall (~150 m north of Gennath Gate)',
      'zh-Hant': '位於第二道城牆外、花園門（Gennath Gate）以北約 150 米的石灰岩採石場與岩洞墓園',
    },
    summary: {
      en: 'Stage 7 of Jesus’ Last Day: led out of the First Wall through the Gennath (Garden) Gate into the quarry and garden outside the Second Wall to be crucified and buried nearby.',
      'zh-Hant': '最後一日行程第七站：耶穌由第一道城牆的花園門被帶出城外，前往第二道城牆外的採石場受釘，並安葬於鄰近園中的新墳墓。',
    },
    scholarlyNote: {
      en: 'Because Agrippa I’s Third Wall was not started until AD 41–44, this site stood strictly outside the city walls in AD 30–33. Toggle "AD 66" (H) to see how the Holyland Model’s Third Wall later enclosed it.',
      'zh-Hant': '因亞基帕一世的第三道城牆遲至主後 41–44 年才動工，主後 30–33 年時此地確鑿位於城牆之外。按 H 鍵可開啟主後 66 年聖地模型第三道城牆對照。',
    },
  },
  {
    id: 'tower-of-psephinus',
    gps: SITE_GPS.psephinusTower,
    position: latLonToXZ(SITE_GPS.psephinusTower[0], SITE_GPS.psephinusTower[1]),
    yOffset: 46,
    eras: ['holyland'],
    category: 'gate',
    district: 'bezetha',
    precision: 'architectural',
    requiresHolyland66: true,
    name: { en: 'Tower of Psephinus & Third Wall (AD 66)', 'zh-Hant': '普塞菲努斯塔與第三道城牆（主後 66 年）' },
    scripture: { en: 'Josephus, War 5.156–160 (AD 41–66)', 'zh-Hant': '約瑟夫《猶太戰記》5.156–160（主後 41–66 年）' },
    dimensions: {
      en: '70-cubit (~36.75 m) octagonal watchtower at the NW angle of Agrippa I’s Third Wall enclosing Bezetha',
      'zh-Hant': '高 70 肘（約 36.75 米）八角形巨型瞭望塔，矗立於亞基帕一世第三道城牆西北轉角',
    },
    summary: {
      en: 'Iconic northwest bastion of the AD 66 Holyland Model; Josephus claims that at sunrise one could see Arabia to the east and the Mediterranean Sea to the west from its summit.',
      'zh-Hant': '以色列博物館主後 66 年聖地模型的西北角標誌性八角巨塔；約瑟夫稱日出時登頂可東望阿拉伯、西眺地中海。',
    },
    scholarlyNote: {
      en: 'Excluded from the default AD 30–33 scene for historical accuracy; toggle AD 66 (H) to inspect the full Holyland Model Third Wall perimeter.',
      'zh-Hant': '為維持主後 30–33 年歷史精確度，預設隱藏；按 H 鍵即可顯示完整的主後 66 年聖地模型第三道城牆與八角塔。',
    },
  },
];
