/**
 * 22 Department Birthday Wishes — 1-to-1 Mapped to the 22 LARGEST, Visually Verified Real Leaves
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
    photoUrl: null,
    message: "感谢您始终以远见与笃定引领前行。愿新的一岁平安顺遂、步履生辉，所行皆坦途，所愿皆成真。",
  },
  {
    id: 1,
    leaf: { x: 45.2, y: 18.1, w: 4.1, h: 2.4, rot: 16 },
    department: "一级基金部",
    division: "Primary Markets · Olive",
    initials: "一级",
    photoUrl: null,
    message: "愿时光赋予您源源不断的灵感与从容，在每一个重要节点都收获丰盈与喜悦。祝彭总生日快乐！",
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
      cards: [
        { name: "Carl", word: "Visionary & Supportive", x: 17, y: 40 },
        { name: "Kevin", word: "Inspire", x: 76, y: 40 },
        { name: "Sherlock", word: "Brilliant", x: 77, y: 57 },
        { name: "Isaac", word: "Compass", x: 15, y: 57 },
        { name: "Diana", word: "Graceful", x: 64, y: 19 },
        { name: "Jon", word: "Happiness", x: 59, y: 65 },
        { name: "Jian", word: "Belief", x: 32, y: 65 },
        { name: "Eddie", word: "Strong", x: 88, y: 23 },
        { name: "Alan", word: "Energetic", x: 13, y: 23 },
        { name: "Hao", word: "Evergreen", x: 31, y: 18 },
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
    department: "投后管理团队",
    division: "Post-Investment Management · Olive",
    initials: "投后",
    photoUrl: null,
    message: "如橄榄树般深耕厚植、岁岁常青。投后管理团队全体同事祝彭总生日快乐，愿新岁自在丰盈！",
  },
  {
    id: 4,
    leaf: { x: 25.0, y: 27.0, w: 2.5, h: 5.4, rot: -12 },
    department: "品牌市场团队",
    division: "Brand & Marketing · Olive",
    initials: "品牌",
    photoUrl: null,
    message: "因为您的格局与温度，Olive 的每一份故事都熠熠生辉。祝彭总生日快乐，愿新岁璀璨如光、温暖常在！",
  },

  // --- 06 ~ 10 ---
  {
    id: 5,
    leaf: { x: 39.2, y: 27.7, w: 3.6, h: 7.4, rot: -34 },
    department: "直销团队",
    division: "Direct Sales · Olive",
    initials: "直销",
    photoUrl: null,
    message: "感谢您一直以来的支持与鼓舞，让我们每一步都走得更有底气。祝彭总生日快乐，新岁鸿运常伴！",
  },
  {
    id: 6,
    leaf: { x: 57.9, y: 24.4, w: 3.3, h: 6.3, rot: 24 },
    department: "Olive AI+",
    division: "AI & Innovation · Olive",
    initials: "AI+",
    photoUrl: null,
    message: "感谢您鼓励我们不断探索未来边界。愿彭总新的一岁灵感涌现、自在丰盛，每一天都有新的惊喜！",
  },
  {
    id: 7,
    leaf: { x: 66.2, y: 30.6, w: 4.4, h: 2.8, rot: 18 },
    department: "风控部",
    division: "Risk Management · Olive",
    initials: "风控",
    photoUrl: null,
    message: "行稳致远，从容不迫。感谢您一贯的远见与担当，祝愿彭总新岁平安喜乐、顺遂无忧！",
  },
  {
    id: 8,
    leaf: { x: 71.3, y: 27.1, w: 2.5, h: 5.5, rot: -4 },
    department: "科技部",
    division: "Technology & Engineering · Olive",
    initials: "科技",
    photoUrl: null,
    message: "感谢您对技术与创新的坚定支持。科技部全体同事祝彭总生日快乐，愿新的一岁生机盎然、顺心顺意！",
  },
  {
    id: 9,
    leaf: { x: 75.8, y: 31.8, w: 4.7, h: 3.0, rot: -20 },
    department: "公开市场投研团队",
    division: "Public Markets Research · Olive",
    initials: "投研",
    photoUrl: null,
    message: "感谢您启发我们看得更深、想得更远。祝彭总生日快乐，愿新的一岁明朗澄澈、收获满怀！",
  },

  // --- 11 ~ 16 ---
  {
    id: 10,
    leaf: { x: 23.0, y: 35.5, w: 5.5, h: 3.4, rot: 22 },
    department: "房地产投资部",
    division: "Real Estate Investments · Olive",
    initials: "地产",
    photoUrl: null,
    message: "根深叶茂，静待花开。房地产投资部全体同事祝彭总生日快乐，愿您新岁稳健丰盈、阖家安康！",
  },
  {
    id: 11,
    leaf: { x: 24.4, y: 42.5, w: 4.3, h: 2.4, rot: 36 },
    department: "投后存续部",
    division: "Portfolio Lifecycle · Olive",
    initials: "存续",
    photoUrl: null,
    message: "岁月沉淀价值，陪伴见证成长。祝彭总生日快乐，愿新的一岁舒心自在、硕果累累！",
  },
  {
    id: 12,
    leaf: { x: 31.8, y: 42.6, w: 2.5, h: 5.5, rot: -2 },
    department: "歌斐AI+",
    division: "Gopher AI+ · Innovation",
    initials: "歌斐",
    photoUrl: null,
    message: "以智慧赋能未来，以初心点亮新程。歌斐AI+ 团队祝彭总生日快乐，愿新岁精彩无限！",
  },
  {
    id: 13,
    leaf: { x: 52.6, y: 31.0, w: 2.5, h: 4.9, rot: 28 },
    department: "基金运营部",
    division: "Fund Operations · Olive",
    initials: "运营",
    photoUrl: null,
    message: "感谢您一直以来的关心与认可。祝愿彭总新的一岁事事顺心、身体康健、笑口常开！",
  },
  {
    id: 14,
    leaf: { x: 69.3, y: 36.9, w: 2.6, h: 5.3, rot: 42 },
    department: "交易部",
    division: "Trading & Execution · Olive",
    initials: "交易",
    photoUrl: null,
    message: "把握每一次精彩节奏，收获每一份从容喜悦。交易部全体同事祝彭总生日快乐！",
  },
  {
    id: 15,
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

  // --- 17 ~ 22 ---
  {
    id: 16,
    leaf: { x: 79.1, y: 48.3, w: 3.7, h: 2.1, rot: -18 },
    department: "美国产品中心",
    division: "US Product Center · Olive",
    initials: "美产",
    photoUrl: null,
    message: "跨越山海，共赴新程。美国产品中心全体同事祝彭总生日快乐，愿新的一岁光芒常伴、万事皆安！",
  },
  {
    id: 17,
    leaf: { x: 23.8, y: 50.7, w: 4.5, h: 2.6, rot: 24 },
    department: "纽约房地产团队",
    division: "New York Real Estate · 12 · 25",
    initials: "纽约",
    photoUrl: "assets/departments/dept-18-ny-real-estate.webp",
    message: "一起登过的山、看过的秋色，都化作了这棵橄榄树上的年轮。愿您新的一岁扎根深远，枝繁叶茂，四季常青。",
  },
  {
    id: 18,
    leaf: { x: 21.5, y: 59.5, w: 2.5, h: 4.8, rot: 42 },
    department: "Olive JP",
    division: "Tokyo Team · 2026.12.25",
    initials: "JP",
    photoUrl: "assets/departments/dept-19-olive-jp.webp",
    message: "彭総、お誕生日おめでとうございます！\n健康と幸せに満ちた一年になりますように。\nOliveが日本に根を張り、さらなる成長を遂げ、世界の仲間とともに新たな未来へ歩んでいけますように！\n\n—— Olive JP 東京チーム一同",
  },
  {
    id: 19,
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
    id: 20,
    leaf: { x: 77.7, y: 53.3, w: 4.2, h: 2.3, rot: 24 },
    department: "Olive SG",
    division: "Singapore Regional Team · Olive",
    initials: "SG",
    photoUrl: null,
    message: "来自 Olive SG 的阳光祝福：祝彭总生日快乐，愿新的一岁温暖明媚、精彩常伴！",
  },
  {
    id: 21,
    leaf: { x: 74.8, y: 65.5, w: 2.8, h: 4.9, rot: -34 },
    department: "人力资源团队",
    division: "Human Resources · Olive",
    initials: "人力",
    photoUrl: null,
    message: "您让我们每一个人都在这里蓬勃生长。今天，祝彭总生日快乐，愿新岁温暖丰盈、四季常青！",
  },
];
