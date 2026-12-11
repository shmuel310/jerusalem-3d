import { Walk } from './types';

/**
 * Walkable Commentary — Gospel of John (4 Stops).
 * All historical and exegetical notes are authored in original prose grounded in
 * the project owner's Gemini Notebooks ([NT] John, [BG] 2nd Temple Period,
 * [BG] NT Geographical Context), with book/page citations and academic references
 * for further study. Scripture texts use public-domain editions:
 * World English Bible (WEB) and Chinese Union Version (和合本, 1919).
 */
export const JOHN_WALK: Walk = {
  id: 'john',
  shortTitle: {
    en: 'John (4 Stops)',
    'zh-Hant': '約翰福音（四站）',
  },
  title: {
    en: 'Water, Feasts & Temple: A Walk in John',
    'zh-Hant': '水、節期與聖殿：約翰福音步行註釋',
  },
  subtitle: {
    en: 'Four eye-level Jerusalem stops studying John 5, 7, 9, and 10 through the Three Worlds model.',
    'zh-Hant': '沿第一世紀耶路撒冷四個實景站點，以「文本之內、之後、之前」三世界研讀約翰福音五、七、九、十章。',
  },
  scriptureNotice: {
    en: 'Scripture: World English Bible (WEB, public domain) & Chinese Union Version (和合本 1919, public domain).',
    'zh-Hant': '經文採用公版譯本：World English Bible（WEB）與和合本（1919）。',
  },
  stops: [
    // ────────────────────────────────────────────────────────────────────────
    // STOP 1: POOL OF BETHESDA (JOHN 5:1–18)
    // ────────────────────────────────────────────────────────────────────────
    {
      id: 'bethesda',
      shortLabel: { en: 'Bethesda', 'zh-Hant': '畢士大' },
      landmarkId: 'pool-of-bethesda',
      title: {
        en: '1. Pool of Bethesda',
        'zh-Hant': '1. 畢士大池',
      },
      passageRef: {
        en: 'John 5:1–18 (Selected)',
        'zh-Hant': '約翰福音 5:1–18（節選）',
      },
      passage: 'JHN.5.1-18',
      // Eye-level 1.68 m above Pool of Bethesda podium (floorY = -1.48 m -> y = 0.20 m)
      position: [12.7, 0.2, -365.6],
      lookAt: [34.0, 2.2, -382.0],
      // Harmonized route: west around Antonia -> Western Wall Street -> Robinson's Arch staircase -> Temple Esplanade
      pathToNext: [
        [-28.0, 1.8, -342.0],
        [-118.0, 0.8, -305.0],
        [-138.0, -5.0, -240.0],
        [-138.0, -10.5, -120.0],
        [-138.0, -14.2, 40.0],
        [-138.0, -21.5, 180.0],
        [-136.0, -29.0, 285.0],
        [-120.0, -29.2, 304.0],
        [-120.0, -14.5, 260.0],
        [-116.0, 2.2, 219.0],
        [-96.0, 2.88, 217.0],
        [-82.0, 2.88, 196.0],
        [40.0, 2.88, 182.0],
        [148.0, 2.88, 125.0],
      ],
      expectationPrompt: {
        en: 'Before reading: You are standing beside a shaded twin basin north of the Temple where crowds wait for the water to stir. Who do you expect will be healed first—and by what means?',
        'zh-Hant': '讀經前先停步觀察：你正站在聖殿山北側陰涼的雙水池旁，眾人都在等候池水動起來。你直覺會期待誰先得醫治？又會藉著什麼方式得醫治？',
      },
      viewpoint: {
        role: {
          en: 'A pilgrim pausing in the colonnade shade (c. AD 30)',
          'zh-Hant': '在柱廊陰影下駐足的朝聖者（約主後 30 年）',
        },
        reflection: {
          en: 'Limestone dust cools underfoot as voices echo off the five colonnades. Everyone watches the water’s surface, measuring their chances by who has family strong enough to carry them down the steps—until a quiet voice asks a question that bypasses the water altogether.',
          'zh-Hant': '腳下的石灰岩微涼，人聲在五道柱廊間迴盪。每個人都盯著水面，暗自盤算誰有親友能搶先攙扶自己下階梯——直到一個平靜的聲音響起，問出一個完全繞過池水的問題。',
        },
      },
      twoClaims: {
        cityClaim: {
          en: 'Access to restoration belongs to the swift, the connected, and those who keep within approved Sabbath boundaries.',
          'zh-Hant': '得著復原的機會屬於動作夠快、有人扶持，且嚴格遵守既定安息日界線的人。',
        },
        textAnswer: {
          en: 'Jesus’ spoken word heals the isolated man without touching the pool water, declaring that the Father’s life-giving work continues even on the Sabbath (John 5:8–9, 17).',
          'zh-Hant': '耶穌無須藉助池水，單憑話語醫治無依無靠的人，並宣告父賜生命的工作在安息日仍持續不息（約 5:8–9, 17）。',
        },
        confidence: {
          en: 'Site identification is widely accepted near St. Anne’s, though first-century pool function (miqveh vs. healing shrine) and colonnade dating remain debated.',
          'zh-Hant': '聖安妮教堂一帶遺址定位獲廣泛接受，但第一世紀池體主功能（潔淨池或療癒處）及列柱年代學界仍有討論。',
        },
        sources: [
          {
            author: 'Raymond E. Brown',
            work: 'The Gospel According to John, I–XII (AB 29)',
            pages: 'pp. 206–211',
            notebook: '[NT] John',
          },
          {
            author: 'Urban C. von Wahlde',
            work: 'John, Jesus, and History, Vol. 2 (SBL)',
            pages: 'pp. 155–173',
            notebook: '[NT] John',
          },
        ],
      },
      lighting: {
        hour: 9.5,
        label: { en: 'Morning Light (09:30)', 'zh-Hant': '晨間日光（09:30）' },
      },
      soundscape: 'water',
      verses: [
        {
          verse: 2,
          en: 'Now in Jerusalem by the sheep gate, there is a pool, which is called in Hebrew, “Bethesda,” having five porches.',
          'zh-Hant': '在耶路撒冷，靠近羊門有一個池子，希伯來話叫作畢士大，旁邊有五個廊子；',
          highlight: true,
        },
        {
          verse: 3,
          en: 'In these lay a great multitude of those who were sick, blind, lame, or paralyzed.',
          'zh-Hant': '裡面躺著瞎眼的、瘸腿的、血氣枯乾的許多病人。',
        },
        {
          verse: 5,
          en: 'A certain man was there who had been sick for thirty-eight years.',
          'zh-Hant': '在那裡有一個人，病了三十八年。',
        },
        {
          verse: 6,
          en: 'When Jesus saw him lying there, and knew that he had been sick for a long time, he asked him, “Do you want to be made well?”',
          'zh-Hant': '耶穌看見他躺著，知道他病了許久，就問他說：「你要痊癒嗎？」',
          highlight: true,
        },
        {
          verse: 7,
          en: 'The sick man answered him, “Sir, I have no one to put me into the pool when the water is stirred up, but while I’m coming, another steps down before me.”',
          'zh-Hant': '病人回答說：「先生，水動的時候，沒有人把我放在池子裡；我正去的時候，就有別人比我先下去。」',
        },
        {
          verse: 8,
          en: 'Jesus said to him, “Arise, take up your mat, and walk.”',
          'zh-Hant': '耶穌對他說：「起來，拿你的褥子走吧！」',
          highlight: true,
        },
        {
          verse: 9,
          en: 'Immediately, the man was made well, and took up his mat and walked. Now it was the Sabbath on that day.',
          'zh-Hant': '那人立刻痊癒，就拿起褥子來走了。那天是安息日，',
          highlight: true,
        },
        {
          verse: 17,
          en: 'But Jesus answered them, “My Father is still working, so I am working, too.”',
          'zh-Hant': '耶穌就對他們說：「我父做事直到如今，我也做事。」',
          highlight: true,
        },
      ],
      keyTerms: [
        {
          term: 'πέντε στοάς',
          translit: 'pente stoas',
          gloss: {
            en: 'five porticoes (roofed colonnades)',
            'zh-Hant': '五個廊子（有頂列柱長廊）',
          },
        },
        {
          term: 'ὑγιής',
          translit: 'hygiēs',
          gloss: {
            en: 'whole / made well (repeated 6× in 5:6–15)',
            'zh-Hant': '痊癒／完整（5:6–15 反覆出現六次）',
          },
        },
        {
          term: 'σάββατον',
          translit: 'sabbaton',
          gloss: {
            en: 'Sabbath — pivot from sign to legal controversy',
            'zh-Hant': '安息日——從神蹟轉入爭議的敘事樞紐',
          },
        },
      ],
      of: {
        en: 'John opens with a dense topographical frame—Jerusalem, the Sheep Gate area, five porticoes, and a man disabled for thirty-eight years—yet holds back the decisive twist until verse 9b: “Now it was the Sabbath on that day.” Unlike the water rituals in chapters 2, 4, and 9, the pool water here never heals; Jesus’ bare command (“Arise, take up your mat, and walk”) makes the man whole (hygiēs). This sign pairs structurally with John 9 (another Sabbath healing beside a Jerusalem pool) and launches the escalating conflict over Jesus’ authority to work alongside the Father (5:17). Note that early manuscripts (P66, P75, Sinaiticus, Vaticanus) omit the explanatory gloss about an angel stirring the water (5:3b–4).',
        'zh-Hant': '約翰以極細緻的空間描寫開場——耶路撒冷、羊門旁、五個廊子與病了三十八年的人——卻刻意將關鍵轉折留到第九節後半：「那天是安息日。」與二、四、九章不同，這裡的池水從未發揮醫治作用，使人「痊癒」（hygiēs）的純粹是耶穌的話語（「起來，拿你的褥子走吧！」）。本段與第九章西羅亞池的安息日醫治遙相呼應，並藉「我父做事直到如今，我也做事」（5:17）正式揭開耶穌與耶路撒冷權威之間的衝突。另須留意，最早期的希臘文抄本（P66、P75、西奈抄本、梵蒂岡抄本）並不包含天使攪動池水的註解（5:3b–4）。',
      },
      behind: {
        en: 'Excavations on the White Fathers’ property near St. Anne’s Church, north of the Temple Mount in the Bezetha valley, uncovered a vast trapezoidal twin-basin installation (roughly 49–66 m wide by 95 m long) split by a central dam—an architecture that accounts for “five porticoes” (four outer colonnades plus one across the divider). The Qumran Copper Scroll (3Q15 11.12) refers to a dual-basin site called Bet ’Ešdatayin (“house of the two flowings”), supporting the textual variants Bethesda/Bethzatha. Scholars debate its primary first-century function: many (e.g., von Wahlde, Gibson) view the stepped southern basin as a large public ritual purification pool (miqveh) fed from the northern reservoir, while later Hadrianic layers developed a pagan healing shrine (Asclepeion).',
        'zh-Hant': '聖殿山以北伯賽大溪谷、聖安妮教堂一帶的考古發掘，出土了一座呈梯形、以中央堤壩分隔的巨型雙水池遺址（寬約 49 至 66 米、長約 95 米），恰好構成四周加中央分隔共「五個廊子」的建築形制。死海《銅卷》（3Q15 11.12）提及名為 Bet ’Ešdatayin（「雙流之家」）的雙盆水池，與抄本異文「畢士大／伯賽大」相互印證。學界對其第一世紀的主要用途仍有討論：不少學者（如 von Wahlde、Gibson）認為南池附有台階，原屬大型公眾潔淨池（miqveh），由北側蓄水池供水；至主後二世紀哈德良時期，該處才轉建為異教醫神阿斯克勒庇俄斯神廟（Asclepeion）。',
      },
      inFront: [
        {
          en: 'Standing under these shaded porticoes, why does Jesus ask a man who has waited thirty-eight years, “Do you want to be made well?”—what routines or expectations can become strangely comfortable even when we long for change?',
          'zh-Hant': '站在這片陰涼的廊柱之間，耶穌為何問一個等待了三十八年的人「你要痊癒嗎？」——在渴望改變的同時，有哪些習以為常的依賴或等待，反而成了我們不願放下的安全區？',
        },
        {
          en: 'When healing disrupts the expected order (here, Sabbath rules), how do we tell the difference between protecting sacred rhythms and resisting God’s ongoing work?',
          'zh-Hant': '當醫治與更新打破既有的宗教秩序（如安息日規條）時，我們如何分辨自己是在持守神聖的節律，還是攔阻上帝「直到如今」的工作？',
        },
      ],
      sources: [
        {
          author: 'Raymond E. Brown',
          work: 'The Gospel According to John, I–XII (Anchor Bible 29)',
          pages: 'pp. 206–211',
          notebook: '[NT] John',
          note: {
            en: 'Excavated trapezoidal twin-pool dimensions near St. Anne’s, five porticoes, Copper Scroll 3Q15 dual name, and textual notes on John 5:2.',
            'zh-Hant': '聖安妮教堂雙池尺寸、五廊形制、《銅卷》3Q15 雙數地名與約 5:2 經文鑑別分析。',
          },
        },
        {
          author: 'Margaret Davies',
          work: 'Rhetoric and Reference in the Fourth Gospel (JSNTSup 69)',
          pages: 'pp. 280–281',
          notebook: '[NT] John',
          note: {
            en: 'Critical reassessment flagging John Robinson’s (1985) caution that columns attributed to the 1st-c. porticoes belong to a 5th-c. Byzantine church.',
            'zh-Hant': '批判性重估，提醒學界留意 Robinson（1985）指出部分石柱實屬主後五世紀拜占庭教堂，呈現考古詮釋張力。',
          },
        },
        {
          author: 'Urban C. von Wahlde (in Anderson, Just & Thatcher, eds.)',
          work: 'John, Jesus, and History, Vol. 2: Aspects of Historicity (SBL)',
          pages: 'pp. 155–173 (esp. p. 173 n. 23)',
          notebook: '[NT] John',
          note: {
            en: 'Compares Bethesda’s twin-basin miqveh structure with the newly excavated Pool of Siloam.',
            'zh-Hant': '比較畢士大池與西羅亞池同為第二聖殿時期大型潔淨池（miqveh）的結構與神學意義。',
          },
        },
        {
          author: 'Larry Paul Jones',
          work: 'The Symbol of Water in the Gospel of John (JSNTSup 145)',
          pages: 'pp. 120–125',
          notebook: '[NT] John',
          note: {
            en: 'Text-critical discussion of John 5:3b–4 (omitted in P66, P75, א, B) and narrative role of the pool.',
            'zh-Hant': '探討約 5:3b–4 的抄本省略問題（P66、P75、西奈、梵蒂岡抄本）與池水在敘事中的象徵角色。',
          },
        },
      ],
      furtherReading: [
        {
          author: 'Urban C. von Wahlde',
          work: '“The Pool(s) of Bethesda and the Healing in John 5: A Reappraisal of Research and of the Johannine Text,” Revue Biblique 116',
          pages: 'pp. 111–136 (2009)',
          notebook: '[NT] John (cited in Rainbow)',
        },
        {
          author: 'Shimon Gibson',
          work: '“The Pool of Bethesda in Jerusalem and Jewish Purification Practices of the Second Temple Period,” Proche-Orient Chrétien 55',
          pages: 'pp. 270–293 (2005)',
          notebook: '[NT] John (cited in von Wahlde)',
        },
        {
          author: 'Margaret Barker',
          work: 'King of the Jews: Temple Theology in John’s Gospel',
          pages: 'pp. 388–389',
          notebook: '[NT] John',
        },
        {
          author: 'Marko Marttila',
          work: 'Foreign Nations in the Wisdom of Ben Sira (on Sir 50:2–3 twin pools)',
          pages: 'n. 68 (citing Mulder, pp. 102, 110–115)',
          notebook: '[BG] 2nd Temple Period',
        },
      ],
      precision: 'disputed',
      modelDiscrepancyNote: {
        en: 'Flagged for scholarly review: The 3D model depicts five uniform Corinthian colonnades around two shallow basins (following Avi-Yonah’s Holyland Model and Jeremias 1966). However, Davies (pp. 280–281, citing Robinson 1985) cautions that surviving colonnade columns at St. Anne’s date to a 5th-c. Byzantine church and that the excavated pools were deep; von Wahlde and Gibson further debate how invalids accessed a ritual miqveh versus a later healing shrine.',
        'zh-Hant': '學界與模型差異標記：本 3D 模型依聖地模型與 Jeremias（1966）復原兩座淺池與五道哥林多柱廊；然 Davies（pp. 280–281，引 Robinson 1985）提醒聖安妮遺址現存列柱屬五世紀拜占庭教堂，且原池甚深；von Wahlde 與 Gibson 亦持續討論該處作為潔淨池（miqveh）與後期療癒神廟之功能演變。',
      },
      reviewStatus: 'reviewed',
    },

    // ────────────────────────────────────────────────────────────────────────
    // STOP 2: TEMPLE COURTS, TABERNACLES (JOHN 7:37–39)
    // ────────────────────────────────────────────────────────────────────────
    {
      id: 'tabernacles',
      shortLabel: { en: 'Temple', 'zh-Hant': '聖殿' },
      landmarkId: 'herods-temple',
      title: {
        en: '2. Temple Courts (Tabernacles)',
        'zh-Hant': '2. 聖殿院宇（住棚節）',
      },
      passageRef: {
        en: 'John 7:37–39',
        'zh-Hant': '約翰福音 7:37–39',
      },
      passage: 'JHN.7.37-39',
      // Eye-level 1.68 m above Temple Mount esplanade (esplanadeY = 1.2 m -> y = 2.88 m)
      position: [152.0, 2.88, 42.0],
      lookAt: [38.0, 18.0, 0.0],
      // Harmonized route: south across open esplanade -> Robinson's Arch staircase -> Tyropoeon Pilgrim Street -> Pool of Siloam
      pathToNext: [
        [148.0, 2.88, 125.0],
        [40.0, 2.88, 185.0],
        [-82.0, 2.88, 196.0],
        [-96.0, 2.88, 217.0],
        [-116.0, 2.2, 219.0],
        [-120.0, -14.5, 260.0],
        [-116.0, -29.2, 305.0],
        [-104.0, -37.0, 360.0],
        [-98.0, -47.0, 430.0],
        [-89.0, -52.5, 525.0],
        [-80.0, -58.5, 620.0],
        [-56.0, -67.0, 710.0],
        [-34.0, -89.5, 785.0],
      ],
      expectationPrompt: {
        en: 'Before reading: Look up at the towering gilded sanctuary during the autumn harvest festival. When pilgrims pray for rain and life, where do they expect living water to come from?',
        'zh-Hant': '讀經前先抬頭仰望：正值秋季住棚節，眼前是巍峨鎏金的聖殿。當朝聖群眾為秋雨與生命禱告時，他們期待「活水」從哪裡湧流而出？',
      },
      viewpoint: {
        role: {
          en: 'A festival worshipper holding a lulab branch (Sukkot)',
          'zh-Hant': '手持棕樹與柳枝（lulab）的住棚節朝聖者',
        },
        reflection: {
          en: 'Morning sun strikes the white marble facade as flutes and Hallel psalms rise from the inner courts. When a Galilean teacher stands instead of sitting and cries out over the crowd, the stone altar suddenly feels like a signpost pointing to someone standing in the courtyard.',
          'zh-Hant': '晨光映照潔白的大理石殿面，內院傳來笛聲與哈利詩篇的頌唱。當那位加利利教師一反拉比坐姿、起身向群眾高聲呼喊時，眼前的巨石聖殿彷彿頓時化作指向他本人的路標。',
        },
      },
      lighting: {
        hour: 10.5,
        label: { en: 'Festival Morning (10:30)', 'zh-Hant': '節期上午（10:30）' },
      },
      soundscape: 'crowd',
      verses: [
        {
          verse: 37,
          en: 'Now on the last and greatest day of the feast, Jesus stood and cried out, “If anyone is thirsty, let him come to me and drink!',
          'zh-Hant': '節期的末日，就是最大之日，耶穌站著高聲說：「人若渴了，可以到我這裡來喝。',
          highlight: true,
        },
        {
          verse: 38,
          en: 'He who believes in me, as the Scripture has said, from within him will flow rivers of living water.”',
          'zh-Hant': '信我的人就如經上所說：『從他腹中要流出活水的江河來。』」',
          highlight: true,
        },
        {
          verse: 39,
          en: 'But he said this about the Spirit, which those believing in him were to receive. For the Holy Spirit was not yet given, because Jesus wasn’t yet glorified.',
          'zh-Hant': '耶穌這話是指著信他之人要受聖靈說的。那時還沒有賜下聖靈來，因為耶穌尚未得著榮耀。',
          highlight: true,
        },
      ],
      keyTerms: [
        {
          term: 'ὕδατος ζῶντος',
          translit: 'hydatos zōntos',
          gloss: {
            en: 'living (flowing) water — links back to John 4:10–14',
            'zh-Hant': '活水（流動的泉水）——呼應約 4:10–14',
          },
        },
        {
          term: 'κοιλία',
          translit: 'koilia',
          gloss: {
            en: 'belly / innermost being (Christological vs. believer punctuation)',
            'zh-Hant': '腹中／深處（學界對主詞指耶穌或信徒有兩種斷句）',
          },
        },
        {
          term: 'ἐδοξάσθη',
          translit: 'edoxasthē',
          gloss: {
            en: 'glorified — John’s term for Jesus’ hour on the cross (19:34)',
            'zh-Hant': '得榮耀——約翰指向十架受難與被舉起之時刻（參 19:34）',
          },
        },
      ],
      of: {
        en: 'At the climax of the autumn Feast of Tabernacles (Sukkot), Jesus breaks his seated rabbinic posture, stands up, and cries out (ekraxen) across the crowded courts. Two structural punctuation readings exist for verses 37–38: one links “the one who believes in me” to “let him drink,” making Jesus himself the rock/temple from whose belly (koilia) living water flows—foreshadowing blood and water flowing from his pierced side (19:34) and the breath of the Spirit (20:22). The narrator’s parenthetical aside in verse 39 anchors the metaphor explicitly to the gift of the Spirit, weaving together the Gospel’s water motif from Samaria (4:14) to the cross.',
        'zh-Hant': '在秋季住棚節的高潮，耶穌一反拉比坐著教導的慣例，在擁擠的聖殿院宇中「站著高聲呼喊」（ekraxen）。學界對 37–38 節有兩種著名斷句：多數約翰學者傾向將「信我的人」連於「來喝」，使「從他腹中流出活水江河」的「他」指向耶穌自己——他是新的磐石與新聖殿，預表十架上肋旁流出血與水（19:34）及復活後吹氣賜下聖靈（20:22）。39 節敘事者的旁白直接點明活水即聖靈，將全書從撒瑪利亞井旁（4:14）貫穿至十架的水意象收束於此。',
      },
      behind: {
        en: 'Second Temple Sukkot (the seven-day autumn harvest feast, with an eighth-day assembly in Lev 23:36) was celebrated in Jerusalem as “the Feast” par excellence (Jub. 16:20–27) and remembered Solomon’s Temple dedication (1 Kgs 8:2). According to Mishnah and Tosefta Sukkah (m. Sukkah 4:8–9; t. Sukkah 3:3–16), each morning a priest carried a golden pitcher down to the Gihon/Siloam waters and processed back through the Water Gate while pilgrims waved lulab branches and sang the Hallel (Pss 113–118) and Isa 12:3 (“with joy you will draw water from the wells of salvation”). The water was poured into a silver funnel beside the altar—an acted prayer for winter rain and an eschatological sign of Ezekiel 47:1–7 and Zechariah 14:8, where living waters issue from beneath the Temple.',
        'zh-Hant': '第二聖殿時期的住棚節（秋季七日收穫節，加第八日聖會，利 23:36）在猶太傳統中被尊為「那節期」（《禧年書》16:20–27），亦記念所羅門獻殿（王上 8:2）。據《米示拿》與《托賽夫塔·住棚篇》（m. Sukkah 4:8–9；t. Sukkah 3:3–16），節期每日清晨皆有祭司持金壺赴基訓泉／西羅亞池汲水，群眾手持棕樹與柳枝（lulab），高唱哈利詩篇（詩 113–118）及賽 12:3（「必從救恩的泉源歡然取水」），經水門遊行回祭壇傾倒於銀漏斗中。這項奠水禮既是求秋雨降臨的禱告，也指向結 47:1–7 與亞 14:8 末世活水從聖殿流出的應許。',
      },
      inFront: [
        {
          en: 'Look up at the massive Herodian sanctuary stones rising before you: what does it mean for Jesus to claim that the deepest spiritual thirst is met not by a monument or annual ritual, but by coming to a person?',
          'zh-Hant': '抬頭仰望眼前巍峨的希律聖殿巨石：耶穌宣告人心最深處的乾渴並非由宏偉建築或年度禮儀滿足，而是藉著「到我這裡來喝」，這對今日的信仰實踐帶來什麼挑戰？',
        },
        {
          en: 'John links living water to a Spirit who overflows toward others—where in your life or community is thirst waiting to become a channel of refreshment?',
          'zh-Hant': '約翰將活水連於向外湧流的聖靈——在你當下的生命或群體中，哪一處乾渴正等待轉化為滋潤他人的江河？',
        },
      ],
      sources: [
        {
          author: 'Raymond E. Brown',
          work: 'The Gospel According to John, I–XII (Anchor Bible 29)',
          pages: 'pp. 320–329',
          notebook: '[NT] John',
          note: {
            en: 'Detailed reconstruction of the seven-day Sukkot water-libation procession from Gihon/Siloam through the Water Gate, lulab/ethrog, Hallel, and Ezek 47 / Zech 14 links.',
            'zh-Hant': '詳述住棚節七日自基訓／西羅亞經水門上祭壇的奠水禮、lulab 樹枝、哈利詩篇與結 47／亞 14 背景。',
          },
        },
        {
          author: 'Mary B. Spaulding',
          work: 'Commemorative Identities: Jewish Social Memory and the Johannine Feast of Booths (LNTS 396)',
          pages: 'pp. 40–160',
          notebook: '[NT] John',
          note: {
            en: 'Social Memory analysis of Sukkot, Temple dedication associations, and Jesus as the inaugurated living Temple.',
            'zh-Hant': '運用社會記憶理論剖析住棚節、獻殿傳統，以及耶穌作為新聖殿的身分宣告。',
          },
        },
        {
          author: 'Francisco Lozada Jr. & Tom Thatcher, eds.',
          work: 'New Currents Through John: A Global Perspective (SBL RBS 54)',
          pages: 'pp. 95–96 (citing Alan R. Kerr, 2002, pp. 239–243)',
          notebook: '[NT] John',
          note: {
            en: 'Christological punctuation of John 7:37–38 and its connection to blood and water from Jesus’ side (19:34).',
            'zh-Hant': '分析約 7:37–38 基督論斷句，並連繫至十架肋旁流水（19:34）之聖殿神學。',
          },
        },
        {
          author: 'James L. Kugel',
          work: 'A Walk Through Jubilees: Studies in the Book of Jubilees and the World of Its Creation (JSJSup 156)',
          pages: 'pp. 90, 245–246',
          notebook: '[BG] 2nd Temple Period',
          note: {
            en: 'Second Temple autumn rain expectations, Simhat Beit ha-Sho’evah (“Rejoicing of the Place of Water-Drawing”), and Jub. 16:20–27.',
            'zh-Hant': '考證第二聖殿時期秋雨祈願、「汲水處之歡慶」（Simhat Beit ha-Sho’evah）與《禧年書》16:20–27。',
          },
        },
      ],
      furtherReading: [
        {
          author: 'Larry Paul Jones',
          work: 'The Symbol of Water in the Gospel of John (JSNTSup 145)',
          pages: 'pp. 150–155, 230',
          notebook: '[NT] John',
        },
        {
          author: 'Margaret Barker',
          work: 'King of the Jews: Temple Theology in John’s Gospel',
          pages: 'pp. 254, 438–439',
          notebook: '[NT] John',
        },
        {
          author: 'Reimund Bieringer et al., eds.',
          work: 'The New Testament and Rabbinic Literature (JSJSup 136, on t. Sukkah 3:11)',
          pages: 'ch. 4.1–4.2',
          notebook: '[BG] 2nd Temple Period',
        },
      ],
      precision: 'court-level',
      modelDiscrepancyNote: {
        en: 'Court-level placement: John 7:14, 37 sets this declaration in the Temple precincts (hieron) without naming a specific court; the camera stands on the open esplanade facing the Court of Women and Sanctuary facade. Scholars also debate whether “the last and greatest day” refers to the 7th day (sevenfold altar procession, m. Sukkah 4:5) or the 8th-day solemn assembly (Lev 23:36).',
        'zh-Hant': '院落範圍標註：約 7:14, 37 僅言耶穌在聖殿院宇（hieron）教導，未指明具體院落；本視角立於外邦人院寬闊廣場，正望婦女院與主殿立面。學界對「節期的末日」究指第七日（繞壇七周，m. Sukkah 4:5）或第八日聖會（利 23:36）亦存不同見解。',
      },
      reviewStatus: 'reviewed',
    },

    // ────────────────────────────────────────────────────────────────────────
    // STOP 3: POOL OF SILOAM (JOHN 9:1–11)
    // ────────────────────────────────────────────────────────────────────────
    {
      id: 'siloam',
      shortLabel: { en: 'Siloam', 'zh-Hant': '西羅亞' },
      landmarkId: 'pool-of-siloam',
      title: {
        en: '3. Pool of Siloam',
        'zh-Hant': '3. 西羅亞池',
      },
      passageRef: {
        en: 'John 9:1–11',
        'zh-Hant': '約翰福音 9:1–11',
      },
      passage: 'JHN.9.1-11',
      // Eye-level 1.68 m above Pool of Siloam rim
      position: [-31.9, -91.82, 802.2],
      lookAt: [-31.9, -92.5, 828.0],
      // Harmonized route: ascend Pilgrim Street -> Robinson's Arch staircase -> Temple Esplanade -> Solomon's Colonnade
      pathToNext: [
        [-34.0, -89.5, 785.0],
        [-56.0, -67.0, 710.0],
        [-80.0, -58.5, 620.0],
        [-89.0, -52.5, 525.0],
        [-98.0, -47.0, 430.0],
        [-104.0, -37.0, 360.0],
        [-116.0, -29.2, 305.0],
        [-120.0, -14.5, 260.0],
        [-116.0, 2.2, 219.0],
        [-96.0, 2.88, 217.0],
        [-82.0, 2.88, 196.0],
        [50.0, 2.88, 185.0],
        [156.0, 2.88, 155.0],
        [164.0, 2.88, 45.0],
        [172.0, 2.88, -10.0],
      ],
      expectationPrompt: {
        en: 'Before reading: You have descended nearly 100 vertical meters from the Temple Mount down to the southern tip of the city. Why would Jesus send a blind man all the way down here with mud on his eyes instead of healing him on the spot?',
        'zh-Hant': '讀經前先停步思索：你剛從聖殿山一路下行近百米垂直落差來到城南谷底。耶穌為何不當場醫治瞎子，反而要他眼中塗著泥、長途摸索下到此池洗濯？',
      },
      lighting: {
        hour: 13.5,
        label: { en: 'Midday Sun (13:30)', 'zh-Hant': '午後日光（13:30）' },
      },
      soundscape: 'water',
      verses: [
        {
          verse: 1,
          en: 'As he passed by, he saw a man blind from birth.',
          'zh-Hant': '耶穌過去的時候，看見一個人生來是瞎眼的。',
        },
        {
          verse: 5,
          en: 'While I am in the world, I am the light of the world.”',
          'zh-Hant': '我在世上的時候，是世上的光。」',
          highlight: true,
        },
        {
          verse: 6,
          en: 'When he had said this, he spat on the ground, made mud with the saliva, anointed the blind man’s eyes with the mud,',
          'zh-Hant': '耶穌說了這話，就吐唾沫在地上，用唾沫和泥抹在瞎子的眼睛上，',
        },
        {
          verse: 7,
          en: 'and said to him, “Go, wash in the pool of Siloam” (which means “Sent”). So he went away, washed, and came back seeing.',
          'zh-Hant': '對他說：「你往西羅亞池子裡去洗。」（西羅亞翻出來就是「奉差遣」。）他去一洗，回頭就看見了。',
          highlight: true,
        },
        {
          verse: 11,
          en: 'He answered, “A man called Jesus made mud, anointed my eyes, and said to me, ‘Go to the pool of Siloam and wash.’ So I went away and washed, and I received sight.”',
          'zh-Hant': '他回答說：「有一個人，名叫耶穌，他和泥抹我的眼睛，對我說：『你往西羅亞池子去洗。』我去一洗，就看見了。」',
          highlight: true,
        },
      ],
      keyTerms: [
        {
          term: 'Σιλωάμ (ἀπεσταλμένος)',
          translit: 'Silōam (apestalmenos)',
          gloss: {
            en: 'Siloam — interpreted by John as “Sent” (Hebrew Shiloah)',
            'zh-Hant': '西羅亞——約翰譯作「奉差遣」（希伯來文 Shiloah）',
          },
        },
        {
          term: 'φῶς τοῦ κόσμου',
          translit: 'phōs tou kosmou',
          gloss: {
            en: 'Light of the World — echoes Tabernacles lamp ceremony (8:12)',
            'zh-Hant': '世上的光——延續住棚節燃燈典禮宣告（8:12）',
          },
        },
        {
          term: 'νίψαι',
          translit: 'nipsai',
          gloss: {
            en: 'wash (ritual & physical cleansing)',
            'zh-Hant': '去洗（兼具肉身洗濯與禮儀潔淨意涵）',
          },
        },
      ],
      of: {
        en: 'John 9 unfolds as a dramatic mirror of chapter 5: once again Jesus heals on a Sabbath beside a Jerusalem pool, yet here the healed man grows steadily in insight while his interrogators grow blind (9:39–41). The parenthetical translation in verse 7—“Siloam (which means ‘Sent’)”—is no throwaway gloss. Throughout the Fourth Gospel, Jesus is the One “sent” by the Father; by washing in “Sent,” the blind man experiences a symbolic re-creation (mud fashioned from earth, echoing Gen 2:7) and steps into the light of the one who sent him.',
        'zh-Hant': '約翰福音第九章與第五章構成鮮明鏡像：同樣是安息日在耶路撒冷池畔行醫，但第五章的病人對耶穌一無所知，第九章生來瞎眼的人卻步步看見真相，反襯審問者的靈性失明（9:39–41）。第七節括號中的註解「西羅亞翻出來就是『奉差遣』」絕非閒筆——在全卷約翰福音中，耶穌正是那位受父「差遣」者；以唾沫和泥抹眼呼應創世記塵土造人（創 2:7），盲人在名為「奉差遣」的活水中洗濯，象徵領受新創造與真光。',
      },
      behind: {
        en: 'Until 2004, visitors knew only the small Byzantine pool at the mouth of Hezekiah’s Tunnel (Birkat Silwan). During 2004–2006 salvage excavations just to the south (Birkat al-Hamra), archaeologists Ronny Reich and Eli Shukron uncovered the massive first-century Pool of Siloam: stone-hewn steps interrupted by narrow landings, initially coated in gray plaster containing five coins of Alexander Jannaeus (103–76 BCE) and later paved in ashlar flagstones, bordered by a drained colonnaded plaza. Coins from the First Jewish Revolt (Years 2–4) show it fell out of use after 70 CE. Fed by the intermittent siphonic Gihon Spring—whose fresh gushes continuously rendered the basin ritually “living water”—it was first-century Jerusalem’s largest public miqveh and the southern terminus of the monumental stepped pilgrimage street ascending to the Temple Mount. Sending a blind man (presumed ritually impure from unseen contact) to Siloam restored him socially and religiously as well as physically.',
        'zh-Hant': '在 2004 年以前，世人僅知希西家水道出口處的小型拜占庭時期水池（Birkat Silwan）。2004 至 2006 年間，考古學家 Ronny Reich 與 Eli Shukron 在其南側（Birkat al-Hamra）搶救發掘出宏偉的第一世紀西羅亞池：階梯式石階配窄平台，底層灰泥嵌有五枚亞歷山大·詹納烏斯（主前 103–76 年）錢幣，後期改鋪精琢石板，旁設帶排水溝的列柱廣場，池內淤積層的猶太起義第 2–4 年錢幣證實其於主後 70 年荒廢。此池承接間歇湧流的基訓泉，在律法上具備不斷更新的「活水」潔淨效力，不僅是第一世紀耶路撒冷最大的公眾潔淨池（miqveh），更是直通聖殿山的朝聖階梯大道起點。耶穌差遣生來瞎眼、常被視為無意沾染禮儀不潔的人至此洗濯，兼具肉身醫治與宗教、社會復原的雙重深意。',
      },
      inFront: [
        {
          en: 'Imagine walking blindly down this steep valley street with mud on your eyes before anything has changed: what does it take to trust a word of instruction before you can see the outcome?',
          'zh-Hant': '試想眼中塗著泥、沿這條陡峭的中央谷石階摸索下行，此刻尚未得見光明：在還看不見結果之前，需要怎樣的信任才能邁出順服的腳步？',
        },
        {
          en: 'Notice how the healed man’s understanding of Jesus deepens through hard questioning (from “a man” to “prophet” to “Lord”). How have moments of pushback or scrutiny clarified what you truly see?',
          'zh-Hant': '留意這位盲人對耶穌的認識是在層層盤問中漸漸明朗的（從「一個人」到「先知」再到「主」）。在你生命中，哪些質疑或壓力反而使你看得更清？',
        },
      ],
      sources: [
        {
          author: 'Urban C. von Wahlde',
          work: '“The Pool of Siloam: The Importance of the New Discoveries for Our Understanding of Ritual Immersion in Late Second Temple Judaism and the Gospel of John,” in Anderson, Just & Thatcher, eds., John, Jesus, and History, Vol. 2 (SBL)',
          pages: 'pp. 155–173',
          notebook: '[NT] John',
          note: {
            en: 'Primary archaeological synthesis of the 2004–2006 Reich & Shukron excavations, Jannaeus & Revolt coins, karst siphonic Gihon spring, otzer/miqveh mechanics, and ritual purity significance for John 9.',
            'zh-Hant': '詳盡綜述 2004–2006 年 Reich & Shukron 考古發現、詹納烏斯與起義錢幣、基訓喀斯特間歇泉活水機制，以及對約翰福音九章的歷史與禮儀意義。',
          },
        },
        {
          author: 'Paul N. Anderson',
          work: 'The Riddles of the Fourth Gospel: An Introduction to John',
          pages: 'pp. 203, 247 (see also John, Jesus, and History, Vol. 2, pp. 113, 231)',
          notebook: '[NT] John',
          note: {
            en: 'Assesses how the pre-70 Pool of Siloam discovery confirms Johannine topographical memory and reframes John 9.',
            'zh-Hant': '評估主後 70 年前西羅亞池出土如何印證約翰福音對耶路撒冷地景的第一手記憶。',
          },
        },
        {
          author: 'Raymond E. Brown',
          work: 'The Gospel According to John, I–XII (Anchor Bible 29)',
          pages: 'pp. 372–373',
          notebook: '[NT] John',
          note: {
            en: 'Philological note on Hebrew Shiloah (root šlh / Akkadian šilihtu) and John’s theological etymology “Sent.”',
            'zh-Hant': '語言學考證希伯來文 Shiloah（詞根 šlh／阿卡德語 šilihtu）與約翰「奉差遣」神學詞源。',
          },
        },
        {
          author: 'Lorenzo DiTommaso',
          work: 'The Dead Sea New Jerusalem Text: Contents and Contexts (TSAJ 110)',
          pages: 'p. 188',
          notebook: '[BG] 2nd Temple Period',
          note: {
            en: 'Places Gihon, Hezekiah’s Tunnel, and Siloam within Second Temple Jerusalem’s civic and eschatological water-delivery topos.',
            'zh-Hant': '從第二聖殿文獻脈絡定位基訓泉、希西家水道與西羅亞池在耶路撒冷城市與末世意象中的核心地位。',
          },
        },
      ],
      furtherReading: [
        {
          author: 'Ronny Reich & Eli Shukron',
          work: '“The Shiloah Pool during the Second Temple Period,” Qadmoniot 38 (Hebrew) & New Studies on Jerusalem 10',
          pages: 'Qadmoniot pp. 91–96 (2006); NSJ pp. 137–139 (2004)',
          notebook: '[NT] John (cited in von Wahlde)',
        },
        {
          author: 'Urban C. von Wahlde',
          work: '“Archaeology and John’s Gospel,” in James H. Charlesworth, ed., Jesus and Archaeology (Eerdmans)',
          pages: 'pp. 523–586 (2006)',
          notebook: '[NT] John (cited in Anderson)',
        },
        {
          author: 'Margaret Davies',
          work: 'Rhetoric and Reference in the Fourth Gospel (JSNTSup 69)',
          pages: 'p. 281',
          notebook: '[NT] John',
        },
      ],
      precision: 'named',
      modelDiscrepancyNote: {
        en: 'Archaeological note: The 3D model renders the monumental 68.6 m stepped Herodian basin (Birkat al-Hamra) and its northern colonnade linked directly to the Tyropoeon Pilgrim Street. As von Wahlde (pp. 159–164) notes, two pools functioned together here—the smaller northern tunnel-mouth basin (otzer) feeding the large southern miqveh—and scholars continue to discuss which basin supplied the Tabernacles water libation.',
        'zh-Hant': '考古備註：本 3D 模型重現了長 68.6 米的希律時期階梯大池（Birkat al-Hamra）與北側柱廊，並銜接中央谷朝聖大道。誠如 von Wahlde（pp. 159–164）指出，此處原由北側水道口小池（otzer）與南側大型潔淨池（miqveh）協同運作，學界對住棚節奠水究竟取自北池或南池仍有進一步探討。',
      },
      reviewStatus: 'reviewed',
    },

    // ────────────────────────────────────────────────────────────────────────
    // STOP 4: SOLOMON'S COLONNADE (JOHN 10:22–39)
    // ────────────────────────────────────────────────────────────────────────
    {
      id: 'solomons-colonnade',
      shortLabel: { en: 'Solomon', 'zh-Hant': '所羅門廊' },
      landmarkId: 'solomons-porch',
      title: {
        en: '4. Solomon’s Colonnade',
        'zh-Hant': '4. 所羅門廊',
      },
      passageRef: {
        en: 'John 10:22–39 (Selected)',
        'zh-Hant': '約翰福音 10:22–39（節選）',
      },
      passage: 'JHN.10.22-39',
      // Eye-level 1.68 m above esplanade, clear of East Portico columns, looking west toward Sanctuary
      position: [176.0, 2.88, -60.0],
      lookAt: [35.0, 17.0, 0.0],
      expectationPrompt: {
        en: 'Before reading: It is winter during Hanukkah (the Feast of Dedication), commemorating the cleansing of the stone altar. When crowds surround Jesus under this eastern colonnade asking if he is the Messiah, what kind of rededication are they expecting?',
        'zh-Hant': '讀經前先思索：此刻是冬季修殿節（光明節），記念石頭祭壇被潔淨重獻。當群眾在東側柱廊圍住耶穌追問他是否為基督時，他們期待的「重新奉獻」是什麼？',
      },
      lighting: {
        hour: 15.5,
        label: { en: 'Winter Afternoon (15:30)', 'zh-Hant': '冬日午後（15:30）' },
      },
      soundscape: 'colonnade',
      verses: [
        {
          verse: 22,
          en: 'It was the Feast of the Dedication at Jerusalem.',
          'zh-Hant': '在耶路撒冷有修殿節，是冬天的時候。',
          highlight: true,
        },
        {
          verse: 23,
          en: 'It was winter, and Jesus was walking in the temple, in Solomon’s porch.',
          'zh-Hant': '耶穌在殿裡所羅門的廊下行走。',
          highlight: true,
        },
        {
          verse: 24,
          en: 'The Jews therefore came around him and said to him, “How long will you hold us in suspense? If you are the Christ, tell us plainly.”',
          'zh-Hant': '猶太人圍著他，說：「你叫我們猶疑不定到幾時呢？你若是基督，就明明地告訴我們。」',
        },
        {
          verse: 27,
          en: 'My sheep hear my voice, and I know them, and they follow me.',
          'zh-Hant': '我的羊聽我的聲音，我也認識他們，他們也跟著我。',
        },
        {
          verse: 30,
          en: 'I and the Father are one.”',
          'zh-Hant': '我與父原為一。」',
          highlight: true,
        },
        {
          verse: 36,
          en: 'do you say of him whom the Father sanctified and sent into the world, ‘You blaspheme,’ because I said, ‘I am the Son of God’?',
          'zh-Hant': '父所分別為聖、又差到世間來的，他自稱是神的兒子，你們還向他說『你說僭妄的話』嗎？',
          highlight: true,
        },
        {
          verse: 38,
          en: 'But if I do them, though you don’t believe me, believe the works, that you may know and believe that the Father is in me, and I in the Father.”',
          'zh-Hant': '我若行了，你們縱然不信我，也當信這些事，叫你們又知道又明白父在我裡面，我也在父裡面。」',
        },
      ],
      keyTerms: [
        {
          term: 'τὰ ἐγκαίνια',
          translit: 'ta enkainia',
          gloss: {
            en: 'Feast of Dedication / Renewal (Hanukkah, 25 Chislev)',
            'zh-Hant': '修殿節／更新節（光明節，基斯流月廿五日）',
          },
        },
        {
          term: 'στοᾷ τοῦ Σολομῶνος',
          translit: 'stoa tou Solomōnos',
          gloss: {
            en: 'Solomon’s Colonnade — eastern double portico',
            'zh-Hant': '所羅門廊——聖殿山東緣雙排大理石柱廊',
          },
        },
        {
          term: 'ἡγίασεν',
          translit: 'hēgiasen',
          gloss: {
            en: 'consecrated / sanctified (echoing Num 7:1 altar dedication)',
            'zh-Hant': '分別為聖／祝聖（呼應民 7:1 帳幕與祭壇之祝聖）',
          },
        },
      ],
      of: {
        en: 'John 10:22–39 brings Jesus’ public Temple ministry to a winter climax. Set during the Feast of Dedication (Enkainia, “Renewal”), the scene resumes the Good Shepherd imagery from 10:1–21 as opponents surround Jesus in the colonnade and demand a plain messianic declaration. Jesus’ reply moves from his works to a breathtaking unity formula (“I and the Father are one,” 10:30) and then reinterprets the festival itself: rather than a stone altar reconsecrated after desecration, Jesus is the one whom the Father has “consecrated (hēgiasen) and sent into the world” (10:36). When they try to arrest him, he withdraws across the Jordan (10:40), forming an inclusio with John 1:28.',
        'zh-Hant': '約翰福音 10:22–39 將耶穌在聖殿的公開事奉推向冬日高潮。場景設於修殿節（Enkainia，意為「更新」），承接前文好牧人的比喻（10:1–21），反對者在柱廊下圍住耶穌，要求他明說自己是否為基督。耶穌先以自己所行之工回應，繼而說出震撼全場的「我與父原為一」（10:30），並重新詮釋修殿節的核心：真正的祝聖不再只是石頭祭壇的重獻，而是父所「分別為聖（hēgiasen）、又差到世間來」的那一位（10:36）。當眾人再次圖謀拿他時，耶穌退到約旦河外（10:40），與 1:28 形成首尾呼應。',
      },
      behind: {
        en: 'Hanukkah (25 Chislev, late November/December) commemorated Judas Maccabeus’s cleansing and rededication of the Temple altar in 164 BCE after Antiochus IV Epiphanes’ profanation (1 Macc 4:41–61; 2 Macc 10:1–8; Josephus, Ant. 12.325 calls it the “Festival of Lights”). Architecturally, Josephus (War 5.184–185, 190–192; Ant. 15.396–401, 20.221) describes the outer Temple court—the “agora of Israel”—as framed by 30-cubit-wide double porticoes of 25-cubit monolithic white marble columns roofed with paneled cedar. The eastern portico, popularly linked to Solomon’s First Temple foundations above the steep Kidron Valley, had a solid outer east wall facing the Judean desert and stood open toward the Temple court—making it the natural winter shelter from biting east winds.',
        'zh-Hant': '修殿節（基斯流月廿五日，約公曆十一月底至十二月）記念主前 164 年猶大·馬加比驅逐安提阿古四世勢力後潔淨並重獻祭壇（《馬加比一書》4:41–61；《馬加比二書》10:1–8；約瑟夫《猶太古史》12.325 稱之為「光明節」）。建築方面，約瑟夫（《猶太戰記》5.184–192；《猶太古史》15.396–401, 20.221）記載聖殿外院——以色列的公共廣場（agora）——由寬三十肘、高二十五肘的單體白大理石雙排柱廊環繞，上覆鑲板香柏木頂。東側柱廊因座落於俯瞰汲淪溪谷的古牆基上而相傳為所羅門所建；其東側實牆擋住猶大曠野吹來的冬日寒風，內側敞開面向聖殿，正是冬季講論與行走的天然避風之所。',
      },
      inFront: [
        {
          en: 'Pause beneath these eastern columns looking across the sunlit esplanade toward the Sanctuary: when life feels wintry and voices around you press for quick labels, what keeps you anchored to the Shepherd’s voice?',
          'zh-Hant': '佇立在東側列柱之下，隔著廣場遙望聖殿主殿：當生命彷彿步入寒冬、四周的聲音催促你給出倉促的標籤或表態時，什麼使你仍能認出並跟隨牧人的聲音？',
        },
        {
          en: 'At the Feast of Dedication, Jesus points away from stone walls to a consecrated life sent into the world—what would “rededication” look like in your own ordinary spaces this week?',
          'zh-Hant': '在修殿節裡，耶穌將目光從石造殿宇轉向「被分別為聖、差入世界」的生命——這週在你的日常場域中，「重新奉獻」會是什麼模樣？',
        },
      ],
      sources: [
        {
          author: 'Raymond E. Brown',
          work: 'The Gospel According to John, I–XII (Anchor Bible 29)',
          pages: 'pp. 402–406',
          notebook: '[NT] John',
          note: {
            en: 'Historical background of Hanukkah (25 Chislev, 164 BCE), LXX Enkainia usage, Josephus references for Solomon’s Portico, and why its closed east wall sheltered against December desert winds.',
            'zh-Hant': '詳解修殿節歷史、七十士譯本 Enkainia 用法、約瑟夫對所羅門廊的記載，以及東牆阻擋冬季東風的地理實況。',
          },
        },
        {
          author: 'Joshua Schwartz & Yehoshua Peleg',
          work: '“Are the ‘Halachic Temple Mount’ and the ‘Outer Court’ of Josephus One and the Same?” in Studies in Josephus and the Varieties of Ancient Judaism',
          pages: 'pp. 217–218',
          notebook: '[BG] 2nd Temple Period',
          note: {
            en: 'Analyzes Josephus’s measurements of the double porticoes (30 cubits wide, 25 cubits high) and Talmudic parallels (b. Sukkah 45a).',
            'zh-Hant': '考證約瑟夫所記雙排柱廊尺度（寬 30 肘、高 25 肘）及《巴比倫塔木德》（b. Sukkah 45a）平行記載。',
          },
        },
        {
          author: 'Martin Hengel & Anna Maria Schwemer',
          work: 'Paul Between Damascus and Antioch: The Unknown Years (Westminster John Knox)',
          pages: 'ch. on Jerusalem / Temple Outer Court',
          notebook: '[BG] NT Geographical Context',
          note: {
            en: 'Characterizes the outer Temple court as the “agora of Israel” and locates Solomon’s Hall on the eastern side dropping sharply to the Kidron Valley.',
            'zh-Hant': '將聖殿外院定位為「以色列的廣場（agora）」，並指出所羅門廊東臨陡峭汲淪溪谷的空間特徵。',
          },
        },
        {
          author: 'Mary B. Spaulding',
          work: 'Commemorative Identities: Jewish Social Memory and the Johannine Feast of Booths (LNTS 396)',
          pages: 'nn. 193–194 (citing VanderKam 1990, pp. 205–213; Keener 1:822; Coloe p. 153; Bauckham pp. 106–107)',
          notebook: '[NT] John',
          note: {
            en: 'Distinguishes enkainia (consecration of things/altar) from hēgiasen (consecration of a person, Jn 10:36) and links to the Hanukkah Torah reading Num 7:1.',
            'zh-Hant': '辨析 enkainia（獻祭壇／器物）與 hēgiasen（分別為聖之人，約 10:36）的語意區別，並連繫修殿節妥拉讀經民 7:1。',
          },
        },
      ],
      furtherReading: [
        {
          author: 'James C. VanderKam',
          work: '“John 10 and the Feast of the Dedication,” in Of Scribes and Scrolls (cited in Lozada & Thatcher, New Currents Through John)',
          pages: 'pp. 203–214 (1990)',
          notebook: '[NT] John',
        },
        {
          author: 'Jason von Ehrenkrook',
          work: 'Sculpting Idolatry in Flavian Rome: (An)Iconic Rhetoric in the Writings of Flavius Josephus',
          pages: 'on B.J. 5.190–191 vs. A.J. 15.412–416',
          notebook: '[BG] 2nd Temple Period',
        },
        {
          author: 'Margaret Davies',
          work: 'Rhetoric and Reference in the Fourth Gospel (JSNTSup 69)',
          pages: 'pp. 270–272, 281',
          notebook: '[NT] John',
        },
        {
          author: 'Troels Engberg-Pedersen',
          work: 'John and Philosophy: A New Reading of the Fourth Gospel',
          pages: 'p. 206 (on John 10:22–39 continuity with 10:1–21)',
          notebook: '[NT] John',
        },
      ],
      precision: 'named',
      modelDiscrepancyNote: {
        en: 'Spatial nuance: Both Josephus (Ant. 20.221) and the 3D model place Solomon’s Colonnade along the eastern perimeter of the outer Temple Mount (hieron). Commentators note a nuance between John 10:23 (“in the temple, in Solomon’s porch”) and Acts 3:11 (standing just outside the inner sanctuary gates), reflecting the distinction between the entire precinct (hieron) and the sanctuary building (naos).',
        'zh-Hant': '空間細微辨析：約瑟夫（《猶太古史》20.221）與本 3D 模型皆將所羅門廊置於聖殿山外院東牆。註釋家提醒讀者留意約 10:23（「在殿裡所羅門廊下」）與徒 3:11（出內院門後在所羅門廊）之間的細微差別，反映希臘文 hieron（整個聖殿院區）與 naos（主殿建築）的區分。',
      },
      reviewStatus: 'reviewed',
    },
  ],
};
