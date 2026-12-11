import { Walk } from './types';

/**
 * Walkable Commentary — Book of Acts (6 Stops).
 * Grounded in the project owner's Gemini Notebooks ([NT] Acts, [BG] NT Geographical Context,
 * [BG] 2nd Temple Period) and verified Rabbinic texts retrieved via Sefaria (Mishnah Middot,
 * Mishnah Sanhedrin, Mishnah Kelim). Scripture texts use public-domain editions:
 * World English Bible (WEB) and Chinese Union Version (和合本, 1919).
 */
export const ACTS_WALK: Walk = {
  id: 'acts',
  shortTitle: {
    en: 'Acts (6 Stops)',
    'zh-Hant': '使徒行傳（六站）',
  },
  title: {
    en: 'Thresholds & Witness: A Walk in Acts',
    'zh-Hant': '門檻與見證：使徒行傳步行註釋',
  },
  subtitle: {
    en: 'Six Jerusalem stops from Pentecost to Paul’s arrest (Acts 2, 3, 4, 21–22), examining thresholds of access, authority, and witness.',
    'zh-Hant': '沿第一世紀耶路撒冷六個實景站點，從五旬節到保羅被捕（徒 2, 3, 4, 21–22），默想門檻、權柄與見證。',
  },
  scriptureNotice: {
    en: 'Scripture: World English Bible (WEB, public domain) & Chinese Union Version (和合本 1919, public domain).',
    'zh-Hant': '經文採用公版譯本：World English Bible（WEB）與和合本（1919）。',
  },
  stops: [
    // ────────────────────────────────────────────────────────────────────────
    // STOP 1: SOUTHERN STEPS (ACTS 2:1–41)
    // ────────────────────────────────────────────────────────────────────────
    {
      id: 'acts-southern-steps',
      shortLabel: { en: 'S. Steps', 'zh-Hant': '南側台階' },
      landmarkId: 'southern-gates',
      title: {
        en: '1. Southern Steps & Ritual Baths',
        'zh-Hant': '1. 南側台階與潔淨池',
      },
      passageRef: {
        en: 'Acts 2:1–41 (Selected)',
        'zh-Hant': '使徒行傳 2:1–41（節選）',
      },
      passage: 'ACT.2.1-41',
      // Eye-level on the paved Southern Approach Plaza facing the Huldah Double Gate & 65 m stairs
      position: [5.0, -21.78, 283.0],
      lookAt: [5.0, -4.0, 245.0],
      // Harmonized route: west along Ophel plaza -> Robinson's Arch staircase -> Temple Esplanade -> Beautiful Gate
      pathToNext: [
        [-45.0, -25.2, 295.0],
        [-116.0, -29.2, 305.0],
        [-120.0, -14.5, 260.0],
        [-116.0, 2.2, 219.0],
        [-96.0, 2.88, 217.0],
        [-82.0, 2.88, 196.0],
        [45.0, 2.88, 182.0],
        [150.0, 2.88, 130.0],
        [154.0, 2.88, 65.0],
      ],
      expectationPrompt: {
        en: 'Before reading: Stand at the foot of these 65-meter-wide limestone stairs leading up to the Temple Mount, surrounded by dozens of ritual immersion pools. When pilgrims from every nation gather here at Pentecost, what unites them—and what divides them?',
        'zh-Hant': '讀經前先駐足觀察：你正站在寬達 65 米的聖殿南側大台階腳下，四周遍布數十座潔淨浸池。五旬節期間來自天下各國的朝聖者雲集於此，什麼使他們相聚，又有哪些語言與身分的界線仍在其中？',
      },
      viewpoint: {
        role: {
          en: 'A Diaspora pilgrim from Asia Minor ascending for Shavuot (c. AD 30)',
          'zh-Hant': '五旬節上耶路撒冷朝聖的散居猶太人（約主後 30 年）',
        },
        reflection: {
          en: 'Alternating narrow and wide stone treads slow every footstep toward the Double Gate. Around the immersion pools, Aramaic, Greek, Latin, and Parthian blend into a festival hum—until Galilean voices cut through the air and every listener hears God’s mighty deeds in their own mother tongue.',
          'zh-Hant': '寬窄交替的石階讓每一步走向雙門的腳步都慢了下來。潔淨池畔充斥著亞蘭語、希臘語、拉丁語與帕提亞語的節期喧嘩——直到加利利人的聲音劃破空氣，每個人竟都聽見自己鄉談講論神的大作為。',
        },
      },
      twoClaims: {
        cityClaim: {
          en: 'Pilgrims must ascend Jerusalem’s monumental stairs and pass through regulated purity thresholds to draw near to God’s center.',
          'zh-Hant': '朝聖者必須登上耶路撒冷宏偉石階、經過層層潔淨禮儀的門檻，方能接近上帝的中心。',
        },
        textAnswer: {
          en: 'At Pentecost, God’s Spirit pours out upon all flesh and speaks in every native tongue, turning the festival crowd itself into the reconstituted eschatological people of God (Acts 2:6–11, 17, 41).',
          'zh-Hant': '五旬節時，上帝的靈澆灌凡有血氣的，並以萬國鄉談宣講救恩，使節期群眾成為末世重聚的上帝子民（徒 2:6–11, 17, 41）。',
        },
        confidence: {
          en: 'Acts 2 does not name the exact outdoor venue; the Southern Steps and Ophel miqva’ot are a widely discussed scholarly proposal for how 3,000 could gather and be baptized in one day.',
          'zh-Hant': '徒 2 章並未指明戶外聚會的確切地點；南側台階與俄斐勒潔淨池群是學界為解釋三千人聚集與同日受洗所提出的重要推論。',
        },
        sources: [
          {
            author: 'Craig S. Keener',
            work: 'Acts: An Exegetical Commentary, Vol. 1',
            pages: 'p. 842',
            notebook: '[NT] Acts',
          },
          {
            author: 'Lee I. Levine',
            work: 'Jerusalem: Portrait of the City in the Second Temple Period',
            pages: 'ch. 6 (Fig. 96)',
            notebook: '[BG] NT Geographical Context',
          },
        ],
      },
      lighting: {
        hour: 9.0,
        label: { en: 'Third Hour — Morning (09:00)', 'zh-Hant': '巳初——清晨九時（09:00）' },
      },
      soundscape: 'crowd',
      verses: [
        {
          verse: 1,
          en: 'Now when the day of Pentecost had come, they were all with one accord in one place.',
          'zh-Hant': '五旬節到了，門徒都聚集在一處。',
          highlight: true,
        },
        {
          verse: 6,
          en: 'When this sound was heard, the multitude came together and were bewildered, because everyone heard them speaking in his own language.',
          'zh-Hant': '這聲音一響，眾人都來聚集，各人聽見門徒用眾人的鄉談說話，就甚納悶；',
          highlight: true,
        },
        {
          verse: 11,
          en: 'Cretans and Arabians: we hear them speaking in our languages the mighty works of God!”',
          'zh-Hant': '革哩底和阿拉伯人，都聽見他們用我們的鄉談，講說神的大作為。」',
        },
        {
          verse: 17,
          en: '“It will be in the last days, says God, that I will pour out my Spirit on all flesh.”',
          'zh-Hant': '「神說：在末後的日子，我要將我的靈澆灌凡有血氣的。」',
          highlight: true,
        },
        {
          verse: 38,
          en: 'Peter said to them, “Repent, and be baptized, every one of you, in the name of Jesus Christ for the forgiveness of sins, and you will receive the gift of the Holy Spirit.”',
          'zh-Hant': '彼得說：「你們各人要悔改，奉耶穌基督的名受洗，叫你們的罪得赦，就必領受所賜的聖靈；」',
          highlight: true,
        },
        {
          verse: 41,
          en: 'Then those who gladly received his word were baptized. There were added that day about three thousand souls.',
          'zh-Hant': '於是領受他話的人就受了洗。那一天，門徒約添了三千人，',
        },
      ],
      keyTerms: [
        {
          term: 'πεντηκοστή',
          translit: 'pentēkostē',
          gloss: {
            en: 'Pentecost (Shavuot, Feast of Weeks — 50 days after Passover)',
            'zh-Hant': '五旬節（七七節，逾越節後第五十日）',
          },
        },
        {
          term: 'ἰδίᾳ διαλέκτῳ',
          translit: 'idia dialektō',
          gloss: {
            en: 'in one’s own native language / dialect (reversing Babel)',
            'zh-Hant': '各人的鄉談／母語（逆轉巴別塔的語言分散）',
          },
        },
        {
          term: 'τὰ μεγαλεῖα τοῦ θεοῦ',
          translit: 'ta megaleia tou theou',
          gloss: {
            en: 'the mighty deeds of God (LXX exodus/deliverance idiom)',
            'zh-Hant': '神的大作為（七十士譯本出埃及與拯救用語）',
          },
        },
      ],
      of: {
        en: 'Luke opens Acts 2 with the solemn fulfillment formula (“when the day of Pentecost was being fulfilled,” echoing Luke 9:51) and frames the nations list of 2:9–11 against Genesis 10–11, signaling a reversal of Babel’s scattering. By inserting “in the last days” (from Isa 2:1) into Joel’s prophecy (Acts 2:17), Peter announces that the eschatological era of the Spirit has arrived. A festival crowd divided by geography and tongue hears one unified proclamation of the risen Messiah, culminating in repentance and the baptism of about three thousand.',
        'zh-Hant': '路加以莊重的應驗句式開啟第二章（「五旬節的日子將要滿了」，呼應路 9:51），並將 2:9–11 的萬國名單對照創世記十至十一章，宣告巴別塔分散的逆轉。彼得引用約珥書時加上「在末後的日子」（參賽 2:1），標誌聖靈的末世時代已然揭幕。來自四方的節期群眾各以母語聽見同一信息，最終以悔改並約三千人受洗作為高潮。',
      },
      behind: {
        en: 'While Acts 2 mentions a “house” (2:2) without naming the public square where the multitude gathered, the monumental Southern Steps (65 m wide, 30 alternating narrow/wide treads leading to the Huldah Double Gate) and the dense cluster of Herodian ritual immersion baths (miqva’ot) excavated across the Ophel directly below are a leading scholarly proposal for accommodating a crowd of thousands and immediate immersion. Mishnah Middot 1:3 and 2:2 confirm that the two southern Huldah Gates served as the primary public entrance and exit for pilgrims ascending the Temple Mount, while Josephus and Second Temple Jewish traditions (e.g., Jubilees 1:1; 6:1) increasingly linked Shavuot with Sinai’s covenant and theophany.',
        'zh-Hant': '徒 2 章雖提及「屋子」（2:2），卻未指名群眾聚集的戶外廣場。聖殿山南側寬 65 米、採寬窄交替踏階設計的三十級大台階（通往戶勒大雙門），以及台階下方俄斐勒區密集出土的數十座希律時期潔淨浸池（miqva’ot），成為學界解釋數千人聚集與同日受洗的主要推論場址。《米示拿·尺寸篇》（m. Mid. 1:3, 2:2）記載南牆兩座戶勒大門是朝聖者進出聖殿山的主要通道；同時，第二聖殿文獻（如《禧年書》1:1, 6:1）已開始將五旬節與西奈山頒布律法的神聖顯現相連。',
      },
      inFront: [
        {
          en: 'Look across these wide stone steps where thousands of footsteps converged: what changes when the good news speaks into people’s own languages rather than demanding they first adopt an insider dialect?',
          'zh-Hant': '望向這片曾承載萬千朝聖腳步的寬闊石階：當福音主動以人們熟悉的語言發聲，而非要求外人先學會圈內術語時，教會與世界的相遇會出現怎樣的改變？',
        },
        {
          en: 'Pentecost does not erase cultural differences—Parthians, Medes, and Cretans remain distinct—yet unites them around one message. How does your community hold unity and diversity together?',
          'zh-Hant': '五旬節並未抹除文化差異——帕提亞人、瑪代人與革哩底人依然各有鄉談——卻在同一信息中合一。你所處的群體如何同時承載合一與多元？',
        },
      ],
      sources: [
        {
          author: 'Craig S. Keener',
          work: 'Acts: An Exegetical Commentary, Vol. 1',
          pages: 'p. 842',
          notebook: '[NT] Acts',
          note: {
            en: 'Connects Acts 2:9–11 to Josephus’s Table of Nations (Ant. 1.122–147) and Gen 10–11 Babel reversal.',
            'zh-Hant': '剖析徒 2:9–11 與約瑟夫萬國表（《古史》1.122–147）及創 10–11 巴別塔逆轉的關聯。',
          },
        },
        {
          author: 'David W. Pao',
          work: 'Acts and the Isaianic New Exodus (WUNT 2/130)',
          pages: 'p. 131 & n. 79',
          notebook: '[NT] Acts',
          note: {
            en: 'Examines the eschatological Spirit community, Isa 2:1 insertion in Acts 2:17, and Sinai traditions.',
            'zh-Hant': '探討聖靈的末世群體、徒 2:17 引入賽 2:1「在末後的日子」以及西奈山傳統。',
          },
        },
        {
          author: 'Lee I. Levine',
          work: 'Jerusalem: Portrait of the City in the Second Temple Period',
          pages: 'ch. 6 (Fig. 96)',
          notebook: '[BG] NT Geographical Context',
          note: {
            en: 'Documents the extraordinary concentration of pre-70 miqva’ot around the Jerusalem Temple approaches.',
            'zh-Hant': '記錄主後 70 年前耶路撒冷聖殿周邊密集分布的潔淨池群及其純潔禮儀功能。',
          },
        },
        {
          author: 'Mishnah Middot (via Sefaria)',
          work: 'Mishnah Middot 1:3; 2:2',
          pages: 'm. Mid. 1:3, 2:2',
          notebook: 'Sefaria Rabbinic Corpus',
          note: {
            en: 'Two Huldah Gates on the south served for entrance and exit; pilgrims entered on the right and circulated counterclockwise.',
            'zh-Hant': '記載南牆兩座戶勒大門供朝聖者進出，並規定入殿右行、出殿左行的動線秩序。',
          },
        },
      ],
      furtherReading: [
        {
          author: 'Mikeal C. Parsons & Heidi J. Hornik',
          work: '“Philological and Performative Perspectives,” in Reading Acts Today',
          pages: 'p. 139 (citing Jub. 1:1; 6:1; b. Pes. 68b)',
          notebook: '[NT] Acts',
        },
        {
          author: 'Robert C. Tannehill',
          work: 'The Narrative Unity of Luke-Acts, Vol. 2: The Acts of the Apostles',
          pages: 'on Acts 2:1 fulfillment formula',
          notebook: '[NT] Acts',
        },
      ],
      precision: 'disputed',
      modelDiscrepancyNote: {
        en: 'Certainty note: Acts 2 does not name the Southern Steps as the venue of Peter’s sermon; the steps and adjacent Ophel miqva’ot are a historical-geographical proposal explaining how a festival crowd of 3,000 could gather and immerse.',
        'zh-Hant': '精準度標註：使徒行傳二章並未點名彼得講道的確切廣場；南側台階與鄰近俄斐勒潔淨池群屬歷史地理推論，用以說明三千節期群眾如何聚集並就地受洗。',
      },
      reviewStatus: 'reviewed',
    },

    // ────────────────────────────────────────────────────────────────────────
    // STOP 2: BEAUTIFUL GATE (ACTS 3:1–10)
    // ────────────────────────────────────────────────────────────────────────
    {
      id: 'acts-beautiful-gate',
      shortLabel: { en: 'Beautiful Gate', 'zh-Hant': '美門' },
      landmarkId: 'court-of-women',
      title: {
        en: '2. The Beautiful Gate',
        'zh-Hant': '2. 聖殿美門',
      },
      passageRef: {
        en: 'Acts 3:1–10',
        'zh-Hant': '使徒行傳 3:1–10',
      },
      passage: 'ACT.3.1-10',
      // Eye-level on the Temple Mount esplanade facing the eastern entrance to the Court of Women & Nicanor Gate
      position: [152.0, 2.88, 0.0],
      lookAt: [80.0, 12.0, 0.0],
      // Harmonized route: short open esplanade walk northeast to Solomon's Colonnade
      pathToNext: [
        [164.0, 2.88, -28.0],
      ],
      expectationPrompt: {
        en: 'Before reading: You are facing the monumental eastern gateway into the Temple’s inner courts at the afternoon hour of prayer. A man lame from birth is laid daily right at this threshold to ask for coins. What is the most he—or the passing worshippers—expect to happen today?',
        'zh-Hant': '讀經前先停步觀察：酉初禱告的時候，你正對著通往聖殿內院的宏偉東門。一個生來瘸腿的人天天被抬到這道門檻外求賙濟。他自己和往來的敬拜者，今天最多期待什麼事發生？',
      },
      viewpoint: {
        role: {
          en: 'A regular worshipper arriving for the ninth-hour Tamid prayer',
          'zh-Hant': '酉初前來獻晚祭禱告的敬拜者',
        },
        reflection: {
          en: 'Afternoon light blazes off the burnished Corinthian bronze doors towering above the steps. You reach into your belt for a small copper coin—the familiar choreography of almsgiving at the threshold—when the beggar you have walked past for years suddenly leaps upright and crosses the threshold ahead of you.',
          'zh-Hant': '午後陽光在階梯上方閃耀的哥林多銅門上反射出金光。你下意識伸手探向腰袋找一枚小銅錢——門檻前早已習以為常的施捨節奏——豈料多年來總是擦身而過的乞丐，竟猛然跳起來，搶先跨過門檻進了殿。',
        },
      },
      twoClaims: {
        cityClaim: {
          en: 'Monumental bronze gates display civic splendor while quietly sorting who belongs inside the worshipping courts and who remains outside asking for charity.',
          'zh-Hant': '輝煌的巨型銅門彰顯聖殿的榮耀，同時無聲劃分出誰能進入敬拜院宇、誰只能留在門檻外乞討。',
        },
        textAnswer: {
          en: 'In the name of Jesus Christ of Nazareth, the man kept at the threshold receives neither silver nor gold, but full restoration—walking, leaping, and entering the Temple praising God (Acts 3:6–8).',
          'zh-Hant': '奉拿撒勒人耶穌基督的名，被隔在門檻外的人所得的不是金銀，而是全然的復原——走著、跳著，親自進殿讚美神（徒 3:6–8）。',
        },
        confidence: {
          en: 'Disputed gate identification: neither Josephus nor the Mishnah uses the exact title “Beautiful Gate”; Nicanor’s Corinthian-bronze gate is the leading proposal, alongside the Shushan (Eastern) Gate and the southern Double Gate.',
          'zh-Hant': '城門指認存有爭議：約瑟夫與《米示拿》皆未出現「美門」此一專名；學界多數傾向指哥林多銅製的尼加諾爾門，另有主張指東牆書珊門或南牆雙門。',
        },
        sources: [
          {
            author: 'Craig S. Keener',
            work: 'Acts: An Exegetical Commentary, Vol. 2',
            pages: 'pp. 1048–1050',
            notebook: '[NT] Acts',
          },
          {
            author: 'Hans Conzelmann',
            work: 'Acts of the Apostles (Hermeneia)',
            pages: 'pp. 25–26 (Excursus: The "Beautiful Gate")',
            notebook: '[NT] Acts',
          },
        ],
      },
      lighting: {
        hour: 15.0,
        label: { en: 'Ninth Hour — Prayer (15:00)', 'zh-Hant': '申初／酉初——下午三時（15:00）' },
      },
      soundscape: 'crowd',
      verses: [
        {
          verse: 1,
          en: 'Peter and John were going up into the temple at the hour of prayer, the ninth hour.',
          'zh-Hant': '申初禱告的時候，彼得、約翰上聖殿去。',
        },
        {
          verse: 2,
          en: 'A certain man who was lame from his mother’s womb was being carried, whom they laid daily at the door of the temple which is called Beautiful, to ask gifts for the needy of those who entered into the temple.',
          'zh-Hant': '有一個人，生來是瘸腿的，天天被人抬來，放在殿的一個門口，那門名叫美門，要求進殿的人賙濟。',
          highlight: true,
        },
        {
          verse: 6,
          en: 'But Peter said, “I have no silver or gold, but what I have, that I give you. In the name of Jesus Christ of Nazareth, get up and walk!”',
          'zh-Hant': '彼得說：「金銀我都沒有，只把我所有的給你：我奉拿撒勒人耶穌基督的名，叫你起來行走！」',
          highlight: true,
        },
        {
          verse: 8,
          en: 'Leaping up, he stood, and began to walk. He entered with them into the temple, walking, leaping, and praising God.',
          'zh-Hant': '就跳起來，站著，又行走，同他們進了殿，走著，跳著，讚美神。',
          highlight: true,
        },
      ],
      keyTerms: [
        {
          term: 'θύραν τὴν λεγομένην Ὡραίαν',
          translit: 'thyran tēn legomenēn Hōraian',
          gloss: {
            en: 'the gate called “Beautiful” (Vulgate Latin: aurea -> “Golden”)',
            'zh-Hant': '名叫「美」的門（拉丁武加大譯本音近譯作 aurea「金門」）',
          },
        },
        {
          term: 'ἐξαλλόμενος',
          translit: 'exallomenos',
          gloss: {
            en: 'leaping up — echoes Isa 35:6 (“then the lame man will leap like a deer”)',
            'zh-Hant': '跳起來——呼應賽 35:6「那時瘸子必跳躍像鹿」',
          },
        },
      ],
      of: {
        en: 'Luke’s first apostolic healing mirrors Jesus’ own ministry (cf. Luke 5:17–26) and fulfills Isaiah 35:6 (“the lame shall leap like a deer”). Crucially, the narrative centers on a threshold: the man has been placed daily “at the door” (3:2), unable to cross into full communal worship, yet once raised in Jesus’ name he does not merely walk away—he enters the Temple with Peter and John, walking, leaping, and praising God (3:8). Repeating “temple” three times in 3:2–3 anchors the miracle in Jerusalem’s sacred center.',
        'zh-Hant': '路加筆下使徒行的第一個醫治神蹟，直接呼應耶穌的醫治（參路 5:17–26）並應驗賽 35:6「瘸子必跳躍像鹿」的末世應許。敘事的核心聚焦於「門檻」：這人天天被放在門口（3:2），被隔絕於群體敬拜之外；然而奉耶穌之名起來後，他並非轉身離去，而是同彼得、約翰走著、跳著進入聖殿讚美神（3:8）。3:2–3 連用三次「殿」，將此神蹟牢牢定錨於耶路撒冷的聖殿中心。',
      },
      behind: {
        en: 'Ancient Jewish sources (Josephus and the Mishnah) never use the exact label “Beautiful Gate” (Hōraia), making its identification one of Jerusalem topography’s classic scholarly debates. Most modern commentators favor the Nicanor Gate on the east side of the inner courts: Josephus (War 5.201, 204) marvels that its 35-foot Corinthian bronze doors outshone gates plated in silver and gold, and Mishnah Middot 1:4 and 2:3 confirm that Nicanor’s bronze gate stood on the east and was left ungilded because of its miraculous luster. Alternative proposals include the Shushan Gate on the outer eastern wall (later called the “Golden Gate” after Jerome’s Latin aurea) and the southern Huldah Double Gate (favored by Ritmeyer for its heavy pilgrim traffic).',
        'zh-Hant': '猶太古籍（約瑟夫與《米示拿》）均未記載「美門」（Hōraia）之稱，使其確切位置成為耶路撒冷地形學的著名爭論。多數當代學者傾向指內院東側的尼加諾爾門：約瑟夫（《猶太戰記》5.201, 204）讚嘆其高約 35 呎的哥林多青銅巨門比包金鍍銀之門更為華美，《米示拿·尺寸篇》（m. Mid. 1:4, 2:3）亦載明尼加諾爾門位於東側，因神蹟顯現而保留銅面未改包金。其他學界提議包括外牆東側的書珊門（耶柔米拉丁譯本音譯為 aurea 而衍生後世「金門」之名），以及 Ritmeyer 因朝聖人潮考量而推舉的南牆戶勒大雙門。',
      },
      inFront: [
        {
          en: 'Standing before this gleaming gateway, who are the people our communities routinely help at the threshold without ever imagining them walking inside beside us?',
          'zh-Hant': '佇立在這座輝煌的聖殿門前：在我們的群體裡，有哪些人常在門檻外領受善意或賙濟，我們卻從未想像過他們能與我們並肩走入其中？',
        },
      ],
      sources: [
        {
          author: 'Craig S. Keener',
          work: 'Acts: An Exegetical Commentary, Vol. 2',
          pages: 'pp. 1048–1050',
          notebook: '[NT] Acts',
          note: {
            en: 'Weighs Shushan Gate, Southern/Huldah Gate, and Nicanor Gate (Jos. War 5.201, 204; m. Mid. 1:4; 2:6).',
            'zh-Hant': '全面比較書珊門、南門與尼加諾爾門三派說法，並詳引約瑟夫與《米示拿》證據。',
          },
        },
        {
          author: 'Hans Conzelmann',
          work: 'Acts of the Apostles (Hermeneia)',
          pages: 'pp. 25–26 (Excursus)',
          notebook: '[NT] Acts',
          note: {
            en: 'Documents that “Beautiful Gate” does not appear in Josephus or Mishnah and evaluates Nicanor vs. Susa Gate.',
            'zh-Hant': '指出約瑟夫與《米示拿》皆無「美門」之名，並分析尼加諾爾門與書珊門的考證難題。',
          },
        },
        {
          author: 'Leen & Kathleen Ritmeyer',
          work: 'Jerusalem: The Temple Mount (Carta)',
          pages: 'pp. 29, 116',
          notebook: '[BG] NT Geographical Context',
          note: {
            en: 'Explains the 15 semicircular steps to Nicanor Gate, the Vulgate oraia/aurea shift, and the Double Gate proposal.',
            'zh-Hant': '解說通往尼加諾爾門的十五級半圓台階、拉丁文 oraia/aurea 音變，並提出雙門的可能。',
          },
        },
        {
          author: 'Mishnah Middot (via Sefaria)',
          work: 'Mishnah Middot 1:4; 2:3',
          pages: 'm. Mid. 1:4, 2:3',
          notebook: 'Sefaria Rabbinic Corpus',
          note: {
            en: 'Locates the Gate of Nicanor on the east of the courtyard and explains why its bronze doors were not replaced with gold.',
            'zh-Hant': '明載尼加諾爾門位於聖殿院落東側，並記其青銅門因神蹟而未換作金門。',
          },
        },
      ],
      furtherReading: [
        {
          author: 'R. Steven Notley',
          work: 'Jerusalem: City of the Great King (Carta)',
          pages: 'pp. 56, 89 (Nicanor Gate & 15 steps)',
          notebook: '[BG] NT Geographical Context',
        },
      ],
      precision: 'disputed',
      modelDiscrepancyNote: {
        en: 'Disputed gate identification: The camera faces the eastern entrance to the Court of the Women (aligned with the bronze Nicanor Gate immediately behind it), while acknowledging scholarly proposals for the outer Shushan Gate and southern Double Gate.',
        'zh-Hant': '城門爭議標註：本視角面向婦女院東門（後方即為哥林多銅製尼加諾爾門），同時並陳學界對外東牆書珊門及南牆雙門的討論。',
      },
      reviewStatus: 'reviewed',
    },

    // ────────────────────────────────────────────────────────────────────────
    // STOP 3: SOLOMON'S COLONNADE (ACTS 3:11–26)
    // ────────────────────────────────────────────────────────────────────────
    {
      id: 'acts-solomons-colonnade',
      shortLabel: { en: 'Solomon', 'zh-Hant': '所羅門廊' },
      landmarkId: 'solomons-porch',
      title: {
        en: '3. Solomon’s Colonnade',
        'zh-Hant': '3. 所羅門廊',
      },
      passageRef: {
        en: 'Acts 3:11–26 (Selected)',
        'zh-Hant': '使徒行傳 3:11–26（節選）',
      },
      passage: 'ACT.3.11-26',
      // Reuses the exact John 10 Solomon's Colonnade viewpoint on the eastern portico
      position: [176.0, 2.88, -60.0],
      lookAt: [35.0, 17.0, 0.0],
      // Harmonized route: south across esplanade -> Robinson's Arch staircase -> Western Wall Street north -> Council Chamber
      pathToNext: [
        [162.0, 2.88, 10.0],
        [150.0, 2.88, 125.0],
        [40.0, 2.88, 185.0],
        [-82.0, 2.88, 196.0],
        [-96.0, 2.88, 217.0],
        [-116.0, 2.2, 219.0],
        [-120.0, -14.5, 260.0],
        [-120.0, -29.2, 304.0],
        [-138.0, -28.0, 285.0],
        [-138.0, -21.5, 180.0],
        [-136.0, -17.0, 128.0],
      ],
      expectationPrompt: {
        en: 'Before reading: Crowds rush together under this shaded eastern colonnade—the very portico where Jesus walked in John 10—staring at Peter and John as miracle-workers. How do you expect the apostles to respond to sudden public admiration?',
        'zh-Hant': '讀經前先停步觀察：群眾紛紛跑到這道陰涼的東側柱廊（正是約翰福音十章耶穌行走的所羅門廊），定睛看著剛行神蹟的彼得和約翰。面對突如其來的眾人驚嘆，你期待使徒會如何回應？',
      },
      viewpoint: {
        role: {
          en: 'A bystander running from the courtyard toward the eastern pillars',
          'zh-Hant': '從聖殿院落奔向東側柱廊的目擊群眾',
        },
        reflection: {
          en: 'Double rows of towering marble columns frame the afternoon shadows as the crowd presses in around the healed man clinging to Peter and John. Every eye fixes on the two Galileans—until Peter waves the spotlight straight off himself and points to the Jesus Jerusalem had handed over.',
          'zh-Hant': '雙排高聳的大理石柱投下午後長影，眾人團團圍住拉著彼得、約翰不放的痊癒者。所有目光都聚焦在兩位加利利人身上——直到彼得揮手把焦點從自己身上移開，直指耶路撒冷曾交出去的那位耶穌。',
        },
      },
      twoClaims: {
        cityClaim: {
          en: 'In a public colonnade shaped by Greco-Roman honor culture, dramatic power brings prestige and status to the wonder-worker who commands the crowd.',
          'zh-Hant': '在重視榮譽與聲望的公共柱廊文化中，驚人的能力理應為掌控群眾的行神蹟者贏得尊榮與地位。',
        },
        textAnswer: {
          en: 'Peter immediately refuses personal credit (“not by our own power or godliness”) and attributes the healing entirely to faith in the name of the risen Jesus (Acts 3:12, 16).',
          'zh-Hant': '彼得當場拒絕把功勞歸給自己（「不是憑著自己的能力和虔誠」），將醫治全然歸因於信靠復活耶穌的名（徒 3:12, 16）。',
        },
        confidence: {
          en: 'Named in both Acts (3:11; 5:12) and John (10:23) and independently described by Josephus along the eastern Temple Mount wall.',
          'zh-Hant': '使徒行傳（3:11; 5:12）與約翰福音（10:23）雙重明載，並獲約瑟夫對聖殿山東牆柱廊的獨立記載印證。',
        },
        sources: [
          {
            author: 'Craig S. Keener',
            work: 'Acts: An Exegetical Commentary, Vol. 2',
            pages: 'pp. 1074–1075',
            notebook: '[NT] Acts',
          },
          {
            author: 'Mishnah Middot (via Sefaria)',
            work: 'Mishnah Middot 2:1',
            pages: 'm. Mid. 2:1',
            notebook: 'Sefaria Rabbinic Corpus',
          },
        ],
      },
      lighting: {
        hour: 15.5,
        label: { en: 'Late Afternoon Shade (15:30)', 'zh-Hant': '午後柱廊長影（15:30）' },
      },
      soundscape: 'colonnade',
      verses: [
        {
          verse: 11,
          en: 'As the lame man who was healed held on to Peter and John, all the people ran together to them in the porch that is called Solomon’s, greatly wondering.',
          'zh-Hant': '那人正在稱為所羅門的廊下，拉著彼得、約翰；眾百姓一齊跑到他們那裡，很覺希奇。',
          highlight: true,
        },
        {
          verse: 12,
          en: 'When Peter saw it, he responded to the people, “You men of Israel, why do you marvel at this? Why do you fasten your eyes on us, as though by our own power or godliness we had made him walk?',
          'zh-Hant': '彼得看見，就對百姓說：「以色列人哪，為什麼把這事當作希奇呢？為什麼定睛看我們，以為我們憑自己的能力和虔誠使這人行走呢？',
          highlight: true,
        },
        {
          verse: 15,
          en: 'and killed the Prince of life, whom God raised from the dead, to which we are witnesses.',
          'zh-Hant': '你們殺了那生命的主，神卻叫他從死裡復活了；我們都是為這事作見證。',
        },
        {
          verse: 16,
          en: 'By faith in his name, his name has made this man strong, whom you see and know. Yes, the faith which is through him has given him this perfect soundness in the presence of you all.',
          'zh-Hant': '我們因信他的名，他的名便叫你們所看見所認識的這人健壯了；正是他所賜的信心，叫這人在你們眾人面前全然好了。」',
          highlight: true,
        },
      ],
      keyTerms: [
        {
          term: 'στοᾷ τῇ καλουμένῃ Σολομῶντος',
          translit: 'stoa tē kaloumenē Solomōntos',
          gloss: {
            en: 'the portico called Solomon’s (eastern double colonnade)',
            'zh-Hant': '稱為所羅門的廊（東側雙排大理石柱廊）',
          },
        },
        {
          term: 'ἀρχηγὸς τῆς ζωῆς',
          translit: 'archēgos tēs zōēs',
          gloss: {
            en: 'Author / Pioneer / Prince of life (3:15)',
            'zh-Hant': '生命的主／創始者／先鋒（3:15）',
          },
        },
        {
          term: 'ὁλοκληρίαν',
          translit: 'holoklērian',
          gloss: {
            en: 'complete wholeness / soundness (3:16)',
            'zh-Hant': '全然完好／整全（3:16）',
          },
        },
      ],
      of: {
        en: 'Standing in the very colonnade where Jesus taught in John 10:23, Peter uses the crowd’s astonishment (thambos) to redirect all attention away from the apostles. The healing is not a display of private piety or magical power (3:12), but the active presence of the risen “Author of life” (3:15) whose name restores complete wholeness (holoklēria, 3:16). Notice the pastoral urgency: Peter frames his hearers’ past rejection as done in ignorance (3:17) and opens the door to “times of refreshing” (3:19–20).',
        'zh-Hant': '身處約翰福音 10:23 耶穌曾教導的同一道柱廊，彼得趁著群眾驚奇（thambos）聚集之際，立刻將所有目光從使徒身上移開。這場醫治並非個人虔誠或奇異法力的展示（3:12），而是復活的「生命之主」（3:15）藉其名所賜的全然完好（holoklēria，3:16）。彼得更以牧者心腸指出眾人先前是出於不知（3:17），向他們敞開迎向「安舒的日子」（3:19–20）的悔改之門。',
      },
      behind: {
        en: 'Independently attested by John 10:23 and Acts 3:11; 5:12, Solomon’s Portico was the double-row marble colonnade running along the eastern wall of the outer Temple court above the steep Kidron Valley. Josephus (War 5.184–185; Ant. 20.221) notes that its pre-Herodian eastern retaining masonry was popularly attributed to Solomon, builder of the First Temple. Like Greek civic stoas used by philosophers and public speakers across the Mediterranean, this shaded outdoor hall offered shelter from sun and wind and became the early Jerusalem believers’ primary public gathering space (Acts 5:12).',
        'zh-Hant': '所羅門廊同時見於約翰福音 10:23 與使徒行傳 3:11、5:12，是沿聖殿山外院東牆、俯瞰陡峭汲淪溪谷的雙排大理石柱廊。約瑟夫（《猶太戰記》5.184–185；《猶太古史》20.221）指出，東牆保留了前希律時期的古砌石，民間相傳為建造第一聖殿的所羅門所留。正如地中海各地供哲人講論的希臘式列柱長廊（stoa），此處既可遮陽避風，也成為耶路撒冷初期教會公開聚集與見證的主要場域（徒 5:12）。',
      },
      inFront: [
        {
          en: 'When something good happens through your work or service and people fasten their eyes on you, what practices help you redirect credit honestly—like Peter under Solomon’s columns?',
          'zh-Hant': '當美好改變透過你的服事或努力發生、眾人把目光定睛在你身上時，有哪些操練能幫助你像所羅門廊下的彼得一樣，誠實地把榮耀指向源頭？',
        },
      ],
      sources: [
        {
          author: 'Craig S. Keener',
          work: 'Acts: An Exegetical Commentary, Vol. 2',
          pages: 'pp. 1074–1075',
          notebook: '[NT] Acts',
          note: {
            en: 'Details the two-row eastern colonnade, pre-Herodian masonry attributed to Solomon (Jos. War 5.184–185; Ant. 20.221), and independent attestation with John 10:23.',
            'zh-Hant': '詳述雙排東側柱廊、歸於所羅門的前希律古牆基，以及與約 10:23 互相印證的歷史傳統。',
          },
        },
        {
          author: 'R. Steven Notley',
          work: 'Jerusalem: City of the Great King (Carta)',
          pages: 'pp. 56, 89',
          notebook: '[BG] NT Geographical Context',
          note: {
            en: 'Contextualizes the eastern portico within the Herodian Temple Mount complex.',
            'zh-Hant': '將東側柱廊置於希律聖殿山整體建築格局中加以定位。',
          },
        },
        {
          author: 'Mishnah Middot (via Sefaria)',
          work: 'Mishnah Middot 2:1',
          pages: 'm. Mid. 2:1',
          notebook: 'Sefaria Rabbinic Corpus',
          note: {
            en: 'Records the Temple Mount’s open-space proportions, with the eastern margin second largest after the south.',
            'zh-Hant': '記載聖殿山四周廣場比例，東側空地僅次於南側，適於大批群眾聚集。',
          },
        },
      ],
      furtherReading: [
        {
          author: 'Martin Hengel',
          work: '“Geography of Palestine” (cited in Keener, Vol. 2)',
          pages: 'p. 37',
          notebook: '[NT] Acts',
        },
      ],
      precision: 'named',
      modelDiscrepancyNote: {
        en: 'Location continuity: This stop intentionally reuses the exact John 10:23 eastern colonnade viewpoint so readers can experience how the early church continued teaching in the same public Temple space where Jesus walked.',
        'zh-Hant': '空間延續設計：本站刻意沿用約翰福音 10:23 的所羅門廊同一視角，讓讀者親身感受初期教會就在耶穌曾行走教導的同一片聖殿柱廊下繼續作見證。',
      },
      reviewStatus: 'reviewed',
    },

    // ────────────────────────────────────────────────────────────────────────
    // STOP 4: COUNCIL HEARING (ACTS 4:1–22)
    // ────────────────────────────────────────────────────────────────────────
    {
      id: 'acts-council-hearing',
      shortLabel: { en: 'Council', 'zh-Hant': '公會審訊' },
      landmarkId: 'council-chamber',
      title: {
        en: '4. The Council Hearing',
        'zh-Hant': '4. 公會審訊',
      },
      passageRef: {
        en: 'Acts 4:1–22 (Selected)',
        'zh-Hant': '使徒行傳 4:1–22（節選）',
      },
      passage: 'ACT.4.1-22',
      // Eye-level on the approach east of the Council Chamber (Bouleuterion / Xystus) podium
      position: [-116.0, -14.38, 100.4],
      lookAt: [-138.8, -8.5, 100.4],
      // Harmonized route: Western Wall Street south -> Robinson's Arch staircase -> Temple Esplanade -> Soreg Barrier
      pathToNext: [
        [-136.0, -17.0, 128.0],
        [-138.0, -21.5, 180.0],
        [-138.0, -28.0, 285.0],
        [-120.0, -29.2, 304.0],
        [-120.0, -14.5, 260.0],
        [-116.0, 2.2, 219.0],
        [-96.0, 2.88, 217.0],
        [-82.0, 2.88, 196.0],
        [40.0, 2.88, 182.0],
        [145.0, 2.88, 125.0],
      ],
      expectationPrompt: {
        en: 'Before reading: It is the morning after arrest. You stand before the civic Council Chamber (Bouleuterion) just west of the Temple Mount, where Jerusalem’s rulers, elders, and high-priestly aristocracy summon two uneducated Galilean fishermen. What outcome does sheer institutional power predict?',
        'zh-Hant': '讀經前先停步思索：被拘留的隔天清晨，你站在聖殿山西側的議事公會堂前，耶路撒冷的官府、長老與大祭司貴族正提審兩名沒有學問的加利利漁夫。單看制度與權力懸殊，你預期這場審訊會如何收場？',
      },
      viewpoint: {
        role: {
          en: 'A scribe watching the morning assembly convene',
          'zh-Hant': '清晨列席公會旁聽的文士',
        },
        reflection: {
          en: 'Morning air still feels cool in the Tyropoeon shadow beneath Wilson’s Arch. Inside the council semicircle sit Annas, Caiaphas, and the priestly elders—men accustomed to silence when they speak. Instead, two fishermen answer with philosophical boldness (parrhēsia), while the healed man stands beside them leaving no room for denial.',
          'zh-Hant': '威爾遜拱門下的中央谷清晨仍帶涼意。議事堂內坐著亞那、該亞法與祭司長老——他們習慣一開口全場便肅靜無聲。不料兩位漁夫竟以哲人般的膽量（parrhēsia）侃侃而談，身旁站著那位剛得醫治的人，令公會無從駁斥。',
        },
      },
      twoClaims: {
        cityClaim: {
          en: 'Jerusalem’s governing council holds recognized authority to regulate public teaching and silence disruptive speech in the Temple.',
          'zh-Hant': '耶路撒冷最高公會握有合法管治權柄，足以規範聖殿內的公開教導並禁止引起騷動的言論。',
        },
        textAnswer: {
          en: 'The apostles acknowledge the court’s jurisdiction yet place obedience to God above human prohibition: “We cannot help speaking about the things which we saw and heard” (Acts 4:19–20).',
          'zh-Hant': '使徒並未訴諸暴力反抗，卻將順服神置於人的禁令之上：「我們所看見所聽見的，不能不說」（徒 4:19–20）。',
        },
        confidence: {
          en: 'Disputed meeting chamber location: Rabbinic sources place the Great Sanhedrin in the Chamber of Hewn Stone (Lishkat ha-Gazit) on the Temple Mount’s southern inner court, while Josephus (War 5.144) places the civic Council House (Bouleuterion) near the Xystus west of the Temple Mount.',
          'zh-Hant': '開會地點學界存議：拉比文獻記大公會坐落於聖殿內院南側「鑿石廳」（Lishkat ha-Gazit），約瑟夫（《猶太戰記》5.144）則記議事會堂（Bouleuterion）位於聖殿山西側鄰近希斯托廣場與大橋之處。',
        },
        sources: [
          {
            author: 'Craig S. Keener',
            work: 'Acts: An Exegetical Commentary, Vol. 2',
            pages: 'pp. 1139–1141',
            notebook: '[NT] Acts',
          },
          {
            author: 'Mishnah Middot & Mishnah Sanhedrin (via Sefaria)',
            work: 'Mishnah Middot 5:4; Mishnah Sanhedrin 11:2',
            pages: 'm. Mid. 5:4; m. Sanh. 11:2',
            notebook: 'Sefaria Rabbinic Corpus',
          },
        ],
      },
      lighting: {
        hour: 8.5,
        label: { en: 'Next Morning (08:30)', 'zh-Hant': '次日清晨（08:30）' },
      },
      soundscape: 'chamber',
      verses: [
        {
          verse: 5,
          en: 'In the morning, their rulers, elders, and scribes were gathered together in Jerusalem.',
          'zh-Hant': '第二天，官府、長老和文士在耶路撒冷聚會，',
        },
        {
          verse: 7,
          en: 'When they had stood them in the middle of them, they inquired, “By what power, or in what name, have you done this?”',
          'zh-Hant': '叫使徒站在當中，就問他們說：「你們用什麼能力，奉誰的名做這事呢？」',
          highlight: true,
        },
        {
          verse: 11,
          en: 'He is ‘the stone which was regarded as worthless by you, the builders, which has become the head of the corner.’',
          'zh-Hant': '他是你們匠人所棄的石頭，已成了房角的頭塊石頭。',
          highlight: true,
        },
        {
          verse: 13,
          en: 'Now when they saw the boldness of Peter and John, and had perceived that they were unlearned and ignorant men, they marveled. They recognized that they had been with Jesus.',
          'zh-Hant': '他們見彼得、約翰的膽量，又看出他們原是沒有學問的小民，就希奇，認明他們是跟過耶穌的；',
          highlight: true,
        },
        {
          verse: 19,
          en: 'But Peter and John answered them, “Whether it is right in the sight of God to listen to you rather than to God, judge for yourselves,',
          'zh-Hant': '彼得、約翰說：「聽從你們，不聽從神，這在神面前合理不合理，你們自己酌量吧！',
          highlight: true,
        },
        {
          verse: 20,
          en: 'for we cannot help speaking about the things which we saw and heard.”',
          'zh-Hant': '我們所看見所聽見的，不能不說。」',
          highlight: true,
        },
      ],
      keyTerms: [
        {
          term: 'συνέδριον',
          translit: 'synedrion',
          gloss: {
            en: 'Sanhedrin / ruling council (civic boulē, 4:15)',
            'zh-Hant': '公會／最高議事會（相當於城邦議會 boulē，4:15）',
          },
        },
        {
          term: 'παρρησία',
          translit: 'parrhēsia',
          gloss: {
            en: 'bold, frank public speech — prized Greco-Roman virtue (4:13)',
            'zh-Hant': '放膽直言——希羅文化所推崇的哲人與公民美德（4:13）',
          },
        },
        {
          term: 'ἀγράμματοι καὶ ἰδιῶται',
          translit: 'agrammatoi kai idiōtai',
          gloss: {
            en: 'untrained in formal scribal schools / laypersons (4:13)',
            'zh-Hant': '未受正規文士訓練的平民百姓（4:13）',
          },
        },
      ],
      of: {
        en: 'Arrested at evening and held overnight, Peter and John face Jerusalem’s highest tribunal—the same high-priestly circle that questioned Jesus (Luke 22:66). The court’s question (“By what power or name?” 4:7) echoes the Temple authority challenge of Luke 20:2, and Peter replies with the exact Psalm 118:22 cornerstone text Jesus used against them (Luke 20:17). What stuns the council is the apostles’ parrhēsia (boldness of speech, 4:13): when authority forbids speaking in Jesus’ name (4:18), witnesses respectfully appeal to a higher tribunal—obedience to God.',
        'zh-Hant': '彼得與約翰傍晚被捕收押一夜，次日早晨面對耶路撒冷最高公會——正是曾審訊耶穌的大祭司核心圈（路 22:66）。公會質問「用什麼能力、奉誰的名」（4:7），呼應路 20:2 在聖殿對耶穌權柄的詰難；彼得亦以耶穌曾引用的詩 118:22「匠人所棄的房角石」作答（路 20:17）。令公會震驚的是使徒的「膽量」（parrhēsia，4:13）：當權柄明令禁止奉耶穌之名講論（4:18），見證人平靜卻堅定地訴諸更高的權威——聽從神。',
      },
      behind: {
        en: 'Scholars debate where Jerusalem’s Sanhedrin (synedrion / boulē) convened in the first century. Rabbinic tradition (Mishnah Middot 5:4; Mishnah Sanhedrin 11:2) locates the Great Sanhedrin in the Chamber of Hewn Stone (Lishkat ha-Gazit) on the southern side of the Temple’s inner courtyard, with two lower courts at the Temple Mount gate and courtyard entrance—and later notes a move to the Royal Stoa / markets (b. Avodah Zarah 8b). First-century evidence from Josephus (War 5.144), however, places the civic Council House (Bouleuterion) just west of the Temple Mount beside the Xystus and the Wilson’s Arch bridge—accessible to both Jewish rulers and, later in Acts 23:10, Roman troops without violating inner-court purity. Our 3D model depicts both Lishkat ha-Gazit inside the inner court and the Bouleuterion here.',
        'zh-Hant': '第一世紀耶路撒冷公會（synedrion / boulē）究竟在何處開會，學界並存兩種主要考證。拉比傳統（《米示拿·尺寸篇》5:4；《公會篇》11:2）記載大公會坐落於聖殿內院南側的「鑿石廳」（Lishkat ha-Gazit），另在聖殿山入口與內院入口設兩處下級法庭（《塔木德》亦言後期遷往市場／皇家柱廊）。然而第一世紀的約瑟夫（《猶太戰記》5.144）指出城邦議事會堂（Bouleuterion）位於聖殿山西側、緊鄰希斯托廣場與威爾遜大橋之處——此址亦與徒 23:10 羅馬兵丁能直接介入帶走保羅而不觸犯內院潔淨律相符。本 3D 模型同時呈現內院鑿石廳與此處的議事會堂。',
      },
      inFront: [
        {
          en: 'When institutional pressure asks you to stay quiet about what you have genuinely seen and heard, how do you distinguish courageous, respectful witness from mere stubbornness?',
          'zh-Hant': '當體制或群體壓力要求你對親眼所見、親耳所聞的真相保持緘默時，你如何分辨出於敬畏神的「放膽見證」與單純的意氣之爭？',
        },
      ],
      sources: [
        {
          author: 'Craig S. Keener',
          work: 'Acts: An Exegetical Commentary, Vol. 2',
          pages: 'pp. 1139–1141',
          notebook: '[NT] Acts',
          note: {
            en: 'Compares Jerusalem’s Sanhedrin/boulē with Mediterranean civic senates and weighs Chamber of Hewn Stone vs. Josephus War 5.144.',
            'zh-Hant': '將耶路撒冷公會對照地中海城邦議會，並並陳鑿石廳與約瑟夫《戰記》5.144 議事會堂之位置考證。',
          },
        },
        {
          author: 'Steve Mason',
          work: 'Josephus, Judea, and Christian Origins',
          pages: 'p. 356',
          notebook: '[BG] 2nd Temple Period',
          note: {
            en: 'Analyzes Acts 4:7–15 temple-based authorities, Ps 118:22, philosophical parrhēsia, and the synedrion chamber.',
            'zh-Hant': '分析徒 4:7–15 聖殿當權者的盤問、詩 118:22 引用、哲人美德 parrhēsia 與議事廳空間。',
          },
        },
        {
          author: 'Mishnah Middot & Mishnah Sanhedrin (via Sefaria)',
          work: 'Mishnah Middot 5:4; Mishnah Sanhedrin 11:2',
          pages: 'm. Mid. 5:4; m. Sanh. 11:2',
          notebook: 'Sefaria Rabbinic Corpus',
          note: {
            en: 'Describes the three Jerusalem courts culminating in the Great Sanhedrin seated in the Chamber of Hewn Stone (Lishkat ha-Gazit).',
            'zh-Hant': '詳載耶路撒冷三級法庭，最高大公會設於內院南側鑿石廳（Lishkat ha-Gazit）。',
          },
        },
      ],
      furtherReading: [
        {
          author: 'Craig S. Keener',
          work: 'Acts: An Exegetical Commentary, Vol. 3 (on Acts 22:30 / 23:10)',
          pages: 'on Royal Porch / Xystus proximity to Antonia',
          notebook: '[NT] Acts',
        },
      ],
      precision: 'disputed',
      modelDiscrepancyNote: {
        en: 'Disputed chamber location: The camera stands outside the Holyland Model’s Bouleuterion / Xystus Council Chamber (Josephus War 5.144), while the inner Temple court in this 3D model also includes the traditional Chamber of Hewn Stone (Lishkat ha-Gazit, m. Mid. 5:4).',
        'zh-Hant': '會議地點爭議標註：本視角立於聖地模型所復原的西側議事會堂（約瑟夫《戰記》5.144）；同時本 3D 模型的聖殿內院南側亦建有拉比傳統的「鑿石廳」（m. Mid. 5:4）。',
      },
      reviewStatus: 'reviewed',
    },

    // ────────────────────────────────────────────────────────────────────────
    // STOP 5: TEMPLE BARRIER / SOREG (ACTS 21:27–36; COMPARE EPH 2:14)
    // ────────────────────────────────────────────────────────────────────────
    {
      id: 'acts-temple-barrier',
      shortLabel: { en: 'Barrier', 'zh-Hant': '聖殿隔牆' },
      landmarkId: 'herods-temple',
      title: {
        en: '5. The Temple Barrier (Soreg)',
        'zh-Hant': '5. 聖殿隔牆（外邦人禁界）',
      },
      passageRef: {
        en: 'Acts 21:27–36 (cf. Eph 2:14)',
        'zh-Hant': '使徒行傳 21:27–36（參 弗 2:14）',
      },
      passage: 'ACT.21.27-36',
      // Eye-level just outside the SE corner of the Soreg stone balustrade, facing the balustrade & inner court wall
      position: [150.0, 2.88, 62.0],
      lookAt: [95.0, 6.5, 20.0],
      // Harmonized route: open esplanade north around the east & north of Soreg -> Antonia Fortress garrison stairs
      pathToNext: [
        [156.0, 2.88, 0.0],
        [152.0, 2.88, -75.0],
        [90.0, 2.88, -110.0],
        [10.0, 2.88, -135.0],
        [-31.5, 2.88, -175.0],
      ],
      expectationPrompt: {
        en: 'Before reading: Just ahead of you stands a low stone latticework balustrade (the soreg) bearing Greek and Latin warning tablets threatening death to any foreigner who crosses. When rumor spreads that Paul brought a Gentile friend past this line, how quickly can fear turn sacred space into a riot?',
        'zh-Hant': '讀經前先觀察眼前界線：前方那道低矮的石造鏤空護欄（Soreg）上刻有希臘文與拉丁文警碑，嚴禁外邦人越雷池一步，違者自取死罪。當謠言傳出保羅帶外邦友人越過此界，恐懼會多快把聖潔院宇變成暴動現場？',
      },
      viewpoint: {
        role: {
          en: 'A Gentile God-fearer standing in the outer Court of the Gentiles',
          'zh-Hant': '佇立在外邦人院內、止步於石欄外的敬畏神外邦人',
        },
        reflection: {
          en: 'The stone fence is scarcely chest-high, yet its Greek warning letters feel taller than the sanctuary wall behind it. Suddenly shouts erupt from pilgrims from Asia, temple gates slam shut with a booming metallic clang, and you watch a fellow Jew dragged backward over the flagstones for supposedly welcoming someone like you too close.',
          'zh-Hant': '這道石欄不過齊胸高，上面的希臘文禁令卻比後方高聳的聖殿圍牆更令人卻步。忽然間從亞細亞來的朝聖者高聲呼喊，聖殿大門轟然關閉；你眼睜睜看著一名猶太人被拖出石板廣場，只因眾人臆測他把像你這樣的外邦人帶得太近。',
        },
      },
      twoClaims: {
        cityClaim: {
          en: 'Concentric stone boundaries and capital warning inscriptions protect Israel’s holiness by keeping Gentiles strictly outside the inner courts (m. Kelim 1:8; OGIS 598).',
          'zh-Hant': '層層同心圓的石造界線與死罪警碑，藉著嚴格隔絕外邦人進入內院來守護以色列的聖潔（m. Kelim 1:8；OGIS 598）。',
        },
        textAnswer: {
          en: 'Luke clarifies that the charge about Trophimus is a false assumption (21:29), yet the wider Pauline vision reads the gospel as breaking down the dividing wall of hostility so Jew and Gentile become one new temple (cf. Eph 2:14, 19–22).',
          'zh-Hant': '路加明言指控保羅帶特羅非摩進殿純屬臆測（21:29），然而在更寬廣的保羅神學視野中，福音確實拆毀了中間隔斷的牆，使猶太人與外邦人同建為一座新聖殿（參弗 2:14, 19–22）。',
        },
        confidence: {
          en: 'The soreg barrier and Greek warning inscriptions are archaeologically confirmed (1871 Istanbul & 1935 Rockefeller discoveries); whether Ephesians 2:14 directly alludes to this physical balustrade is debated among scholars.',
          'zh-Hant': '石欄（Soreg）與希臘文禁碑已獲考古實物證實（1871 年伊斯坦堡藏碑與 1935 年洛克菲勒殘碑）；至於弗 2:14 是否直接典出這道實體石欄，學界仍有不同見解。',
        },
        sources: [
          {
            author: 'Craig S. Keener',
            work: 'Acts: An Exegetical Commentary, Vol. 1 & Vol. 3',
            pages: 'Vol. 1 p. 249; Vol. 3 on Acts 21:28–30',
            notebook: '[NT] Acts',
          },
          {
            author: 'Mishnah Middot & Mishnah Kelim (via Sefaria)',
            work: 'Mishnah Middot 2:3; Mishnah Kelim 1:6–9',
            pages: 'm. Mid. 2:3; m. Kelim 1:6–9',
            notebook: 'Sefaria Rabbinic Corpus',
          },
        ],
      },
      lighting: {
        hour: 16.2,
        label: { en: 'Late Afternoon Tension (16:12)', 'zh-Hant': '傍晚風雲漸起（16:12）' },
      },
      soundscape: 'tension',
      verses: [
        {
          verse: 28,
          en: 'crying out, “Men of Israel, help! This is the man who teaches all men everywhere against the people, and the law, and this place. Moreover, he also brought Greeks into the temple, and has defiled this holy place!”',
          'zh-Hant': '喊叫說：「以色列人來幫助！這就是在各處教訓眾人糟踐我們百姓和律法並這地方的。他又帶著希臘人進殿，污穢了這聖地。」',
          highlight: true,
        },
        {
          verse: 29,
          en: 'For they had seen Trophimus, the Ephesian, with him in the city, and they supposed that Paul had brought him into the temple.',
          'zh-Hant': '這話是因他們曾看見以弗所人特羅非摩同保羅在城裡，以為保羅帶他進了殿。',
          highlight: true,
        },
        {
          verse: 30,
          en: 'All the city was moved, and the people ran together. They seized Paul and dragged him out of the temple. Immediately the doors were shut.',
          'zh-Hant': '合城都震動，百姓一齊跑來，拿住保羅，拉他出殿，殿門立刻都關了。',
          highlight: true,
        },
        {
          verse: 32,
          en: 'Immediately he took soldiers and centurions, and ran down to them. They, when they saw the chief captain and the soldiers, stopped beating Paul.',
          'zh-Hant': '千夫長立時帶著兵丁和幾個百夫長，跑下去到他們那裡。他們見了千夫長和兵丁，就止住不打保羅。',
        },
      ],
      keyTerms: [
        {
          term: 'סוֹרָג / δρύφακτος',
          translit: 'sōrag / dryphaktos',
          gloss: {
            en: 'stone balustrade separating outer Gentile court from inner courts',
            'zh-Hant': '石造鏤空隔欄——分隔外邦人院與聖殿內院的界線',
          },
        },
        {
          term: 'ἀλλογενής',
          translit: 'allogenēs',
          gloss: {
            en: 'foreigner / non-Jew (exact word on the excavated warning stele)',
            'zh-Hant': '外族人／外邦人（出土希臘文警告石碑原字）',
          },
        },
        {
          term: 'μεσότοιχον τοῦ φραγμοῦ',
          translit: 'mesotoichon tou phragmou',
          gloss: {
            en: 'dividing wall of the fence (Eph 2:14 — debated allusion to the soreg)',
            'zh-Hant': '中間隔斷的牆（弗 2:14——學界討論是否暗指此石欄）',
          },
        },
      ],
      of: {
        en: 'Luke carefully exposes how the Jerusalem riot begins: Jews from Asia had seen Paul with Trophimus the Ephesian in the city and “supposed” (enomizon, 21:29) he had brought a Gentile past the Temple boundary. Dragging Paul out and slamming the Temple doors shut (21:30) creates an ironic literary pivot—the doors close against an innocent Jew who came to purify himself (21:26), launching the chain of custody that will carry his witness all the way to Rome. Many interpreters also hear an echo of this incident behind Ephesians 2:14’s broken “dividing wall,” though whether Ephesians refers strictly to the physical balustrade or to the Torah boundary more broadly remains debated.',
        'zh-Hant': '路加細緻點破耶路撒冷暴動的起因：從亞細亞來的猶太人在城裡見過以弗所人特羅非摩與保羅同行，便「以為」（enomizon，21:29）保羅帶外邦人越界進殿。眾人將保羅拖出殿外並立刻關閉殿門（21:30），構成深具反諷意味的敘事轉折——原本為行潔淨禮而來的無辜猶太人被關在聖殿門外，卻由此開啟將見證一路帶往羅馬的旅程。不少學者亦在以弗所書 2:14「拆毀中間隔斷的牆」聽見此事的回響，但該處究竟直指這道實體石欄抑或泛指律法界線，學界仍有不同見解。',
      },
      behind: {
        en: 'Archaeology has dramatically confirmed Josephus’s account (War 5.193–194; 6.125–126; Ant. 15.417) of the stone balustrade (soreg / dryphaktos) separating the vast outer Court of the Gentiles from the 10-cubit terrace (hel) and inner courts. Two original Greek warning slabs have been discovered—one complete inscription found by C. S. Clermont-Ganneau in 1871 (now in Istanbul) and a fragment found in 1935 (Rockefeller Museum, Jerusalem; OGIS 598 / CIJ 1400): “Let no foreigner enter within the balustrade and enclosure surrounding the sanctuary; whoever is caught will have himself to blame for his ensuing death.” Mishnah Middot 2:3 records the soreg as ten handbreadths high, and Mishnah Kelim 1:6–9 maps the ten concentric grades of holiness in which Gentiles and the corpse-impure were excluded beyond the hel.',
        'zh-Hant': '考古發現戲劇性地證實了約瑟夫的記載（《猶太戰記》5.193–194；6.125–126；《古史》15.417）：聖殿外邦人院與內院十肘露台（Hel）之間，確有一道石造隔欄（Soreg / dryphaktos）。學界已出土兩件希臘文警告石碑原物——1871 年由 Clermont-Ganneau 發現的完整石碑（現藏伊斯坦堡）與 1935 年出土殘片（現藏耶路撒冷洛克菲勒博物館；OGIS 598 / CIJ 1400），銘文寫道：「凡外邦人不可進入環繞聖所之欄柵與圍牆以內；凡被查獲者，必自取隨之而來之死罪。」《米示拿·尺寸篇》（m. Mid. 2:3）記石欄高十掌寬，《器皿篇》（m. Kelim 1:6–9）則詳列十層同心圓聖潔等級，明定外邦人止步於露台之外。',
      },
      inFront: [
        {
          en: 'Look at this low stone boundary that once carried a death warning: what invisible boundaries in our churches or societies still operate on suspicion and rumor before anyone checks the facts?',
          'zh-Hant': '望向這道曾刻著死罪警告的低矮石欄：今日在我們的教會或社會中，有哪些無形的界線仍在未經查證的猜測與謠言下迅速築起？',
        },
      ],
      sources: [
        {
          author: 'Craig S. Keener',
          work: 'Acts: An Exegetical Commentary, Vol. 1 & Vol. 3',
          pages: 'Vol. 1 p. 249; Vol. 3 on Acts 21:28–30',
          notebook: '[NT] Acts',
          note: {
            en: 'Details Clermont-Ganneau’s 1871 Istanbul stele & 1935 fragment (OGIS 598 / CIJ 1400), Josephus War 5.194, and the debated Eph 2:14 link.',
            'zh-Hant': '詳述 1871 年伊斯坦堡藏碑與 1935 年殘片（OGIS 598 / CIJ 1400）、約瑟夫記載及弗 2:14 之關聯討論。',
          },
        },
        {
          author: 'Hans Conzelmann',
          work: 'Acts of the Apostles (Hermeneia)',
          pages: 'on Acts 21:28–29',
          notebook: '[NT] Acts',
          note: {
            en: 'Quotes the complete Greek soreg warning inscription verbatim alongside m. Mid. 2:3 and Philo Leg. Gai. 212.',
            'zh-Hant': '全文引錄希臘文 Soreg 警告石碑原文，並對照《米示拿·尺寸篇》2:3 與斐羅記載。',
          },
        },
        {
          author: 'Robert C. Tannehill',
          work: 'The Narrative Unity of Luke-Acts, Vol. 2: The Acts of the Apostles',
          pages: 'p. 273',
          notebook: '[NT] Acts',
          note: {
            en: 'Examines the mistaken supposition regarding Trophimus the Ephesian (21:29) and its narrative irony.',
            'zh-Hant': '剖析徒 21:29 對以弗所人特羅非摩的錯誤臆測及其敘事張力。',
          },
        },
        {
          author: 'Mishnah Middot & Mishnah Kelim (via Sefaria)',
          work: 'Mishnah Middot 2:3; Mishnah Kelim 1:6–9',
          pages: 'm. Mid. 2:3; m. Kelim 1:6–9',
          notebook: 'Sefaria Rabbinic Corpus',
          note: {
            en: 'Specifies the 10-handbreadth Soreg, 10-cubit Hel terrace, and the ten concentric grades of holiness excluding Gentiles beyond the Hel.',
            'zh-Hant': '載明十掌高之石欄（Soreg）、十肘寬之露台（Hel）及十級同心圓聖潔界線。',
          },
        },
      ],
      furtherReading: [
        {
          author: 'Honora Howell Chapman & Zuleika Rodgers, eds.',
          work: 'A Companion to Josephus (table comparing War 5.193–198 & Ant. 15.417)',
          pages: 'on dryphaktos & 14 steps',
          notebook: '[BG] 2nd Temple Period',
        },
      ],
      precision: 'architectural',
      modelDiscrepancyNote: {
        en: 'Archaeological certainty: The soreg balustrade and its Greek warning inscriptions are securely attested in archaeology and ancient texts; whether Ephesians 2:14 directly alludes to this physical fence remains debated among New Testament scholars.',
        'zh-Hant': '考古與詮釋區分：石欄（Soreg）及其希臘文警告石碑具高度考古與文獻確據；惟以弗所書 2:14 是否直接影射此一實體石欄，新約學界仍存不同見解。',
      },
      reviewStatus: 'reviewed',
    },

    // ────────────────────────────────────────────────────────────────────────
    // STOP 6: ANTONIA STEPS (ACTS 21:37–22:29)
    // ────────────────────────────────────────────────────────────────────────
    {
      id: 'acts-antonia-steps',
      shortLabel: { en: 'Antonia', 'zh-Hant': '安東尼亞堡' },
      landmarkId: 'antonia-fortress',
      title: {
        en: '6. The Antonia Steps',
        'zh-Hant': '6. 安東尼亞堡台階',
      },
      passageRef: {
        en: 'Acts 21:37–22:29 (Selected)',
        'zh-Hant': '使徒行傳 21:37–22:29（節選）',
      },
      passage: 'ACT.21.37-22.29',
      // Eye-level on the NW Temple Mount esplanade directly before the Antonia southern garrison stairway
      position: [-31.5, 2.88, -206.0],
      lookAt: [-45.0, 14.5, -238.0],
      expectationPrompt: {
        en: 'Before reading: Look up at the towering Roman fortress perched on the northwest rock cliff overlooking the Temple courts. Chained between Roman soldiers on these stairs while a furious crowd surges below, how can one battered prisoner possibly hold the floor?',
        'zh-Hant': '讀經前先抬頭仰望：西北角峭壁之上聳立著俯瞰聖殿院宇的羅馬安東尼亞堡。身陷鐵鍊、被羅馬兵丁架上台階，腳下是怒潮翻湧的群眾——一名遍體鱗傷的囚犯如何可能在帝國武力與群眾怒火之間站穩開口？',
      },
      viewpoint: {
        role: {
          en: 'A Roman auxiliary soldier guarding the stairway landing',
          'zh-Hant': '駐守安東尼亞堡台階平台的羅馬駐軍士兵',
        },
        reflection: {
          en: 'From the watchtower overlooking the portico roofs, every festival commotion looks the same—rush down the stairs, haul the target up out of reach, and interrogate inside the barracks. Then the prisoner addresses our tribune in polished Greek, turns to hush the crowd in Aramaic, and inside the courtyard calmly reveals he was born a Roman citizen.',
          'zh-Hant': '從俯瞰聖殿柱廊屋頂的瞭望塔看下去，每場節期騷動似乎都如出一轍——衝下石階、把目標架離群眾、帶進營樓嚴刑審問。不料這名囚犯先以流利希臘語對千夫長說話，轉身以希伯來／亞蘭語讓全場鴉雀無聲，進了營樓更平靜地道出自己生來就是羅馬公民。',
        },
      },
      twoClaims: {
        cityClaim: {
          en: 'Rome’s elevated fortress dominates the Temple courts, reducing unruly provincials to subjects managed by chains, stairs, and scourging (Jos. War 5.245).',
          'zh-Hant': '羅馬高踞聖殿之上的堡壘居高臨下掌控全場，以鐵鍊、台階與鞭打刑求來管束騷動的行省百姓（約瑟夫《戰記》5.245）。',
        },
        textAnswer: {
          en: 'Paul stands at the intersection of two worlds—devout Jew of Tarsus and born Roman citizen—using both Greek and Hebrew speech and legal status not to escape witness, but to proclaim the risen Christ (Acts 21:37–40; 22:3, 25–28).',
          'zh-Hant': '保羅同時承載虔誠猶太人與生來羅馬公民的雙重身分，靈活運用希臘語、希伯來語與法律權益，不是為了逃避見證，而是為要繼續宣揚復活的基督（徒 21:37–40；22:3, 25–28）。',
        },
        confidence: {
          en: 'Antonia’s NW corner location on a rocky scarp and its twin stairways descending to the porticoes are well attested in Josephus (War 5.238–245), though the exact architectural form of the stairways is reconstructed.',
          'zh-Hant': '安東尼亞堡位於聖殿山西北岩壁及其通往柱廊的雙道石階均獲約瑟夫詳載（《戰記》5.238–245），惟石階的具體建築形制屬考古復原推想。',
        },
        sources: [
          {
            author: 'Craig S. Keener',
            work: 'Acts: An Exegetical Commentary, Vol. 3',
            pages: 'on Acts 21:31–40 & 22:24–29',
            notebook: '[NT] Acts',
          },
          {
            author: 'Leen & Kathleen Ritmeyer',
            work: 'Jerusalem: The Temple Mount (Carta)',
            pages: 'pp. 88–91',
            notebook: '[BG] NT Geographical Context',
          },
        ],
      },
      lighting: {
        hour: 17.0,
        label: { en: 'Golden Hour Dusk (17:00)', 'zh-Hant': '夕陽餘暉（17:00）' },
      },
      soundscape: 'tension',
      verses: [
        {
          verse: 35,
          en: 'When he came to the stairs, he was carried by the soldiers because of the violence of the crowd;',
          'zh-Hant': '到了台階上，眾人擠得兇猛，兵丁只得將保羅抬起來。',
        },
        {
          verse: 39,
          en: 'But Paul said, “I am a Jew, from Tarsus in Cilicia, a citizen of no insignificant city. I beg you, allow me to speak to the people.”',
          'zh-Hant': '保羅說：「我本是猶太人，生在基利家的大數，並不是無名小城的人。求你准我對百姓說話。」',
          highlight: true,
        },
        {
          verse: 40,
          en: 'When he had given him permission, Paul, standing on the stairs, beckoned with his hand to the people. When there was a great silence, he spoke to them in the Hebrew language,',
          'zh-Hant': '千夫長准了。保羅就站在台階上，向百姓擺手，他們都靜默無聲，保羅便用希伯來話對他們說：',
          highlight: true,
        },
        {
          verse: 25,
          en: 'When they had tied him up with thongs, Paul asked the centurion who stood by, “Is it lawful for you to scourge a man who is a Roman, and not found guilty?”',
          'zh-Hant': '剛用皮條捆上，保羅對旁邊站著的百夫長說：「人是羅馬人，又沒有定罪，你們就鞭打他，有這個例嗎？」',
          highlight: true,
        },
        {
          verse: 28,
          en: 'The commanding officer answered, “I bought my citizenship for a great price.” Paul said, “But I was born a Roman.”',
          'zh-Hant': '千夫長說：「我用許多銀子才入了羅馬的民籍。」保羅說：「我生來就是。」',
          highlight: true,
        },
      ],
      keyTerms: [
        {
          term: 'ἀναβαθμούς',
          translit: 'anabathmous',
          gloss: {
            en: 'stairs / steps ascending from the Temple court to Antonia (21:35, 40)',
            'zh-Hant': '台階——連接聖殿外院與安東尼亞堡的駐軍石階（21:35, 40）',
          },
        },
        {
          term: 'παρεμβολή',
          translit: 'parembolē',
          gloss: {
            en: 'barracks / garrison fortress (Fortress Antonia, 21:34; 22:24)',
            'zh-Hant': '營樓／駐軍堡壘（即安東尼亞堡，21:34; 22:24）',
          },
        },
        {
          term: 'Ῥωμαῖος',
          translit: 'Rhōmaios',
          gloss: {
            en: 'Roman citizen — immune from uncondemned scourging (22:25–29)',
            'zh-Hant': '羅馬公民——依法免受未定罪之鞭刑審訊（22:25–29）',
          },
        },
      ],
      of: {
        en: 'Luke’s vertical verbs mirror the exact topography of the northwest Temple Mount: news “went up” (anebē, 21:31) to the tribune, soldiers “ran down” (katedramen, 21:32), and Paul is lifted onto the “stairs” (anabathmous, 21:35, 40). On this single landing, three worlds collide: Roman imperial force, devout Jewish heritage, and Roman civic law. Paul speaks Greek to win the tribune’s ear, switches to Hebrew/Aramaic to hush his fellow Jews (21:40), and strategically reserves his born Roman citizenship until the moment whips are drawn (22:25–28)—showing himself fully at home in both worlds to which he is sent.',
        'zh-Hant': '路加在此運用的垂直動詞精準對應聖殿山西北角的地形：消息「傳上去」（anebē，21:31）給千夫長，兵丁「跑下去」（katedramen，21:32），保羅被抬上「台階」（anabathmous，21:35, 40）。在這座台階上，三重身分正面交會：羅馬帝國武力、虔誠猶太傳統與羅馬公民法權。保羅先以希臘語贏得千夫長信任，隨即切換希伯來／亞蘭語使同胞靜默（21:40），並將生來羅馬公民的身分保留到行將受鞭刑的關鍵時刻才揭曉（22:25–28），展現他兼具猶太與羅馬雙重世界身分的見證智慧。',
      },
      behind: {
        en: 'Herod the Great rebuilt the older Hasmonean Baris citadel at the northwest corner of the Temple Mount and named it Antonia after Mark Antony. Perched on a rocky escarpment roughly 25 m (75 ft) high (Josephus, War 5.238), its four corner towers—with the southeastern watchtower tallest at 70 cubits—dominated the Temple courts so Roman cohorts could monitor festival crowds (“if the temple lay as a fortress over the city, Antonia dominated the temple,” War 5.245). Josephus specifically records two pairs of stairs connecting the fortress to the northern and western porticoes so soldiers could run straight down during disturbances (War 5.243–244), though because Antonia was razed in AD 70, the exact architectural form of the stairways is reconstructed.',
        'zh-Hant': '希律大帝在聖殿山西北角原哈斯摩尼王朝巴里斯堡（Baris）舊址重建要塞，以友人馬克·安東尼之名命為「安東尼亞堡」。堡壘築於高約 25 米（75 呎）的天然岩壁之上（約瑟夫《猶太戰記》5.238），四角設瞭望塔，其中東南塔高達七十肘，居高臨下監視聖殿院宇（「聖殿如堡壘俯瞰全城，安東尼亞堡則主宰聖殿」，《戰記》5.245）。約瑟夫明載堡壘建有兩道石階直通北側與西側柱廊，供駐軍在節期騷動時迅速衝下介入（《戰記》5.243–244）；因要塞於主後 70 年被毀，現今模型中的石階形制屬依文獻與岩壁遺跡所作之建築復原。',
      },
      inFront: [
        {
          en: 'Standing at the foot of these fortress stairs where Roman power and religious fervor collide: what parts of your own cultural, linguistic, or civic identity might God use to build a bridge for witness rather than a wall?',
          'zh-Hant': '站在這座帝國武力與宗教狂熱交會的堡壘台階下：你自身所擁有的文化、語言或公民身分，有哪些能被上帝用來搭建見證的橋樑，而不是築起高牆？',
        },
      ],
      sources: [
        {
          author: 'Craig S. Keener',
          work: 'Acts: An Exegetical Commentary, Vol. 3',
          pages: 'on Acts 21:31–40 & 22:24–29',
          notebook: '[NT] Acts',
          note: {
            en: 'Connects Luke’s vertical verbs (anebē, katedramen, anabathmous) to Antonia’s twin stairs (Jos. War 5.243–244), cites Ehud Netzer’s 86 m square fortress plan, and analyzes Paul’s strategic citizenship timing.',
            'zh-Hant': '對照路加的垂直動詞與安東尼亞堡雙道石階（《戰記》5.243–244），引 Ehud Netzer 堡壘復原尺度並分析保羅揭露羅馬公民身分的時機。',
          },
        },
        {
          author: 'Robert C. Tannehill',
          work: 'The Narrative Unity of Luke-Acts, Vol. 2: The Acts of the Apostles',
          pages: 'pp. 273, 284',
          notebook: '[NT] Acts',
          note: {
            en: 'Traces tribune Claudius Lysias’s step-by-step discovery of Paul’s dual Jewish and born Roman identity.',
            'zh-Hant': '梳理千夫長革老丟·呂西亞逐步認識保羅兼具虔誠猶太人與生來羅馬公民雙重身分的敘事軌跡。',
          },
        },
        {
          author: 'Leen & Kathleen Ritmeyer',
          work: 'Jerusalem: The Temple Mount (Carta)',
          pages: 'pp. 88–91',
          notebook: '[BG] NT Geographical Context',
          note: {
            en: 'Documents the NW rockscarp setback and the staircase ascending from the portico roofs into Antonia Fortress.',
            'zh-Hant': '考證西北角岩壁退縮線與由柱廊通往安東尼亞堡的石階位置。',
          },
        },
        {
          author: 'R. Steven Notley',
          work: 'Jerusalem: City of the Great King (Carta)',
          pages: 'p. 56',
          notebook: '[BG] NT Geographical Context',
          note: {
            en: 'Cites Josephus War 5.238, 245 on the 75-foot rocky escarpment and Antonia’s strategic dominance over the Temple.',
            'zh-Hant': '引約瑟夫《戰記》5.238, 245 論 75 呎岩壁基座及安東尼亞堡居高臨下控制聖殿之戰略地位。',
          },
        },
      ],
      furtherReading: [
        {
          author: 'Charles H. Talbert',
          work: 'Reading Luke-Acts in Its Mediterranean Milieu (NovTSup)',
          pages: 'on Claudius Lysias & Antonia festival garrison',
          notebook: '[NT] Acts',
        },
        {
          author: 'Samuel Rocca',
          work: 'The Forts of Judaea 168 BC–AD 73',
          pages: 'on Antonia Fortress & Herodium prototype (citing Netzer)',
          notebook: '[BG] 2nd Temple Period',
        },
      ],
      precision: 'architectural',
      modelDiscrepancyNote: {
        en: 'Reconstructed stairway form: Because the Romans demolished Antonia Fortress in AD 70, its exact twin stairway geometry and elevation in this 3D model are reconstructed from Josephus (War 5.238–246) and the surviving NW rockscarp.',
        'zh-Hant': '石階復原標註：因安東尼亞堡已於主後 70 年被毀，本 3D 模型中雙道駐軍石階的確切幾何與坡度，係綜合約瑟夫記載（《戰記》5.238–246）與西北角殘存岩壁所作之建築復原。',
      },
      reviewStatus: 'reviewed',
    },
  ],
};
