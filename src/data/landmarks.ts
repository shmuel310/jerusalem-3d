import { latLonToXZ, SITE_GPS } from '../core/geo';
import { EraFilter } from '../store/useAppStore';

export type PrecisionLevel = 'named' | 'architectural' | 'court-level' | 'disputed';

export interface BilingualText {
  en: string;
  'zh-Hant': string;
}

export interface LandmarkData {
  id: string;
  position: [number, number]; // Projected from verified WGS-84 GPS [x, z] in world meters
  gps: readonly [number, number];
  yOffset?: number;
  eras: Exclude<EraFilter, 'all'>[];
  precision: PrecisionLevel;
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
    eras: ['early', 'ministry', 'passion'],
    precision: 'named',
    plateImage: './plates/temple-mount-plate.jpg',
    name: { en: "Herod's Temple Sanctuary", 'zh-Hant': '希律聖殿主殿（聖所與至聖所）' },
    scripture: {
      en: 'Luke 1:9–20; John 2:19–21; John 15:1; Matt 27:51',
      'zh-Hant': '路 1:9–20；約 2:19–21；約 15:1；太 27:51',
    },
    dimensions: {
      en: '100 × 100 royal cubits (52.5 × 52.5 m) facade; 70 cubits (36.75 m) rear body over es-Sakhra (743 m ASL)',
      'zh-Hant': '正面寬高各 100 皇家肘（52.5 × 52.5 米）；後方殿身寬 70 肘（36.75 米），建於磐石之上（海拔 743 米）',
    },
    summary: {
      en: 'Built on Mount Moriah with a gilded white-marble front, four Corinthian columns, and a Golden Vine inside the open Porch. The Veil before the empty Holy of Holies tore at Jesus’ death.',
      'zh-Hant': '矗立於摩利亞山頂，以潔白大理石與鎏金飾面建成，門廊設有四根哥林多柱與金葡萄樹。耶穌受死時，隔開聖所與至聖所的幔子從上到下裂為兩半。',
    },
    scholarlyNote: {
      en: 'Press X to toggle the Sanctuary Cutaway along its E–W axis to inspect the Menorah, Table of Showbread, Altar of Incense, Veil, and exposed Foundation Stone (es-Sakhra).',
      'zh-Hant': '按 X 鍵開啟主殿縱向剖面，可觀察金燈台、陳設餅桌、香壇、幔子，以及至聖所內裸露的磐石（es-Sakhra）。',
    },
  },
  {
    id: 'court-of-women',
    gps: [31.77805, 35.23605],
    position: latLonToXZ(31.77805, 35.23605),
    yOffset: 24,
    eras: ['early', 'ministry', 'passion'],
    precision: 'court-level',
    plateImage: './plates/temple-mount-plate.jpg',
    name: { en: 'Court of the Women & Nicanor Gate', 'zh-Hant': '婦女院與尼加諾爾門（銀庫）' },
    scripture: {
      en: 'Luke 2:22–38; John 8:12, 20; Luke 21:1–4',
      'zh-Hant': '路 2:22–38；約 8:12, 20；路 21:1–4',
    },
    dimensions: {
      en: '135 × 135 cubits (~70.9 m); 15 semicircular steps to bronze Nicanor Gate (Ritmeyer p. 135)',
      'zh-Hant': '135 × 135 肘（約 70.9 米）；十五級半圓台階通往銅製尼加諾爾門（Ritmeyer p. 135）',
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
    yOffset: 28,
    eras: ['ministry', 'passion'],
    precision: 'architectural',
    plateImage: './plates/temple-mount-plate.jpg',
    name: { en: 'Royal Stoa (Southern Basilica)', 'zh-Hant': '皇家柱廊（南側大廳）' },
    scripture: {
      en: 'Matt 21:12–14; Mark 11:15–17; John 2:14–16',
      'zh-Hant': '太 21:12–14；可 11:15–17；約 2:14–16',
    },
    dimensions: {
      en: '280 m Southern Wall; 162 Corinthian columns in 4 rows; flat/metal-plated roof (Ritmeyer p. 69; Notley p. 89)',
      'zh-Hant': '南牆長 280 米；四排共 162 根哥林多石柱；平頂或金屬板屋頂（Ritmeyer p. 69；Notley p. 89）',
    },
    summary: {
      en: 'Herod’s grand civic basilica overlooking the 30-step Southern Stairway and ritual baths (mikva’ot), used for temple commerce, money-changing, and public gatherings.',
      'zh-Hant': '希律在聖殿山南端興建的宏偉巴西利卡柱廊，俯瞰三十級南側大台階與潔淨池，為兌換聖殿稅銀與公共集會中心。',
    },
    scholarlyNote: {
      en: 'Unlike many popular models, this reconstruction omits red terracotta roof tiles, which Legio X Fretensis introduced only after AD 70 (Notley p. 89).',
      'zh-Hant': '有別於常見模型，本重建依 Ritmeyer 與 Notley 考證不採用紅陶瓦屋頂——紅陶瓦乃主後 70 年後由羅馬第十軍團引入。',
    },
  },
  {
    id: 'solomons-porch',
    gps: SITE_GPS.shushanGate,
    position: latLonToXZ(SITE_GPS.shushanGate[0], SITE_GPS.shushanGate[1]),
    yOffset: 22,
    eras: ['ministry', 'passion'],
    precision: 'named',
    plateImage: './plates/gethsemane-kidron-plate.jpg',
    name: { en: "Solomon's Porch (Eastern Portico)", 'zh-Hant': '所羅門廊（東側柱廊）' },
    scripture: {
      en: 'John 10:22–23; Acts 3:11; 5:12',
      'zh-Hant': '約 10:22–23；徒 3:11；5:12',
    },
    dimensions: {
      en: 'Double portico, 15 m wide, 25-cubit (13.1 m) monolithic marble columns along the 460 m East Wall',
      'zh-Hant': '雙排大理石柱廊，寬 15 米，柱高 25 肘（13.1 米），沿 460 米東牆興建',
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
    id: 'antonia-fortress',
    gps: SITE_GPS.antoniaFortress,
    position: latLonToXZ(SITE_GPS.antoniaFortress[0], SITE_GPS.antoniaFortress[1]),
    yOffset: 52,
    eras: ['passion', 'lastday'],
    precision: 'disputed',
    plateImage: './plates/temple-mount-plate.jpg',
    name: { en: 'Antonia Fortress', 'zh-Hant': '安東尼亞堡' },
    scripture: {
      en: 'Acts 21:31–40 (Medieval tradition: Praetorium)',
      'zh-Hant': '徒 21:31–40（中世紀傳統誤認為總督府）',
    },
    dimensions: {
      en: 'Built on 9.75 m (32 ft) rockscarp; 3 towers at 50 cubits, SE watchtower at 70 cubits (36.75 m)',
      'zh-Hant': '建於 9.75 米高岩石峭壁上；三座角樓高 50 肘，東南瞭望塔高 70 肘（36.75 米）',
    },
    summary: {
      en: 'Roman garrison fortress overlooking the Temple courts from the northwest. Later medieval pilgrims identified it as Pilate’s Praetorium, launching the traditional Via Dolorosa.',
      'zh-Hant': '羅馬駐軍俯瞰聖殿院落的西北要塞。中世紀朝聖傳統曾將此視為彼拉多衙門，衍生出傳統苦路（Via Dolorosa）。',
    },
    scholarlyNote: {
      en: 'Josephus and modern archaeology (Notley pp. 39–44) identify Herod’s Royal Palace in the Upper City—not Antonia—as Pilate’s Praetorium.',
      'zh-Hant': '約瑟夫與現代考古學界（Notley pp. 39–44）普遍認定上城希律王宮才是彼拉多的總督府，而非安東尼亞堡。',
    },
  },
  {
    id: 'pool-of-bethesda',
    gps: SITE_GPS.poolOfBethesda,
    position: latLonToXZ(SITE_GPS.poolOfBethesda[0], SITE_GPS.poolOfBethesda[1]),
    yOffset: 16,
    eras: ['ministry'],
    precision: 'named',
    name: { en: 'Pool of Bethesda (Bethzatha)', 'zh-Hant': '畢士大池（羊門旁）' },
    scripture: { en: 'John 5:1–15', 'zh-Hant': '約 5:1–15' },
    dimensions: {
      en: 'Twin trapezoidal reservoirs north of the Temple Mount with 5 porticoes (4 outer + 1 central)',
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
    id: 'pool-of-siloam',
    gps: SITE_GPS.poolOfSiloam,
    position: latLonToXZ(SITE_GPS.poolOfSiloam[0], SITE_GPS.poolOfSiloam[1]),
    yOffset: 16,
    eras: ['ministry'],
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
    id: 'last-supper-upper-room',
    gps: [31.7736, 35.2299],
    position: latLonToXZ(31.7736, 35.2299),
    yOffset: 20,
    eras: ['passion'],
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
    id: 'house-of-caiaphas',
    gps: SITE_GPS.houseOfCaiaphas,
    position: latLonToXZ(SITE_GPS.houseOfCaiaphas[0], SITE_GPS.houseOfCaiaphas[1]),
    yOffset: 22,
    eras: ['lastday'],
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
    eras: ['lastday'],
    precision: 'architectural',
    name: { en: 'Council Chamber (Sanhedrin)', 'zh-Hant': '公會大廳（琢石廳／長老院）' },
    scripture: { en: 'Luke 22:66–71', 'zh-Hant': '路 22:66–71' },
    dimensions: {
      en: 'Adjacent to Wilson’s Arch / Chamber of Hewn Stone on the Temple Court edge',
      'zh-Hant': '鄰近威爾遜拱橋或聖殿內院東南側琢石廳',
    },
    summary: {
      en: 'Stage 4 of Jesus’ Last Day: at daybreak the elders, chief priests, and scribes convened formally to examine Jesus before delivering him to Pilate.',
      'zh-Hant': '最後一日行程第四站：天一亮，民間眾長老、祭司長與文士在此召開正式公會審訊，隨後將耶穌解往彼拉多處。',
    },
    scholarlyNote: {
      en: 'Notley (p. 60) notes both the Chamber of Hewn Stone and the Herodian "Court of the Elders" near the southern gates as scholarly candidates.',
      'zh-Hant': 'Notley（p. 60）指出學界將聖殿琢石廳與南側城門旁的希律「長老院」並列為主要候選地點。',
    },
  },
  {
    id: 'herods-palace',
    gps: SITE_GPS.herodsPalace,
    position: latLonToXZ(SITE_GPS.herodsPalace[0], SITE_GPS.herodsPalace[1]),
    yOffset: 38,
    eras: ['lastday'],
    precision: 'architectural',
    plateImage: './plates/upper-city-golgotha-plate.jpg',
    name: { en: "Herod's Royal Palace (Praetorium)", 'zh-Hant': '希律王宮（羅馬總督府／鋪華石處）' },
    scripture: {
      en: 'Mark 15:16; John 18:28; John 19:13–16',
      'zh-Hant': '可 15:16；約 18:28；約 19:13–16',
    },
    dimensions: {
      en: 'Guarded by Phasael (90 cubits), Hippicus (80 cubits), and Mariamme (55 cubits) towers (~773 m ASL)',
      'zh-Hant': '北側由法賽爾（90 肘）、希庇古（80 肘）、瑪麗亞姆妮（55 肘）三座巨塔守衛（海拔約 773 米）',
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
    id: 'hasmonean-palace',
    gps: SITE_GPS.hasmoneanPalace,
    position: latLonToXZ(SITE_GPS.hasmoneanPalace[0], SITE_GPS.hasmoneanPalace[1]),
    yOffset: 24,
    eras: ['lastday'],
    precision: 'architectural',
    name: { en: 'Hasmonean Palace (Herod Antipas)', 'zh-Hant': '哈斯蒙尼王宮（希律安提帕行宮）' },
    scripture: { en: 'Luke 23:7–12', 'zh-Hant': '路 23:7–12' },
    dimensions: {
      en: 'Eastern ridge of Upper City overlooking the Temple Mount (~360 m east-northeast of Herod’s Palace)',
      'zh-Hant': '位於上城東緣俯瞰聖殿山（距希律王宮東北約 360 米）',
    },
    summary: {
      en: 'Stage 6 of Jesus’ Last Day: Pilate sent Jesus to Herod Antipas, tetrarch of Galilee, who mocked him in a gorgeous robe and returned him to Pilate.',
      'zh-Hant': '最後一日行程第六站：彼拉多將耶穌送往在耶路撒冷過節的加利利分封王希律安提帕處；希律戲弄後再押回彼拉多府。',
    },
    scholarlyNote: {
      en: 'Josephus records visiting Herodian rulers residing in the older Hasmonean Palace overlooking the Temple (Notley p. 44).',
      'zh-Hant': '約瑟夫記載來訪的希律家族成員多下榻於面向聖殿的舊哈斯蒙尼王宮（Notley p. 44）。',
    },
  },
  {
    id: 'golgotha',
    gps: SITE_GPS.golgotha,
    position: latLonToXZ(SITE_GPS.golgotha[0], SITE_GPS.golgotha[1]),
    yOffset: 22,
    eras: ['lastday'],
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
      en: 'Because Agrippa I’s Third Wall was not started until AD 41–44, this site (today’s Church of the Holy Sepulchre) stood strictly outside the city walls in AD 30–33 (Notley pp. 30–33).',
      'zh-Hant': '因亞基帕一世的第三道城牆遲至主後 41–44 年才動工，主後 30–33 年時此地（今聖墓教堂址）確鑿位於城牆之外（Notley pp. 30–33）。',
    },
  },
];
