/**
 * Department birthday wishes, one per interactive leaf, with positions measured
 * on the Ultra-HD 4K Colored Olive Tree (2720x1530, 16:9).
 *
 * Drop-in Group Photo Support:
 *  Set `photoUrl: "assets/departments/dept-01.jpg"` on any department to display the real team photo
 *  inside the archival 16:10 gold-framed portrait mat.
 */

export const OLIVE_WISHES = [
  // --- 01 ~ 05 ---
  {
    id: 0,
    leaf: { x: 29.1, y: 22.5, w: 4.1, h: 2.3, rot: 26 },
    department: "国际基金运营部",
    division: "Global Fund Operations · Olive",
    initials: "国运",
    photoUrl: "assets/departments/dept-01-watercolor-fb3eba7d939f.webp",
    photoLayout: "poster",
    photoAlt: "海边水彩合影，戴着金色皇冠的彭总和七位国际基金运营部同事并肩站在沙滩上。",
    tribute: {
      portrait: "assets/departments/dept-01-portrait-1d88a22da100.webp",
      alt: "佩戴珍珠项链的彭总，身旁是金色花枝。",
      title: "致敬 Olive 领航人",
      edition: "2026 · 年度人物特刊",
    },
    photoZoom: true,
    cardVariant: "global-fund-ops",
    messageLayout: "paragraphs",
    message: `彭总，生日快乐！
感谢公司平台与您的指引，让我们深化了对 AI 认知与应用的理解，拓宽了视野，也实现了团队能力的跃升。
愿继续追随您的步伐，共赴更有希望的未来，见证 Olive 成长为世界级的平台与公司。
祝您岁岁常欢愉，万事皆顺意！
—— 运营团队 敬贺`,
  },
  {
    id: 1,
    leaf: { x: 45.2, y: 18.1, w: 4.1, h: 2.4, rot: 16 },
    department: "一级基金部",
    division: "Primary Markets · Olive",
    initials: "一级",
    photoUrl: "assets/departments/dept-02-primary-five-flower-lake.webp",
    photoLayout: "poster",
    photoAlt: "一级基金部五位同事在五花海湖畔的水彩合影。",
    message: "十年同行，有幸一起看过最美的风景，也一起走过最好的时光。祝我们的彭女士生日快乐，愿往后的日子，继续闪闪发光，被爱包围，也拥有更多美好与远方！",
  },
  {
    id: 2,
    leaf: { x: 49.8, y: 15.8, w: 2.6, h: 5.2, rot: -14 },
    department: "二级基金部",
    division: "Secondary Markets · Olive",
    initials: "二级",
    photoUrl: null,
    // The first image is the illustrated index. Coordinates refer to each portrait on it.
    memoryBook: {
      cover: "assets/departments/secondary/cover.webp",
      // The cover hotspots use percentages. Each portrait is a circular window
      // [centre X, centre Y, diameter] in the original 941 × 1672 artwork.
      cards: [
        {
          name: "Carl", word: "Visionary & Supportive", x: 17, y: 40,
          portrait: [210, 218, 228],
          text: `愿您始终拥有眺望远方的眼光，也拥有享受眼前风景的从容。

感谢您给予团队探索的空间与成长的支持。`,
        },
        {
          name: "Kevin", signature: "刘腾飞", word: "Inspire", x: 76, y: 40,
          portrait: [183, 215, 206],
          text: `2014年我来到公司的时候，还是一个做了七年注册会计师的人。当时因为我对股票投资感兴趣，您就愿意给一个没有二级市场从业经验的人机会，支持我去探索自己喜欢的领域。

十多年来，从国内市场到全球市场，从分享成功的喜悦到共同面对失败的挑战，您始终给了我信任、空间和探索新事物的自由。

这十多年，我觉得自己职业生涯中非常幸运的一件事，就是遇到了一位愿意尊重下属的兴趣、给下属充分的空间，并且支持大家不断探索新的可能性的领导。

一个人能够把自己的兴趣变成事业，是一种幸运；而遇到一位愿意支持你把兴趣变成事业的领导，则是另一种幸运。

所以，我想送给您的词是 Inspire。真正的 Inspire，不只是激励别人取得更好的成绩，更是帮助别人发现自己真正喜欢的事情，实现人生更多的可能性。

祝您生日快乐，愿未来的日子里，您也有更多的时间和自由，去做自己喜欢的事情，去享受自己喜欢的生活。`,
        },
        {
          name: "Sherlock", word: "Brilliant", x: 77, y: 57,
          portrait: [205, 212, 217],
          text: `定海神针，光彩照人，别人靠对冲管理风险，我们靠彭总。有您在，再大的波动也不慌。

祝彭总生日快乐，谢谢您一直做团队的定海神针，愿您岁岁光彩照人，如橄榄树一样常青！`,
        },
        {
          name: "Isaac", word: "Compass", x: 15, y: 57,
          portrait: [187, 202, 197],
          text: `今年9月，我们要和 Leonteq 谈一个赔付方案。还在梳理各种可能时，彭总已经把思路和底线给得很清楚——方案拿过去，对方当天就答应了。

那一次我真正体会到什么是“快”和“准”：真正的判断力，不是在信息齐全后才敢拍板，而是在不确定里依然能定下方向，并且定得住。`,
        },
        {
          name: "Diana", word: "Graceful", x: 64, y: 19,
          portrait: [232, 240, 222],
          text: `五月加入团队时，您留给我的第一印象就是沉稳、亲切、包容。

有一次我新手做了一个低糖抹茶蛋糕，没想到您吃得很开心；后来您旅行回来，还特意给我带了星野的苹果派饼干，我把它分给了团队，大家都很开心。

从那以后，我记住了您偏爱低糖、爱喝茶，也常常被您每周坚持去公司健身房锻炼的自律打动。您待人温和、做事从容，正是我心中 graceful 的样子。

愿新的一岁，您有好茶相伴、身体健康，一如既往地优雅美好。`,
        },
        {
          name: "Jon", word: "Happiness", x: 59, y: 65,
          portrait: [214, 210, 228],
          text: `“祝彭总生日快乐，岁岁欢愉，万事顺遂！也祝愿 Olive 在您的带领下蒸蒸日上，再创佳绩！”`,
        },
        {
          name: "Jian", word: "Belief", x: 32, y: 65,
          portrait: [204, 224, 196],
          text: `2018年入职时，就被彭女神犀利的眼神、极快的思维和惊人的记忆力所折服。八年过去，发生了无数的事情，依然佩服您旺盛的生命力和面对压力时的韧性。

回顾我入司这八年，几次重要的职业转折都有您递来的橄榄枝。2020年，从非标走向标准化二级；2024年，从研究走向团队管理；2026年，从人民币二级走向全球市场。

每一次都是新的挑战，也都有您的信任、鼓励与支持。

今年来到香港，您还惦记着让我早点租好房子，有一点家的感觉。这些工作之外的小小关心，我也一直记得。

很幸运，在努力成为自己的路上，遇到了一位愿意相信我、给我机会的伯乐。

愿新的一岁，彭女神依然锋芒与温柔兼具，有探索世界的无限能量，也有享受生活的自由与从容。`,
        },
        {
          name: "Eddie", signature: "许家逸", word: "Strong", x: 88, y: 23,
          portrait: [203, 222, 182],
          text: `彭总，

深蹲100KG指日可待！`,
        },
        {
          name: "Alan", signature: "顾屿", word: "Energetic", x: 13, y: 23,
          portrait: [219, 352, 166],
          text: `愿彭女神永远活力满满，对世界保持好奇，对生活保持热爱。工作时能量无限，生活中也有玩不完的快乐！`,
        },
        {
          name: "Hao", signature: "朱昊", word: "Evergreen", x: 31, y: 18,
          portrait: [244, 348, 281],
          text: `愿您如橄榄树一样，四季常青，岁月常新。

始终拥有健康、平静与生生不息的力量。`,
        },
      ].map(card => ({ ...card, src: `assets/departments/secondary/${card.name.toLowerCase()}.webp` })),
    },
    message: `The Olive Tree of Memories

Words for You, Leaves from Us.

亲爱的彭女神：

有人与您同行了十二年，有人相伴了八年，也有人才刚刚加入这个大家庭。

在不同的时间、不同的故事里，我们看见了您不同的样子。

是面对不确定性时的敏锐与笃定，是眺望远方的眼光与格局；是在市场风浪中让人安心的定海神针，也是那个在健身房里不断挑战自己、深蹲100KG指日可待的活力女神。

是分享一块低糖抹茶蛋糕的快乐，是旅行归来特意带回的苹果派饼干，也是在香港这个新的城市里，一句希望我们早点安顿下来、有一点家的感觉的惦念。

更是那些年，在我们人生与职业的重要路口，您一次又一次递来的橄榄枝。

您愿意相信尚未被证明的潜力，尊重每个人不同的兴趣，给予我们探索未知的勇气、试错的空间，以及不断成为自己的自由。

我们也在这份信任中努力扎根、舒展枝叶，逐渐成为能够独当一面的人，与您一起支撑着 Olive 的生长。

这一次，我们把眼中的您、心中的感谢，以及想送给您的美好祝愿，化作一棵独一无二的橄榄树。

Energetic · Visionary · Supportive
Graceful · Strong · Evergreen
Compass · Belief · Happiness
Inspire · Brilliant

愿新的一岁，您依然锋芒与温柔兼具，智慧与活力常在；既有奔赴远方的力量，也有享受当下的从容。

愿您拥有更多属于自己的时间与自由，去探索好奇的世界，去做真正喜欢的事情，去享受每一个平凡而美好的日子。

愿您生命常青，岁岁欢愉，永远光彩照人。

生日快乐，我们的彭女神！

Every leaf has a story.
Together, we grow.

With love,
Olive Secondary Markets Team
Hedge Fund · FCN · DPM
December 25, 2026`,
  },
  {
    id: 3,
    leaf: { x: 57.7, y: 14.2, w: 2.6, h: 5.4, rot: 16 },
    department: "国际投后管理团队",
    division: "International Post-Investment Management · Olive",
    cardVariant: "international-post",
    initials: "投后",
    photoUrl: "assets/departments/dept-04-international-post.webp",
    photoAlt: "国际投后管理团队的生日贺卡，彭总在舞台灯光下手持话筒微笑",
    photoLayout: "poster",
    photoOrientation: "portrait",
    photoZoom: true,
    messageLayout: "paragraphs",
    message: `彭总，生日快乐！
从每年 LP 大会的台上，到一起工作的每一天，谢谢您始终信任我们，给团队机会，也在我们遇到难处时陪我们一起想办法。
平时总是您给我们打气，今天换我们把掌声送给您。愿您新的一岁健康快乐，也有更多时间做自己喜欢的事。
投后团队
李菁　苏锦聪`,
  },
  {
    id: 4,
    leaf: { x: 25.0, y: 27.0, w: 2.5, h: 5.4, rot: -12 },
    department: "品牌市场团队",
    division: "Brand & Marketing · Olive",
    initials: "品牌",
    cinema: {
      title: "《和您一起的日子》 · Olive 品牌部",
      pages: [
        { name: "封面", image: "assets/departments/book-cover-2dc3a16cb5a6.webp", at: 0, lines: ["Olive  ·  品牌部"], gold: "《和您一起的日子》" },
        { name: "序言", image: "assets/departments/book-letter-12c2143ae3a7.webp", at: 1.43, lines: ["致读者", "平时做品牌，我们在意", "传播、触达、影响力。", "今天，我们给自己定了一个", "有些特别的目标。"], gold: "全球发行量，仅此一本。\n目标读者，只有您。" },
        { name: "选题", image: "assets/departments/book-edition-0782fb823d70.webp", at: 6.00, lines: ["我们想过很多选题。", "关于远见，关于勇气，", "关于一位女性领导者的力量。", "直到读完这一树的祝福，", "我们终于定下了这期特刊的主题。"], gold: "《和您一起的日子》" },
        { name: "故事", image: "assets/departments/book-memories-ee2788706dd6.webp", at: 10.8, lines: ["有人记得，与您一起登过的山、", "看过的秋色。", "有人记得，您从旅途中", "带回的苹果派饼干。", "还有人记得，在人生的重要路口，", "您曾递来的橄榄枝。"], gold: "和您一起的故事，\n我们想一年一年地连载。" },
        { name: "祝福", image: "assets/departments/book-birthday-18f66df80de9.webp", at: 16.43, lines: ["彭总，生日快乐。", "愿新的一岁，", "有许多日子，", "让您在翻过这一页时，", "忍不住想再读一遍。"], gold: "Lola　Jerry\nOlive 品牌部" },
      ],
    },
  },

  // --- 06 ~ 10 ---
  {
    id: 5,
    leaf: { x: 39.2, y: 27.7, w: 3.6, h: 7.4, rot: -34 },
    department: "直销团队",
    division: "Direct Sales · Olive",
    initials: "直销",
    photoUrl: "assets/departments/dept-06-direct-sales.webp",
    photoLayout: "poster",
    photoAlt: "会安的灯笼与花影下，直销团队八位同事身穿奥黛，围坐在生日蛋糕旁合影。",
    photoZoom: true,
    cardVariant: "direct-sales",
    message: "彭总，平日里我们陪客户看世界，今天想陪您看风景。愿新的一岁，有奔赴山海的豪情，也有享受生活的自在。生日快乐！",
  },
  {
    id: 6,
    leaf: { x: 57.9, y: 24.4, w: 3.3, h: 6.3, rot: 24 },
    department: "Olive AI+",
    division: "AI & Innovation · Olive",
    initials: "AI+",
    photoUrl: "assets/departments/dept-07-olive-ai.jpg",
    photoLayout: "poster",
    photoOrientation: "portrait",
    photoAlt: "Olive AI+ 团队生日海报。两人身旁的橄榄树伸展出金色的根系，海报下方是送给彭总的祝福和团队成员的手写签名。",
    photoZoom: true,
    cardVariant: "olive-ai",
    messageLayout: "paragraphs",
    message: "彭总，生日快乐！\n\n一棵橄榄树，向下扎根，向上生长。感谢您始终以远见为我们指引方向，以信任给予我们探索未知的勇气。在 AI+ 的这段旅程中，我们有幸与您一起，把对未来的想象，一点点变成今天的可能。\n\n愿您新的一岁，胸中有丘壑，眼中有星辰，心中有热爱。既有开拓未来的壮志，也有享受生活的从容。愿智慧与热爱常青，愿所有耕耘皆有硕果，愿每一份美好都如这棵橄榄树，历久弥新，生生不息。\n\n未来很远，我们一起生长。\n\n—— Olive AI+ 团队全体成员敬祝",
  },
  {
    id: 7,
    leaf: { x: 66.2, y: 30.6, w: 4.4, h: 2.8, rot: 18 },
    department: "风控部",
    division: "Risk Management · Olive",
    initials: "风控",
    photoUrl: "assets/departments/dept-08-risk.webp",
    photoAlt: "风控团队五人合影，身后是暖金色的气球与彩纸。",
    photoLayout: "poster",
    cardVariant: "risk",
    message: "并肩同行 · 感恩有你\n感谢您一直以来的引领与信任。\n愿您在新岁里\n眼里有光、心中有暖，\n所行皆坦途，所愿皆圆满！\n风控团队敬祝彭总：生日快乐，万事胜意！\n春风送暖贺芳辰\n稳控全局福满门",
  },
  {
    id: 8,
    leaf: { x: 71.3, y: 27.1, w: 2.5, h: 5.5, rot: -4 },
    department: "科技部",
    division: "Technology & Engineering · Olive",
    initials: "科技",
    photoUrl: null,
    technology: { src: "assets/departments/tech-birthday-v2-03883bd34b51.html" },
  },
  {
    id: 9,
    leaf: { x: 75.8, y: 31.8, w: 4.7, h: 3.0, rot: -20 },
    department: "歌斐投研部",
    division: "Public Markets Research · Olive",
    initials: "投研",
    photoUrl: "assets/departments/dept-10-research.jpg",
    photoLayout: "poster",
    photoAlt: "歌斐投研部生日贺图。九人围着生日蛋糕，身后是上海天际线，两侧点缀橄榄枝，上方写着「生日快乐 万事顺遂」。",
    photoZoom: true,
    cardVariant: "research",
    messageLayout: "paragraphs",
    message: "彭总，生日快乐！\n愿新的一岁，\n市场给您 Beta，团队为您创造 Alpha；\n组合业绩长红，持仓皆为欢喜；\n生活与投资一样，行稳致远、复利长青。\n—— 歌斐投研部敬上",
  },

  // --- 11 ~ 15 ---
  {
    id: 10,
    leaf: { x: 23.0, y: 35.5, w: 5.5, h: 3.4, rot: 22 },
    department: "房地产投资部",
    division: "Real Estate Investments · Olive",
    initials: "地产",
    photoUrl: "assets/departments/dept-11-real-estate.jpg",
    photoLayout: "poster",
    photoAlt: "地产携瑞贝庭团队七人在圣诞树旁比心合影。",
    photoZoom: true,
    cardVariant: "real-estate",
    messageLayout: "paragraphs",
    message: "致我们最懂地产的 CEO：\n市场有周期，项目有起落，但您始终懂我们的坚持，也看得见我们的努力。能被您理解、信任和带领，是地产团队的幸运。\n祝您生日快乐，身心自在，所愿皆成！",
  },
  {
    id: 11,
    leaf: { x: 24.4, y: 42.5, w: 4.3, h: 2.4, rot: 36 },
    department: "歌斐AI+及投后存续团队",
    division: "Gopher AI+ & Portfolio Lifecycle",
    initials: "存续",
    photoUrl: "assets/departments/dept-12-portfolio-lifecycle.jpg",
    photoLayout: "poster",
    photoAlt: "歌斐AI+及投后存续团队在雪景、圣诞树和雪人前集体比心，合照上方写着「彭总生日快乐！」。",
    photoZoom: true,
    cardVariant: "post-investment",
    messageLayout: "paragraphs",
    message: "彭总，生日快乐！🎄\n在每一个平凡的日子里，投后团队愿做这棵橄榄树深扎于大地的根，默默汲取养分，静静守护成长。陪伴一家家企业走过四季，守护每一份信任与托付，做公司基业长青的坚实根基。\n\n愿您在这个特别的圣诞节，收获满树的爱与惊喜。愿往后岁岁，心有暖阳，枝头有新绿，生活有欢喜。\n\n向下扎根，向上生长，与您一起，常青长伴。\n\n—— 爱您的投后团队 💚",
  },
  {
    id: 12,
    leaf: { x: 52.6, y: 31.0, w: 2.5, h: 4.9, rot: 28 },
    department: "国内基金运营部",
    division: "Domestic Fund Operations · Olive",
    initials: "运营",
    photoUrl: "assets/departments/dept-14-fund-operations.jpg",
    photoLayout: "poster",
    photoOrientation: "portrait",
    photoAlt: "金色蝴蝶从白色鲜花蛋糕上方飞起，海报上写着「彭总，生日快乐」，右下角署名「国内基金运营部 敬贺」。",
    photoZoom: true,
    cardVariant: "fund-ops",
    messageLayout: "paragraphs",
    message: "彭总，\n感谢您一路以来的信任与指引，也感谢每一次并肩前行时给予我们的力量。\n新岁启封，愿您心中所念皆有回响，脚下所行皆是坦途，生活有诗意，岁月有惊喜。\n国内基金运营部祝您生日快乐，岁岁从容，年年丰盈！",
  },
  {
    id: 13,
    leaf: { x: 69.3, y: 36.9, w: 2.6, h: 5.3, rot: 42 },
    department: "交易部",
    division: "Trading & Execution · Olive",
    initials: "交易",
    photoUrl: "assets/departments/dept-15-trading.webp",
    photoLayout: "poster",
    photoOrientation: "portrait",
    photoAlt: "交易部生日与圣诞贺图，彭总身穿绿色毛衣，手持系着红色蝴蝶结的网球拍，身旁是圣诞树和生日蛋糕。底部署名为「歌斐交易部 敬贺」。",
    message: "亲爱的彭总：\n在这最特别的 12 月 25 日，\n祝您生日快乐、圣诞快乐！\n感谢您在工作中带领我们\n乘风破浪、一路向前。\n愿您健康常伴、\n快乐加倍、自在闪耀！",
  },
  {
    id: 14,
    leaf: { x: 75.4, y: 39.0, w: 4.1, h: 2.3, rot: -24 },
    department: "合规部",
    division: "Compliance & Governance · Olive",
    initials: "合规",
    photoUrl: "assets/departments/dept-16-compliance-birthday.webp",
    photoAlt: "合规部生日贺图，大家围着蛋糕，举起通过印章、同意文件和禁止说不的横幅。",
    alternatePhoto: {
      src: "assets/departments/dept-16-compliance-train.webp",
      alt: "合规部女神号专列驶过花田，愿新的一年，绿灯多、刹车少、风景好！",
    },
    message: "女神，生日快乐！\n愿新的一年，您带领我们走得又快又稳\n监管皆是绿灯，前路皆是坦途！",
  },

  // --- 16 ~ 21 ---
  {
    id: 15,
    leaf: { x: 79.1, y: 48.3, w: 3.7, h: 2.1, rot: -18 },
    department: "美国产品中心",
    division: "Olive US",
    initials: "美产",
    cardVariant: "film",
    photoLayout: "poster",
    photoUrl: "assets/departments/dept-17-opening.webp",
    photoAlt: "Olive US 的生日短片，金色星光沿年轮流动，橄榄枝逐渐舒展。",
    film: {
      src: "assets/departments/dept-17-olive-us.mp4",
      lastFrame: "assets/departments/dept-17-greeting.webp",
      duration: 18,
      cues: [
        { at: 0, title: "每一段远行，都始于远见。", text: "从一个开拓性的想法，\n到值得信赖的长期同行。" },
        { at: 6.5, title: "感谢您以远见引领我们向前。", text: "在变化中坚定方向，\n在每一次同行中积累信任。\n与您并肩，是我们的荣幸。" },
        { at: 12.5, title: "彭总 · 全球首席执行官", text: "愿新岁有新的风景，也有温暖相伴；\n愿心中所想，皆有从容生长的力量。\n生日快乐" },
      ],
    },
    message: "愿新岁有新的风景，也有温暖相伴；\n愿心中所想，皆有从容生长的力量。\n生日快乐",
  },
  {
    id: 16,
    leaf: { x: 23.8, y: 50.7, w: 4.5, h: 2.6, rot: 24 },
    department: "纽约房地产团队",
    division: "New York Real Estate · 12 · 25",
    initials: "纽约",
    photoUrl: "assets/departments/dept-18-ny-real-estate.webp",
    message: "一起登过的山、看过的秋色，都化作了这棵橄榄树上的年轮。愿您新的一岁扎根深远，枝繁叶茂，四季常青。",
  },
  {
    id: 17,
    leaf: { x: 21.5, y: 59.5, w: 2.5, h: 4.8, rot: 42 },
    department: "Olive JP",
    division: "Tokyo Team · 2026.12.25",
    initials: "JP",
    photoUrl: "assets/departments/dept-19-olive-jp.webp",
    message: "彭総、お誕生日おめでとうございます！\n健康と幸せに満ちた一年になりますように。\nOliveが日本に根を張り、さらなる成長を遂げ、世界の仲間とともに新たな未来へ歩んでいけますように！\n\n—— Olive JP 東京チーム一同",
  },
  {
    id: 18,
    leaf: { x: 25.1, y: 58.2, w: 2.3, h: 5.4, rot: 14 },
    department: "Olive CA",
    division: "Canada Regional Team · Olive",
    initials: "CA",
    photoUrl: "assets/departments/dept-20-olive-ca.jpg",
    photoLayout: "poster",
    photoAlt: "加拿大团队生日贺图，金色 Happy Birthday 题字下，两人手捧烛光蛋糕为彭总庆生。",
    message: "Happy Birthday，彭总！波动交给市场，从容交给您。\n感谢您每一次的判断与担当。\n生日快乐，一岁一礼，一寸欢喜。祝您：事业有锋芒，生活有余温。",
  },
  {
    id: 19,
    leaf: { x: 77.7, y: 53.3, w: 4.2, h: 2.3, rot: 24 },
    department: "Olive SG",
    division: "Olive Asset Management (Singapore)",
    initials: "SG",
    photoUrl: "assets/departments/dept-20-olive-sg.jpg",
    photoLayout: "poster",
    photoOrientation: "portrait",
    photoAlt: "Olive SG 生日贺卡。一枝橄榄从米色纸面斜向右上方伸展，下方是新加坡滨海湾的天际线。",
    photoZoom: true,
    cardVariant: "olive-sg",
    messageLayout: "paragraphs",
    message: `彭总　生日快乐
一棵橄榄树，从上海一路长到了新加坡。
愿您岁岁常青，我们在狮城
替您守护好这根新枝。
来自 OAMS 的祝福
Andy YIN · Yihao LIU · Yifu XU`,
  },
  {
    id: 20,
    leaf: { x: 74.8, y: 65.5, w: 2.8, h: 4.9, rot: -34 },
    department: "人力资源团队",
    division: "Human Resources · Olive",
    initials: "人力",
    hr: { src: "assets/departments/department-22-hr-8928695775aa.webp" },
    photoUrl: null,
    message: "您让我们每一个人都在这里蓬勃生长。今天，祝彭总生日快乐，愿新岁温暖丰盈、四季常青！",
  },
];
