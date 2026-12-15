/* 剧读 · 剧目地图：双剧人物关系、剧情/历史时间线、原著与舞台改编对照 */
(function () {
  "use strict";

  var HAM_TRACKS = [
    "Alexander Hamilton", "Aaron Burr, Sir", "My Shot", "The Story of Tonight",
    "The Schuyler Sisters", "Farmer Refuted", "You'll Be Back", "Right Hand Man",
    "A Winter's Ball", "Helpless", "Satisfied", "The Story of Tonight (Reprise)",
    "Wait for It", "Stay Alive", "Ten Duel Commandments", "Meet Me Inside",
    "That Would Be Enough", "Guns and Ships", "History Has Its Eyes on You",
    "Yorktown (The World Turned Upside Down)", "What Comes Next?", "Dear Theodosia",
    "Non-Stop", "What'd I Miss", "Cabinet Battle #1", "Take a Break",
    "Say No to This", "The Room Where It Happens", "Schuyler Defeated",
    "Cabinet Battle #2", "Washington on Your Side", "One Last Time", "I Know Him",
    "The Adams Administration", "We Know", "Hurricane", "The Reynolds Pamphlet",
    "Burn", "Blow Us All Away", "Stay Alive (Reprise)", "It's Quiet Uptown",
    "The Election of 1800", "Your Obedient Servant",
    "Best of Wives and Best of Women", "The World Was Wide Enough",
    "Who Lives, Who Dies, Who Tells Your Story"
  ];

  var POTO_TRACKS = [
    "Prologue", "Overture", "Think of Me", "Angel of Music",
    "Little Lotte / The Mirror (Angel of Music)", "The Phantom of the Opera",
    "The Music of the Night", "I Remember / Stranger Than You Dreamt It",
    "Magical Lasso", "Notes / Prima Donna", "Poor Fool, He Makes Me Laugh",
    "Why Have You Brought Me Here", "All I Ask of You",
    "All I Ask of You (Reprise)", "Entr'acte", "Masquerade / Why So Silent",
    "Notes / Twisted Every Way", "Wishing You Were Somehow Here Again",
    "Wandering Child / Bravo, Monsieur", "The Point of No Return",
    "Down Once More / Track Down This Murderer"
  ];

  var KIND_LABELS = {
    background: "时代背景 / 阵营关系（虚线，非私人对立）",
    ally: "盟友/合作",
    rival: "对立/竞争",
    love: "爱情/婚姻",
    kin: "亲属/家族",
    mentor: "师生/提携",
    complex: "复杂/亦敌亦友"
  };

  var ATLAS = {
    hamilton: {
      id: "hamilton",
      zh: "汉密尔顿",
      title: "Hamilton",
      subtitle: "传记史实 × 舞台音乐剧",
      spoiler: "本页会透露《Hamilton》的主要人物关系、剧情节点与结局（包括菲利普之死和1804年决斗）。",
      trackTitles: HAM_TRACKS,
      sources: {
        h_brit: { publisher: "Encyclopaedia Britannica", title: "Alexander Hamilton", url: "https://www.britannica.com/biography/Alexander-Hamilton", note: "汉密尔顿生平、出生年份争议与政治生涯" },
        h_nps: { publisher: "U.S. National Park Service", title: "Alexander Hamilton", url: "https://www.nps.gov/articles/000/alexander-hamilton.htm", note: "加勒比早年、革命战争与公职经历" },
        h_hurricane: { publisher: "Library of Congress", title: "See the hurricane letter that changed Alexander Hamilton's life", url: "https://blogs.loc.gov/catbird/2017/10/see-the-hurricane-letter-that-changed-alexander-hamiltons-life/", note: "1772年飓风信与早年写作" },
        h_eliza: { publisher: "U.S. National Park Service", title: "Elizabeth Schuyler Hamilton", url: "https://www.nps.gov/articles/000/elizabeth-schuyler-hamilton.htm", note: "伊莱莎生平、书信与身后事业" },
        h_morristown: { publisher: "U.S. National Park Service", title: "Martha Washington’s Winter Vacation, 1779–1780", url: "https://www.nps.gov/morr/learn/historyculture/martha-washington-s-winter-vacation-1779-1780.htm", note: "莫里斯敦冬营与社交活动" },
        h_angelica_oup: { publisher: "Oxford University Press Blog", title: "The flirtatious friendship of Alexander Hamilton and Angelica Church", url: "https://blog.oup.com/2015/11/friendship-alexander-hamilton-angelica-church-broadway/", note: "安吉莉卡与汉密尔顿的书信关系" },
        h_angelica_nysm: { publisher: "New York State Museum", title: "Angelica Schuyler Church", url: "https://exhibitions.nysm.nysed.gov/albany/bios/s/angschuyler1279.html", note: "安吉莉卡婚姻与家族背景" },
        h_burr: { publisher: "Encyclopaedia Britannica", title: "Aaron Burr", url: "https://www.britannica.com/biography/Aaron-Burr", note: "伯尔生平与政治生涯" },
        h_duel: { publisher: "U.S. National Park Service", title: "Hamilton-Burr Duel", url: "https://www.nps.gov/articles/000/hamilton-burr-duel.htm", note: "1804年威霍肯决斗经过" },
        h_wash: { publisher: "U.S. National Park Service", title: "Alexander Hamilton and George Washington", url: "https://www.nps.gov/articles/000/alexander-hamilton-and-george-washington.htm", note: "汉密尔顿与华盛顿的合作及分歧" },
        h_jefferson: { publisher: "Encyclopaedia Britannica", title: "Thomas Jefferson", url: "https://www.britannica.com/biography/Thomas-Jefferson", note: "杰斐逊生平与政治主张" },
        h_madison: { publisher: "Encyclopaedia Britannica", title: "James Madison", url: "https://www.britannica.com/biography/James-Madison", note: "麦迪逊生平与制宪角色" },
        h_king_royal: { publisher: "The Royal Family", title: "George III", url: "https://www.royal.uk/george-iii", note: "乔治三世官方生平" },
        h_king_loc: { publisher: "Library of Congress Magazine", title: "Parallel Lives: George Washington and King George III", url: "https://lcm.loc.gov/issue/january-february-2025/parallel-lives/", note: "乔治三世与北美殖民地" },
        h_lafayette: { publisher: "U.S. National Park Service", title: "Marquis de Lafayette", url: "https://www.nps.gov/york/learn/historyculture/lafayettebio.htm", note: "拉法叶在北美独立战争中的角色" },
        h_laurens: { publisher: "U.S. National Park Service", title: "Lt. Colonel John Laurens", url: "https://www.nps.gov/vafo/learn/historyculture/johnlaurens.htm", note: "约翰·劳伦斯生平与废奴主张" },
        h_mulligan: { publisher: "Gilder Lehrman Institute", title: "Hercules Mulligan Writes About Alexander Hamilton as a Soldier", url: "https://hamilton.gilderlehrman.org/supporting-document/hercules-mulligan-writes-about-alexander-hamilton-soldier-ca-1810", note: "穆里根回忆中的汉密尔顿" },
        h_philip: { publisher: "Gilder Lehrman Institute", title: "Philip Hamilton", url: "https://hamilton.gilderlehrman.org/person/philip-hamilton", note: "菲利普生平与1801年决斗" },
        h_maria_founders: { publisher: "Founders Online (National Archives)", title: "Maria Reynolds to Alexander Hamilton, 15 December 1791", url: "https://founders.archives.gov/documents/Hamilton/01-10-02-0031", note: "雷诺兹事件原始信件" },
        h_maria_pbs: { publisher: "American Experience (PBS)", title: "Maria Reynolds", url: "https://www.pbs.org/wgbh/americanexperience/features/duel-maria-reynolds/", note: "玛丽亚·雷诺兹与事件背景" },
        h_burn_loc: { publisher: "Library of Congress", title: "Long-hidden text is uncovered in Alexander Hamilton letter", url: "https://blogs.loc.gov/loc/2018/01/technology-at-the-library-long-hidden-text-is-uncovered-in-alexander-hamilton-letter/", note: "被涂改信件的修复与伊莱莎书信研究" },
        h_farmer: { publisher: "Gilder Lehrman Institute", title: "The Farmer Refuted, 1775", url: "https://hamilton.gilderlehrman.org/key-document/farmer-refuted-1775", note: "汉密尔顿1775年小册子论战" },
        h_alliance: { publisher: "U.S. National Archives", title: "Treaty of Alliance with France (1778)", url: "https://www.archives.gov/milestone-documents/treaty-of-alliance-with-france", note: "美法同盟条约" },
        h_yorktown: { publisher: "U.S. National Park Service", title: "History of the Siege of Yorktown", url: "https://www.nps.gov/york/learn/historyculture/history-of-the-siege.htm", note: "1781年约克镇围城" },
        h_constitution_doc: { publisher: "National Archives (DocsTeach)", title: "Hamilton's Plan of Government, 6/18/1787", url: "https://docsteach.org/document/hamilton-plan-government/", note: "1787年制宪会议上的六小时演讲与方案" },
        h_constitution_loc: { publisher: "Library of Congress", title: "Notetaking at the 1787 Constitutional Convention", url: "https://blogs.loc.gov/teachers/2019/09/encouraging-student-understanding-of-negotiation-and-the-value-of-notetaking-during-the-1787-constitutional-convention/", note: "制宪会议记录与笔记" },
        h_fed: { publisher: "Library of Congress", title: "Federalist Papers: Primary Documents in American History", url: "https://guides.loc.gov/federalist-papers", note: "《联邦党人文集》原始文献指南" },
        h_treasury: { publisher: "U.S. Department of the Treasury", title: "Alexander Hamilton (1789–1795)", url: "https://home.treasury.gov/about/history/prior-secretaries/alexander-hamilton-1789-1795", note: "汉密尔顿任财政部长" },
        h_bank: { publisher: "Federal Reserve History", title: "The First Bank of the United States", url: "https://www.federalreservehistory.org/essays/first-bank-of-the-us", note: "第一银行与财政计划" },
        h_house_bank: { publisher: "History, Art & Archives, U.S. House of Representatives", title: "The First Bank of the United States", url: "https://history.house.gov/HistoricalHighlight/Detail/15032420958", note: "国会视角下的第一银行辩论" },
        h_compromise: { publisher: "Founders Online (National Archives)", title: "Josiah Parker to James Madison, ca. 15 June 1790 (editorial note)", url: "https://founders.archives.gov/documents/Madison/01-13-02-0173", note: "1790年妥协与首都选址" },
        h_parties: { publisher: "Library of Congress", title: "Creating the United States: Formation of Political Parties", url: "https://www.loc.gov/exhibits/creating-the-united-states/formation-of-political-parties.html", note: "美国早期政党形成" },
        h_farewell: { publisher: "Library of Congress", title: "George Washington's Farewell Address", url: "https://guides.loc.gov/washington-farewell-address", note: "华盛顿告别演说" },
        h_election: { publisher: "U.S. National Archives", title: "The 1800 Election", url: "https://www.archives.gov/legislative/features/1800-election/1800-election.html", note: "1800年总统选举计票与僵局" },
        h_burr_1800: { publisher: "Gilder Lehrman Institute", title: "Presidential Election of 1800", url: "https://hamilton.gilderlehrman.org/event/presidential-election-1800", note: "汉密尔顿在1800年选举中的选择" },
        h_papers: { publisher: "Library of Congress", title: "Alexander Hamilton Papers", url: "https://www.loc.gov/collections/alexander-hamilton-papers/about-this-collection/", note: "国会图书馆藏汉密尔顿文件" },
        h_musical: { publisher: "Hamilton Official Site", title: "Hamilton", url: "https://hamiltonmusical.com/", note: "音乐剧官方信息与曲目" },
        h_eliza_smith: { publisher: "Smithsonian Magazine", title: "Why Elizabeth Hamilton Is Deserving of a Musical of Her Own", url: "https://www.smithsonianmag.com/history/why-elizabeth-hamilton-deserving-musical-her-own-180958214/", note: "伊莱莎在汉密尔顿身后的工作" },
        h_room_compromise: { publisher: "Founders Online (National Archives)", title: "George Washington, Diary entry: 12 July 1790", url: "https://founders.archives.gov/documents/Washington/01-06-02-0001-0007-0012", note: "1790年7月首都与债务妥协的原始记录" },
        h_gilder_ham: { publisher: "Gilder Lehrman Institute", title: "Alexander Hamilton", url: "https://hamilton.gilderlehrman.org/person/alexander-hamilton", note: "汉密尔顿生平与关键文献" },
        h_burr_challenge: { publisher: "Gilder Lehrman Institute", title: "Aaron Burr Challenges Alexander Hamilton, 1804", url: "https://hamilton.gilderlehrman.org/supporting-document/aaron-burr-challenges-alexander-hamilton-1804", note: "1804年决斗挑战书信" },
        h_election_loc: { publisher: "Library of Congress", title: "Creating the United States: Election of 1800", url: "https://www.loc.gov/exhibits/creating-the-united-states/election-of-1800.html", note: "1800年大选与政党竞争" },
        h_chronicle: { publisher: "PBS American Experience", title: "Alexander Hamilton Chronology", url: "https://www.pbs.org/wgbh/americanexperience/features/alexander-hamilton-chronology/", note: "汉密尔顿生平年表" }
      },
      graph: {
        nodes: [
          { id: "alexander", name: "亚历山大·汉密尔顿", nameEn: "Alexander Hamilton", short: "汉密尔顿", role: "核心人物 · 移民、孤儿与首任财政部长", group: "核心", x: 385, y: 170,
            bio: "生于加勒比海尼维斯岛，少年时靠写作获得资助前往北美。独立战争中担任华盛顿副官，战后成为律师、制宪推动者与首任财政部长。音乐剧以他的笔与野心串起美国建国初期。",
            tracks: [1, 3, 23, 36, 45],
            sourceIds: ["h_brit", "h_nps", "h_gilder_ham"] },
          { id: "burr", name: "阿龙·伯尔", nameEn: "Aaron Burr", short: "伯尔", role: "旁白者 · 政敌与决斗对手", group: "核心", x: 305, y: 50,
            bio: "普林斯顿毕业生、律师与政治家，革命战争时期曾任军官。音乐剧中他既是叙述者，也是汉密尔顿一生的镜像：谨慎、等待、渴望权力，最终在1804年决斗中开枪击中汉密尔顿。",
            tracks: [2, 13, 22, 42, 43, 45],
            sourceIds: ["h_burr", "h_duel"] },
          { id: "eliza", name: "伊莱莎·斯凯勒·汉密尔顿", nameEn: "Elizabeth Schuyler Hamilton", short: "伊莱莎", role: "妻子 · 遗产的讲述者", group: "核心", x: 205, y: 292,
            bio: "纽约州政治家菲利普·斯凯勒之女，1780年与汉密尔顿结婚。音乐剧把她从一见钟情的少女写到独撑家庭、最终整理丈夫遗产的讲述者；历史上她长期致力于孤儿慈善与保存汉密尔顿的文件。",
            tracks: [10, 17, 23, 38, 41, 46],
            sourceIds: ["h_eliza", "h_eliza_smith"] },
          { id: "angelica", name: "安吉莉卡·斯凯勒·丘奇", nameEn: "Angelica Schuyler Church", short: "安吉莉卡", role: "姐姐 · 知己与政治对话者", group: "家人", x: 95, y: 172,
            bio: "伊莱莎的姐姐，1780年已嫁给英国国会议员约翰·丘奇。音乐剧把她写成与汉密尔顿智识相当的知己，并用《Satisfied》虚构了一段她为妹妹退让的内心独白。",
            tracks: [5, 11, 26, 38],
            sourceIds: ["h_angelica_oup", "h_angelica_nysm"] },
          { id: "washington", name: "乔治·华盛顿", nameEn: "George Washington", short: "华盛顿", role: "大陆军总司令与首任总统 · 汉密尔顿的统帅与总统", group: "政治", x: 590, y: 135,
            bio: "大陆军总司令、美国首任总统。1777 年，汉密尔顿成为大陆军总司令华盛顿的副官。1789 年，华盛顿出任总统，任命汉密尔顿为首任财政部长。两人既有深厚信任也有分歧；音乐剧用《History Has Its Eyes on You》和《One Last Time》写出他对继承者的告诫与退出。",
            tracks: [8, 19, 32],
            sourceIds: ["h_wash", "h_farewell"] },
          { id: "jefferson", name: "托马斯·杰斐逊", nameEn: "Thomas Jefferson", short: "杰斐逊", role: "国务卿 · 财政政策的政敌", group: "政治", x: 700, y: 54,
            bio: "美国第三任总统，1790年代任国务卿。他反对汉密尔顿的联邦财政计划与强势中央政府，音乐剧用两场《Cabinet Battle》呈现两人截然不同的国家愿景。",
            tracks: [24, 25, 28, 30, 31, 42],
            sourceIds: ["h_jefferson", "h_parties"] },
          { id: "madison", name: "詹姆斯·麦迪逊", nameEn: "James Madison", short: "麦迪逊", role: "制宪者 · 合作者与政敌", group: "政治", x: 505, y: 50,
            bio: "美国宪法的重要设计者，与汉密尔顿、杰伊合写《联邦党人文集》。1790年代他与汉密尔顿在国债与首都问题上达成妥协，随后又在财政与外交政策上成为对手。",
            tracks: [23, 25, 28, 31, 42],
            sourceIds: ["h_madison", "h_fed"] },
          { id: "king", name: "乔治三世", nameEn: "King George III", short: "乔治三世", role: "英国国王 · 英国王权的舞台化身", group: "政治", x: 705, y: 255,
            bio: "北美殖民地独立前的英国君主，英国王权的舞台化身。音乐剧用《You'll Be Back》《What Comes Next?》《I Know Him》三首独唱，以失恋口吻讲述北美独立，把英美关系戏仿成一段“分手”；他与北美独立运动构成阵营层面的时代背景，并非与汉密尔顿的私人恩怨或个人对立。",
            tracks: [7, 21, 33],
            sourceIds: ["h_king_royal", "h_king_loc"] },
          { id: "lafayette", name: "拉法叶侯爵", nameEn: "Marquis de Lafayette", short: "拉法叶", role: "法国志愿军官 · 战友", group: "革命", x: 630, y: 292,
            bio: "法国贵族出身的志愿军官，在北美独立战争中成为华盛顿麾下的重要将领，也是汉密尔顿与劳伦斯的朋友。音乐剧把他写成充满激情的年轻盟友，并以《Guns and Ships》展示他的说唱速度。",
            tracks: [18, 20],
            sourceIds: ["h_lafayette", "h_alliance"] },
          { id: "laurens", name: "约翰·劳伦斯", nameEn: "John Laurens", short: "劳伦斯", role: "南卡军官 · 挚友", group: "革命", x: 575, y: 410,
            bio: "南卡罗来纳军官与政治家，主张招募黑人士兵并废除奴隶制，是汉密尔顿的密友。1782年在南卡的一次小规模冲突中阵亡；音乐剧把他压缩进汉密尔顿的战争岁月。",
            tracks: [3, 4, 14, 18],
            sourceIds: ["h_laurens"] },
          { id: "mulligan", name: "赫拉克勒斯·穆里根", nameEn: "Hercules Mulligan", short: "穆里根", role: "纽约裁缝 · 革命同伴", group: "革命", x: 390, y: 410,
            bio: "纽约裁缝，与汉密尔顿在独立战争前后往来密切。音乐剧把他写成革命朋友圈的一员，用《The Story of Tonight》表现几位年轻人举杯相认的情谊。",
            tracks: [3, 4],
            sourceIds: ["h_mulligan"] },
          { id: "philip", name: "菲利普·汉密尔顿", nameEn: "Philip Hamilton", short: "菲利普", role: "长子 · 1801年决斗身亡", group: "家人", x: 160, y: 410,
            bio: "汉密尔顿与伊莱莎的长子。1801年，他因维护父亲名誉与乔治·伊克决斗而重伤身亡，年仅十九岁。音乐剧用《Blow Us All Away》《Stay Alive (Reprise)》《It's Quiet Uptown》把这一打击写成全剧情感转折。",
            tracks: [22, 39, 40, 41],
            sourceIds: ["h_philip", "h_duel"] },
          { id: "maria", name: "玛丽亚·雷诺兹", nameEn: "Maria Reynolds", short: "玛丽亚", role: "婚外情事件当事人", group: "其他", x: 100, y: 52,
            bio: "1791年夏在费城与汉密尔顿发生婚外情，其丈夫詹姆斯·雷诺兹随后以曝光相威胁索取钱财。1797年汉密尔顿公开小册子承认私情，音乐剧以《Say No to This》与《The Reynolds Pamphlet》呈现这一丑闻。",
            tracks: [27, 35, 37],
            sourceIds: ["h_maria_founders", "h_maria_pbs"] }
        ],
        relations: [
          { from: "alexander", to: "burr", kind: "complex", label: "亦敌亦友", shortLabel: "亦敌亦友", note: "两人同在纽约求学、参军、执业，却走上相反的权力道路；《Aaron Burr, Sir》与《The World Was Wide Enough》首尾呼应。", tracks: [2, 42, 43, 45], sourceIds: ["h_burr", "h_duel"] },
          { from: "alexander", to: "eliza", kind: "love", label: "夫妻", shortLabel: "夫妻", note: "1780年相识并结婚。音乐剧用《Helpless》写相遇、《That Would Be Enough》写家庭，再用《Burn》《It's Quiet Uptown》写裂痕与宽恕。", tracks: [10, 17, 38, 41], sourceIds: ["h_eliza", "h_morristown"] },
          { from: "alexander", to: "angelica", kind: "complex", label: "姻亲与知己", shortLabel: "知己/姻亲", note: "安吉莉卡是伊莱莎的姐姐，也是汉密尔顿长期通信的知己。《Satisfied》把她对汉密尔顿的欣赏写成舞台上的内心独白，但史实中没有依据表明她曾为妹妹让出婚约。", tracks: [11, 26], sourceIds: ["h_angelica_oup", "h_angelica_nysm"] },
          { from: "eliza", to: "angelica", kind: "kin", label: "姐妹", shortLabel: "姐妹", note: "斯凯勒家的姐妹，安吉莉卡与伊莱莎一生保持亲密通信；《The Schuyler Sisters》把她们与佩吉一同带上街头。", tracks: [5, 11], sourceIds: ["h_eliza", "h_angelica_nysm"] },
          { from: "alexander", to: "washington", kind: "mentor", label: "副官与统帅 · 财政部长与总统", shortLabel: "副官与统帅", note: "1777 年，汉密尔顿成为大陆军总司令华盛顿的副官。1789 年，华盛顿出任总统，任命汉密尔顿为首任财政部长。", tracks: [8, 16, 19, 32], sourceIds: ["h_wash"] },
          { from: "alexander", to: "jefferson", kind: "rival", label: "政敌", shortLabel: "政敌", note: "围绕国债、银行、外交与中央政府权力，两人在华盛顿内阁中针锋相对；《Cabinet Battle #1》《#2》把他们的辩论写成说唱对决。", tracks: [25, 30, 31], sourceIds: ["h_jefferson", "h_house_bank"] },
          { from: "jefferson", to: "madison", kind: "ally", label: "政治盟友", shortLabel: "盟友", note: "杰斐逊与麦迪逊共同反对汉密尔顿的财政政策，并在1790年代逐步组织起民主共和党。", tracks: [24, 28, 31], sourceIds: ["h_jefferson", "h_madison"] },
          { from: "alexander", to: "madison", kind: "complex", label: "合著者与政敌", shortLabel: "合作/对立", note: "两人曾与杰伊合写《联邦党人文集》，又在1790年围绕国债与首都选址达成政治妥协，随后成为政敌。", tracks: [23, 28, 31], sourceIds: ["h_fed", "h_compromise"] },
          { from: "alexander", to: "lafayette", kind: "ally", label: "战友", shortLabel: "战友", note: "拉法叶在革命战争中与汉密尔顿、劳伦斯结下友谊；《Guns and Ships》把他塑造成扭转战局的法国盟友。", tracks: [18, 20], sourceIds: ["h_lafayette"] },
          { from: "alexander", to: "laurens", kind: "ally", label: "挚友与战友", shortLabel: "挚友", note: "劳伦斯是汉密尔顿最亲近的朋友之一，两人都反对奴隶制；《The Story of Tonight》与《My Shot》写出他们的共同理想。", tracks: [3, 4, 14], sourceIds: ["h_laurens"] },
          { from: "laurens", to: "lafayette", kind: "ally", label: "战友", shortLabel: "战友", note: "劳伦斯与拉法叶在革命战争中并肩作战，也都是汉密尔顿年轻朋友圈的一员。", tracks: [4, 18], sourceIds: ["h_laurens", "h_lafayette"] },
          { from: "alexander", to: "mulligan", kind: "ally", label: "革命同伴", shortLabel: "同伴", note: "穆里根是汉密尔顿在纽约的革命同伴；音乐剧把两人与劳伦斯、拉法叶放在同一首举杯歌里。", tracks: [3, 4], sourceIds: ["h_mulligan"] },
          { from: "alexander", to: "king", kind: "background", label: "时代背景 · 英王与独立运动阵营", shortLabel: "时代背景", note: "汉密尔顿投身北美独立运动，乔治三世在剧中代表英国王权。虚线标出这场政治冲突的背景，不表示两人有私人恩怨。", tracks: [7, 21, 33], sourceIds: ["h_king_royal", "h_king_loc"] },
          { from: "alexander", to: "philip", kind: "kin", label: "父子", shortLabel: "父子", note: "汉密尔顿对长子寄予厚望；菲利普1801年决斗身亡后，他在《It's Quiet Uptown》中陷入悲痛。", tracks: [22, 39, 40, 41], sourceIds: ["h_philip"] },
          { from: "eliza", to: "philip", kind: "kin", label: "母子", shortLabel: "母子", note: "伊莱莎在儿子临终前与汉密尔顿一同守在床边；《Stay Alive (Reprise)》把家庭悲剧推向顶点。", tracks: [40, 41], sourceIds: ["h_eliza", "h_philip"] },
          { from: "alexander", to: "maria", kind: "complex", label: "婚外情与丑闻", shortLabel: "丑闻", note: "玛丽亚·雷诺兹与丈夫詹姆斯借曝光私情勒索汉密尔顿；汉密尔顿在1797年自行公开小册子，以私德换取政治清白。", tracks: [27, 37], sourceIds: ["h_maria_founders", "h_maria_pbs"] }
        ]
      },
      plot: {
        title: "舞台剧情时间线",
        intro: "按音乐剧演出顺序梳理；曲目号为站内精读曲目号，可直接跳转。舞台为了戏剧节奏压缩并重排了部分史实时间（例如把1800年大选放在菲利普之死之后），详见「历史时间线」与「传记史实 vs 舞台」。",
        items: [
          { id: "p1", time: "第一幕 · 开场", title: "一个孤儿是谁：加勒比出身与纽约登场", text: "伯尔以连串问句引出汉密尔顿的身世：私生子、孤儿、加勒比移民。随后场景转到1776年前后的纽约，汉密尔顿结识伯尔、劳伦斯、拉法叶与穆里根，众人唱出《My Shot》的野心。", tracks: [1, 2, 3, 4], sourceIds: ["h_musical", "h_brit", "h_nps"] },
          { id: "p2", time: "第一幕 · 1770年代", title: "小册子论战与英王的回应", text: "保王派牧师西伯里发表主张，汉密尔顿以《Farmer Refuted》当场反驳；英王乔治三世则以《You'll Be Back》警告殖民地不要离开。", tracks: [6, 7], sourceIds: ["h_musical", "h_farmer", "h_king_royal"] },
          { id: "p3", time: "第一幕 · 1776–1780", title: "战争、舞会与斯凯勒姐妹", text: "华盛顿急需副官，汉密尔顿在《Right Hand Man》中登场。莫里斯敦冬营的舞会上，汉密尔顿先后遇见安吉莉卡与伊莱莎，《Helpless》《Satisfied》以复调写出姐妹的不同视角，随后两人成婚。", tracks: [5, 8, 9, 10, 11, 12], sourceIds: ["h_musical", "h_wash", "h_morristown"] },
          { id: "p4", time: "第一幕 · 1777–1781", title: "副官、决斗规则与约克镇", text: "汉密尔顿与华盛顿因指挥权产生摩擦；劳伦斯在决斗中受伤引出《Ten Duel Commandments》。法国盟友拉法叶带来援军，约克镇战役以《Yorktown》收束第一幕的主要战争线。", tracks: [13, 14, 15, 16, 17, 18, 19, 20, 21], sourceIds: ["h_musical", "h_wash", "h_yorktown", "h_lafayette"] },
          { id: "p5", time: "第二幕 · 1787–1790", title: "制宪、内阁与《The Room Where It Happens》", text: "战争结束后，汉密尔顿投身法律与政治，在《Non-Stop》中一路写进华盛顿内阁。杰斐逊与麦迪逊登场，围绕联邦财政计划和首都选址展开博弈；伯尔则唱出被排除在权力密室之外的焦灼。", tracks: [23, 24, 25, 26, 28], sourceIds: ["h_musical", "h_constitution_doc", "h_compromise", "h_fed"] },
          { id: "p6", time: "第二幕 · 1791", title: "雷诺兹事件", text: "汉密尔顿在费城独自工作时遇到玛丽亚·雷诺兹，一段婚外情与随之而来的勒索由此展开，构成《Say No to This》的叙事。", tracks: [27], sourceIds: ["h_musical", "h_maria_founders", "h_maria_pbs"] },
          { id: "p7", time: "第二幕 · 1790年代", title: "两党之争与华盛顿告别", text: "杰斐逊、麦迪逊与伯尔在《Washington on Your Side》中结成反对汉密尔顿的阵线；华盛顿决定不再连任，以《One Last Time》向汉密尔顿口述告别演说。", tracks: [30, 31, 32, 33, 34], sourceIds: ["h_musical", "h_parties", "h_farewell"] },
          { id: "p8", time: "第二幕 · 1797", title: "雷诺兹小册子与焚信", text: "汉密尔顿为自证政治清白公开私情，《The Reynolds Pamphlet》引发众人嘲讽；伊莱莎在《Burn》中焚烧丈夫写给自己的信件，夫妻关系出现裂痕。", tracks: [35, 37, 38], sourceIds: ["h_musical", "h_burn_loc", "h_maria_pbs"] },
          { id: "p9", time: "第二幕 · 1801", title: "菲利普之死与宽恕", text: "长子菲利普为维护父亲名誉决斗重伤身亡。汉密尔顿与伊莱莎在《Stay Alive (Reprise)》中守在病床前，随后在《It's Quiet Uptown》中走过悲痛与宽恕。", tracks: [39, 40, 41], sourceIds: ["h_musical", "h_philip", "h_duel"] },
          { id: "p10", time: "第二幕 · 1800–1804", title: "1800年大选与威霍肯决斗", text: "汉密尔顿在《The Election of 1800》中支持杰斐逊而非伯尔，招致伯尔挑战。《Your Obedient Servant》《The World Was Wide Enough》把两人的决斗写成全剧终局；音乐剧把1800年大选放在菲利普去世之后。", tracks: [42, 43, 44, 45], sourceIds: ["h_musical", "h_election", "h_duel"] },
          { id: "p11", time: "终曲", title: "谁来讲述你的故事", text: "汉密尔顿死后，伊莱莎在《Who Lives, Who Dies, Who Tells Your Story》中整理他的遗稿并继续公共事业。音乐剧以“讲述”收束全剧，把历史的书写权交给留下来的人。", tracks: [46], sourceIds: ["h_musical", "h_eliza", "h_papers"] }
        ]
      },
      history: {
        title: "历史时间线",
        intro: "以下为真实历史背景，与舞台情节区分。每条后列出相关曲目与可核查的一手或机构资料。",
        items: [
          { id: "h1", year: "1755 / 1757", tag: "出生", title: "加勒比海的尼维斯岛", text: "亚历山大·汉密尔顿出生于尼维斯岛，关于出生年份有1755年与1757年两种说法；父亲离家后，他在圣克罗伊岛由母亲抚养，少年时期成为孤儿。", tracks: [1, 36], sourceIds: ["h_brit", "h_nps", "h_chronicle"] },
          { id: "h2", year: "1772", tag: "早年", title: "飓风信与离开加勒比", text: "1772年飓风袭击圣克罗伊，汉密尔顿写信向报纸描述灾情，文章引起关注，当地人士筹款送他到北美接受教育。音乐剧把这段经历放在《Hurricane》中回溯。", tracks: [1, 36], sourceIds: ["h_hurricane", "h_nps"] },
          { id: "h3", year: "1774–1775", tag: "论战", title: "国王学院与《The Farmer Refuted》", text: "汉密尔顿进入纽约的国王学院（今哥伦比亚大学）学习，并撰写小册子《The Farmer Refuted》回应保王派牧师西伯里；音乐剧把论战改写成说唱对决。", tracks: [6], sourceIds: ["h_farmer", "h_nps"] },
          { id: "h4", year: "1776–1777", tag: "独立战争", title: "纽约战事与华盛顿副官", text: "汉密尔顿在1776年组织炮兵连参加纽约战事，1777年加入华盛顿的军事家庭担任副官，长期负责文书与联络。", tracks: [8, 14, 16], sourceIds: ["h_nps", "h_wash"] },
          { id: "h5", year: "1778", tag: "国际同盟", title: "美法同盟与拉法叶", text: "1778年美法签订同盟条约，法国志愿军官拉法叶在北美参战；音乐剧《Guns and Ships》以夸张速度塑造这位法国盟友。", tracks: [18, 20], sourceIds: ["h_alliance", "h_lafayette"] },
          { id: "h6", year: "1780", tag: "家庭", title: "莫里斯敦相识与12月婚礼", text: "1780年初伊莱莎到莫里斯敦亲戚家小住，与汉密尔顿相识；同年12月14日两人在奥尔巴尼的斯凯勒庄园结婚。史实没有记载《A Winter's Ball》中“一场舞会定情”的具体场面。", tracks: [9, 10, 11], sourceIds: ["h_morristown", "h_eliza"] },
          { id: "h7", year: "1781", tag: "约克镇", title: "约克镇围城与英军投降", text: "美法联军包围约克镇，汉密尔顿在围攻中指挥一个步兵营参与攻取英军阵地。康沃利斯投降后，北美主要战事基本结束。", tracks: [19, 20], sourceIds: ["h_yorktown", "h_nps"] },
          { id: "h8", year: "1787", tag: "制宪", title: "费城制宪会议与六小时演讲", text: "6月18日，汉密尔顿在制宪会议上发表长篇演讲，提出十一点政府方案，包含强势行政元首与终身任职设想；方案未获采纳，但显示了他对强大中央政府的信念。", tracks: [23], sourceIds: ["h_constitution_doc", "h_constitution_loc"] },
          { id: "h9", year: "1787–1788", tag: "宪法", title: "《联邦党人文集》", text: "汉密尔顿与麦迪逊、杰伊以“Publius”为笔名发表系列文章，为宪法批准辩论；这些文章后来结集为《联邦党人文集》。", tracks: [23], sourceIds: ["h_fed"] },
          { id: "h10", year: "1789–1791", tag: "财政", title: "首任财政部长与财政计划", text: "汉密尔顿在华盛顿内阁任财政部长，推动联邦承接州债、设立中央银行与征税制度，1790年与杰斐逊、麦迪逊就首都选址达成妥协。", tracks: [25, 28], sourceIds: ["h_treasury", "h_bank", "h_room_compromise"] },
          { id: "h11", year: "1791–1797", tag: "丑闻", title: "雷诺兹事件与小册子", text: "1791年汉密尔顿与玛丽亚·雷诺兹发生婚外情并遭其丈夫勒索。1797年他公开小册子承认私情，以证明自己没有挪用公款。", tracks: [27, 35, 37, 38], sourceIds: ["h_maria_founders", "h_maria_pbs", "h_burn_loc"] },
          { id: "h12", year: "1796–1797", tag: "告别", title: "华盛顿告别演说与亚当斯政府", text: "华盛顿决定不再竞选连任，其告别演说由汉密尔顿协助起草；随后亚当斯就任总统，联邦党内部与内阁围绕政策出现新的分裂。", tracks: [32, 33, 34], sourceIds: ["h_farewell", "h_parties"] },
          { id: "h13", year: "1800", tag: "大选", title: "杰斐逊与伯尔的选举僵局", text: "1800年总统选举中杰斐逊与伯尔选举人票持平，最终由众议院表决选出杰斐逊。汉密尔顿公开支持杰斐逊，认为他比伯尔更不危险，这也加深了伯尔的敌意。", tracks: [42], sourceIds: ["h_election", "h_burr_1800", "h_election_loc"] },
          { id: "h14", year: "1801", tag: "家庭悲剧", title: "菲利普·汉密尔顿决斗身亡", text: "1801年11月，菲利普因维护父亲名誉与乔治·伊克决斗受伤，次日去世。汉密尔顿与伊莱莎的长子之死成为家庭转折。", tracks: [39, 40, 41], sourceIds: ["h_philip", "h_duel"] },
          { id: "h15", year: "1804", tag: "决斗", title: "威霍肯决斗与汉密尔顿之死", text: "7月11日，汉密尔顿与新泽西州威霍肯与副总统伯尔决斗，腹部中弹，次日逝世。音乐剧用《The World Was Wide Enough》呈现决斗，并让汉密尔顿在子弹时间中反思一生。", tracks: [43, 44, 45], sourceIds: ["h_duel", "h_burr_challenge"] },
          { id: "h16", year: "1804–1854", tag: "身后", title: "伊莱莎的后半生与遗产", text: "伊莱莎守寡五十年，参与创办纽约孤儿收容协会，并整理汉密尔顿的书信与文稿。音乐剧终曲把她写成了遗产的守护者与讲述者。", tracks: [46], sourceIds: ["h_eliza", "h_eliza_smith", "h_papers"] }
        ]
      },
      compare: {
        title: "传记史实 vs 舞台改编",
        sourceLabel: "传记史实 / 史料",
        stageLabel: "舞台音乐剧",
        note: "对照底本：朗·切尔诺（Ron Chernow）2004年传记《Alexander Hamilton》及18世纪原始文献；舞台作品：林-曼努尔·米兰达（Lin-Manuel Miranda）音乐剧《Hamilton》（2015年外百老汇首演，同年百老汇首演）。音乐剧大量取材于切尔诺传记，但压缩时间、合并人物并改写细节，并非历史纪录片。",
        rows: [
          { id: "c1", topic: "出身与早年", source: "汉密尔顿约1755年（一说1757年）生于尼维斯，童年在圣克罗伊度过。父亲离家、母亲去世后成为孤儿；1772年飓风信让他得到资助前往北美。", stage: "开场以“私生子、孤儿”的连串问句定调，把加勒比经历压缩成身份标签，并将早年创伤集中在《Hurricane》中回溯。", note: "舞台用身份与写作天赋快速建立人物；出生年份与早年经历在史学上仍有讨论空间。", tracks: [1, 36], sourceIds: ["h_brit", "h_hurricane", "h_nps"] },
          { id: "c2", topic: "与伊莱莎的相识与婚姻", source: "1780年初伊莱莎到莫里斯敦亲戚家小住，与汉密尔顿相识；同年12月14日在奥尔巴尼结婚。莫里斯敦那个冬天确有社交活动，但没有史料确定某一场“完美舞会”。", stage: "《A Winter's Ball》《Helpless》《Satisfied》把数周相识与求婚压缩成一场舞会和几首歌，并为安吉莉卡加入“为妹妹让爱”的内心独白。", note: "“舞会”有历史氛围作底，但具体场景与三角关系是舞台建构。", tracks: [9, 10, 11], sourceIds: ["h_morristown", "h_eliza"] },
          { id: "c3", topic: "安吉莉卡·斯凯勒", source: "安吉莉卡是伊莱莎的姐姐，1780年已嫁给英国国会议员约翰·丘奇。她与汉密尔顿长期通信，信中可见亲密与智识吸引，但没有证据表明她曾为妹妹放弃婚约。", stage: "《Satisfied》将安吉莉卡写成与汉密尔顿旗鼓相当的知己，用倒带式舞台调度展示她“把幸福让给妹妹”的一瞬。", note: "舞台放大了书信中的暧昧与才华共鸣，并以虚构的让爱提升悲剧感。", tracks: [5, 11, 26], sourceIds: ["h_angelica_oup", "h_angelica_nysm"] },
          { id: "c4", topic: "华盛顿的副官与约克镇", source: "汉密尔顿1777年加入华盛顿的军事家庭任副官，1781年因摩擦离开；约克镇围城期间他指挥步兵营参与攻取英军阵地。", stage: "《Right Hand Man》《History Has Its Eyes on You》《Yorktown》把多年副官生涯与战场功勋压缩成几首曲目，突出“等待机会—证明自己”的成长线。", note: "历史中的上下级关系复杂而漫长，舞台用父子般的师徒情感与战争合唱来概括。", tracks: [8, 19, 20], sourceIds: ["h_wash", "h_yorktown", "h_nps"] },
          { id: "c5", topic: "革命朋友圈", source: "劳伦斯、拉法叶、穆里根确实是独立战争时期与汉密尔顿有交集的人物，但出身、年龄、参战时间与交集各不相同；劳伦斯于1782年阵亡。", stage: "《My Shot》《The Story of Tonight》把四人写成在纽约酒馆相遇、举杯盟誓的“革命小队”，说唱接力式地呈现他们的共同野心。", note: "舞台将不同年份、不同地域的人物集中到同一场景，以群像呈现一代人的理想。", tracks: [3, 4, 18], sourceIds: ["h_lafayette", "h_laurens", "h_mulligan"] },
          { id: "c6", topic: "决斗文化与父子之死", source: "决斗在18世纪北美精英中以“荣誉”为名流行，但属违法。菲利普1801年因维护父亲名誉与乔治·伊克决斗身亡；1804年汉密尔顿与伯尔在威霍肯决斗，次日去世。", stage: "《Ten Duel Commandments》把决斗仪式写成十条说唱规则；《Blow Us All Away》《Stay Alive (Reprise)》《The World Was Wide Enough》将父子两代人的决斗并置，强化命运循环。", note: "舞台把决斗程序化、音乐化，并把汉密尔顿临终前的“内心独白”戏剧化。", tracks: [15, 39, 40, 45], sourceIds: ["h_duel", "h_philip", "h_burr_challenge"] },
          { id: "c7", topic: "“Burn”与信件", source: "伊莱莎写给汉密尔顿的信大多没有保存下来。美国国家公园管理局称她销毁了这些信，国会图书馆研究者则更谨慎地说她“可能”这样做；现存书信多由汉密尔顿写出。", stage: "《Burn》让伊莱莎在舞台上点燃丈夫的来信。历史中并没有这样一场公开焚信仪式；舞台把书信缺失的推测变成可见的决裂动作。", note: "“谁烧了信”在史料中只有间接证据；舞台选择用焚烧来给伊莱莎主体性与愤怒一个具体场景。", tracks: [38], sourceIds: ["h_burn_loc", "h_eliza"] },
          { id: "c8", topic: "制宪与《联邦党人文集》", source: "1787年6月18日汉密尔顿在制宪会议上发表约六小时演讲，提出十一点方案，主张强势行政与终身任职，方案未被采纳；此后他为宪法批准撰写《联邦党人文集》中的多数篇章。", stage: "《Non-Stop》把汉密尔顿的写作、制宪与组阁过程剪成高速蒙太奇，并穿插他与安吉莉卡、伊莱莎的书信往来。", note: "舞台把政治写作变成个人野心与关系网的交响，实际上制宪是一场漫长的集体谈判。", tracks: [23], sourceIds: ["h_constitution_doc", "h_fed", "h_constitution_loc"] },
          { id: "c9", topic: "结局与伊莱莎的遗产", source: "汉密尔顿1804年去世后，伊莱莎又生活了五十年；她参与创办纽约孤儿收容协会，整理丈夫文稿，保存其政治遗产，直到1854年去世。", stage: "终曲《Who Lives, Who Dies, Who Tells Your Story》让伊莱莎逐一细数自己完成的纪念工作，并以“谁来讲你的故事”把叙述权交给她。", note: "舞台把伊莱莎的半生事业压缩成一首终曲，侧重历史记忆与讲述者的主题。", tracks: [46], sourceIds: ["h_eliza", "h_eliza_smith", "h_papers"] }
        ]
      }
    },

    poto: {
      id: "poto",
      zh: "歌剧魅影",
      title: "The Phantom of the Opera",
      subtitle: "勒鲁小说 × 韦伯音乐剧",
      spoiler: "本页会透露《歌剧魅影》的人物关系、结局与“魅影”身份等关键情节。",
      trackTitles: POTO_TRACKS,
      sources: {
        p_gutenberg: { publisher: "Project Gutenberg", title: "Gaston Leroux, The Phantom of the Opera", url: "https://www.gutenberg.org/ebooks/175", note: "勒鲁1910年小说英文译本全文" },
        p_garnier: { publisher: "Palais Garnier", title: "History of the Palais Garnier", url: "https://www.palaisgarnier.paris/en/history", note: "加尼叶歌剧院建造历史与建筑传说" },
        p_opera_paris: { publisher: "Opéra national de Paris", title: "Palais Garnier", url: "https://www.operadeparis.fr/en/visits/palais-garnier", note: "巴黎国家歌剧院官方场馆介绍" },
        p_alw: { publisher: "Andrew Lloyd Webber Official", title: "The Phantom of the Opera", url: "https://www.andrewlloydwebber.com/show/the-phantom-of-the-opera", note: "韦伯官网剧目页与创作/首演信息" },
        p_official: { publisher: "The Phantom of the Opera Official Site", title: "The Phantom of the Opera", url: "https://www.phantomoftheopera.com/", note: "音乐剧官方网站" },
        p_opera_australia: { publisher: "Opera Australia", title: "The Phantom of the Opera: Made Easy", url: "https://www.artscentremelbourne.com.au/-/media/acm/files/events/2022/musicals/the-phantom-of-the-opera/opera-australia-phantom-made-easy-final.ashx", note: "舞台版剧情与人物导读（不同制作调度略有差异）" },
        p_mcgill: { publisher: "McGill Office for Science and Society", title: "Shedding Light on the Magical Finale of Phantom of the Opera", url: "https://www.mcgill.ca/oss/article/technology-history-general-science/shedding-light-magical-finale-phantom-opera", note: "舞台终场消失戏法的技术分析" },
        p_oup: { publisher: "Oxford University Press Blog", title: "The point of no return", url: "https://blog.oup.com/2012/10/phantom-of-the-opera-quiz/", note: "《歌剧魅影》小测：1986年伦敦首演与1988年百老汇开幕日期" }
      },
      graph: {
        nodes: [
          { id: "phantom", name: "魅影（埃里克）", nameEn: "The Phantom / Erik", short: "魅影", role: "核心人物 · 歌剧院幽灵与作曲家", group: "核心", x: 420, y: 170,
            bio: "戴面具的神秘人，住在歌剧院地下，声音与作曲才华令克里斯汀着迷。小说给出他的名字“埃里克”和更完整的过去；音乐剧保留面具、地下湖与音乐天才，却让他的身世更神秘。",
            tracks: [1, 6, 7, 16, 20, 21],
            sourceIds: ["p_gutenberg", "p_alw", "p_opera_australia"] },
          { id: "christine", name: "克里斯汀·达埃", nameEn: "Christine Daaé", short: "克里斯汀", role: "核心人物 · 年轻女高音", group: "核心", x: 165, y: 170,
            bio: "瑞典小提琴手之女，父亲去世后由瓦莱里乌斯夫妇带到法国。她相信父亲许诺的“音乐天使”，在魅影的教导下成为歌剧院新星，也在拉乌尔的爱情与魅影的控制之间挣扎。",
            tracks: [3, 4, 5, 6, 7, 13, 18, 20, 21],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "raoul", name: "拉乌尔·德·夏尼子爵", nameEn: "Vicomte Raoul de Chagny", short: "拉乌尔", role: "核心人物 · 童年玩伴与恋人", group: "核心", x: 88, y: 50,
            bio: "克里斯汀童年时的玩伴，长大后成为法国贵族军官。他认出舞台上的克里斯汀并追求她，在屋顶向她许诺保护，也在终局中与魅影正面对峙。",
            tracks: [3, 4, 5, 12, 13, 14, 21],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "carlotta", name: "卡洛塔·朱迪切利", nameEn: "Carlotta Giudicelli", short: "卡洛塔", role: "歌剧院首席女高音", group: "歌剧院", x: 95, y: 292,
            bio: "歌剧院的首席女高音，脾气与嗓音同样突出。魅影要求由克里斯汀接替她出演《Il Muto》主角，卡洛塔愤而罢演，却在随后演出中遭遇魅影的报复。",
            tracks: [3, 10, 11],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "piangi", name: "乌巴尔多·皮昂吉", nameEn: "Ubaldo Piangi", short: "皮昂吉", role: "歌剧院首席男高音", group: "歌剧院", x: 220, y: 410,
            bio: "歌剧院的首席男高音，卡洛塔的舞台搭档。在《唐璜的胜利》首演中，他被魅影杀害并取代，成为终局追杀与悲剧的导火索之一。",
            tracks: [10, 11, 20, 21],
            sourceIds: ["p_opera_australia", "p_alw"] },
          { id: "giry", name: "吉里夫人", nameEn: "Madame Giry", short: "吉里夫人", role: "芭蕾教师 · 知情者与引路人", group: "歌剧院", x: 620, y: 170,
            bio: "歌剧院芭蕾教师，知晓魅影的过去并在他与剧院之间传递指示。小说中她原是五号包厢的引座员，音乐剧则把她改为芭蕾教师，并在终局带拉乌尔深入地下。",
            tracks: [4, 9, 10, 17, 21],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "meg", name: "梅格·吉里", nameEn: "Meg Giry", short: "梅格", role: "芭蕾舞者 · 克里斯汀的同伴", group: "歌剧院", x: 655, y: 292,
            bio: "吉里夫人之女，歌剧院芭蕾舞团成员，也是克里斯汀的舞伴与朋友。小说与音乐剧都保留了她与克里斯汀的同伴关系。",
            tracks: [4, 5, 9],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "firmin", name: "菲尔曼先生", nameEn: "Monsieur Firmin", short: "菲尔曼", role: "歌剧院新任经理之一", group: "歌剧院", x: 490, y: 50,
            bio: "接掌歌剧院的经理之一，与安德烈共同收到署名 O.G. 的神秘来信和魅影的种种要求，在《Notes / Prima Donna》中焦头烂额。",
            tracks: [10, 17],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "andre", name: "安德烈先生", nameEn: "Monsieur André", short: "安德烈", role: "歌剧院新任经理之一", group: "歌剧院", x: 700, y: 52,
            bio: "歌剧院的另一位新任经理，与菲尔曼共同应对魅影的索函、票房与演出安排；两人常以喜剧二重唱的方式出现。",
            tracks: [10, 17],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "buquet", name: "约瑟夫·布凯", nameEn: "Joseph Buquet", short: "布凯", role: "舞台工人 · 传闻的讲述者", group: "歌剧院", x: 330, y: 292,
            bio: "歌剧院舞台工人，向年轻舞者讲述歌剧院幽灵的传闻；随后被发现吊死在后台。他的死让“幽灵”从传闻变成剧院里的恐惧。",
            tracks: [9],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "daroga", name: "达洛加（波斯人）", nameEn: "The Persian / Daroga", short: "达洛加", role: "仅小说 · 追查者与叙述者", group: "原著小说", x: 285, y: 50,
            bio: "小说中的重要人物：曾任波斯警察的达洛加熟悉埃里克的过去，在巴黎暗中调查歌剧院幽灵，并在终局带拉乌尔进入地下迷宫。音乐剧删去了这个角色，其部分引路功能由吉里夫人承担。",
            tracks: [19, 21],
            sourceIds: ["p_gutenberg", "p_opera_australia"] }
        ],
        relations: [
          { from: "phantom", to: "christine", kind: "complex", label: "师生与控制", shortLabel: "师生/执念", note: "魅影自称音乐天使，通过镜子与梦中的声音指导克里斯汀；他既是她音乐才华的启蒙者，也是以恐惧控制她的绑架者。", tracks: [4, 5, 6, 7, 20, 21], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { from: "christine", to: "raoul", kind: "love", label: "恋人与童年好友", shortLabel: "恋人/旧友", note: "两人童年时听克里斯汀父亲拉琴讲故事，重逢后相爱；《All I Ask of You》是他们互诉承诺的二重唱，也直接激怒了魅影。", tracks: [5, 12, 13, 14], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { from: "phantom", to: "raoul", kind: "rival", label: "情敌与对立", shortLabel: "情敌/对立", note: "魅影视拉乌尔为夺走克里斯汀的对手，在《All I Ask of You (Reprise)》中威胁他；终局里拉乌尔追入地下，与魅影正面对决。", tracks: [14, 21], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { from: "phantom", to: "carlotta", kind: "rival", label: "对立与报复", shortLabel: "对立", note: "魅影要求让克里斯汀顶替卡洛塔主演《Il Muto》；卡洛塔愤然离开后，魅影在演出中制造灾难，使她的嗓子受辱。", tracks: [10, 11], sourceIds: ["p_opera_australia", "p_alw"] },
          { from: "carlotta", to: "piangi", kind: "ally", label: "舞台搭档", shortLabel: "舞台搭档", note: "卡洛塔与皮昂吉分别是歌剧院的首席女高音与男高音，常在舞台上搭档，也在后台共同面对魅影的干预。", tracks: [10, 11], sourceIds: ["p_opera_australia"] },
          { from: "carlotta", to: "christine", kind: "rival", label: "首席之争与替代", shortLabel: "替代/竞争", note: "克里斯汀先以替补身份登台，后来在魅影安排下取代卡洛塔主演《Il Muto》，两人关系被剧院权力与魅影的干预推向对立。", tracks: [3, 10, 11], sourceIds: ["p_opera_australia", "p_official"] },
          { from: "phantom", to: "giry", kind: "complex", label: "旧识与传令", shortLabel: "旧识/传令", note: "吉里夫人知晓魅影的存在并替他传递信件与指令，也警告他不要伤害克里斯汀；终局时她带拉乌尔进入地下通道。", tracks: [10, 17, 21], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { from: "giry", to: "meg", kind: "kin", label: "母女", shortLabel: "母女", note: "梅格是吉里夫人的女儿，母女都在歌剧院芭蕾舞团；小说中吉里夫人是五号包厢引座员，梅格是芭蕾舞者。", tracks: [4, 9], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { from: "meg", to: "christine", kind: "ally", label: "舞伴好友", shortLabel: "舞伴好友", note: "梅格与克里斯汀同在芭蕾舞团，是她的同伴；在克里斯汀成名后仍关心她的状况。", tracks: [4, 5], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { from: "phantom", to: "firmin", kind: "rival", label: "威胁与索函", shortLabel: "威胁/索函", note: "魅影以 O.G. 署名向新任经理菲尔曼与安德烈索要五号包厢、演出安排与报酬，并以威胁迫使剧院服从。", tracks: [10, 17], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { from: "phantom", to: "andre", kind: "rival", label: "威胁与索函", shortLabel: "威胁/索函", note: "安德烈与菲尔曼一同收到魅影的索函，在经理办公室里争论对策，却无法摆脱他的控制。", tracks: [10, 17], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { from: "firmin", to: "andre", kind: "ally", label: "经理搭档", shortLabel: "经理搭档", note: "两位新任经理共同接管歌剧院，在魅影的要求、卡洛塔的脾气与票房压力之间左右为难。", tracks: [10, 17], sourceIds: ["p_opera_australia", "p_official"] },
          { from: "phantom", to: "buquet", kind: "rival", label: "传闻与被害", shortLabel: "传闻/被害", note: "布凯向舞者们讲述幽灵传闻，随后被发现吊死在后台；音乐剧并未正面展示凶手，但死亡让魅影的威胁变得具体。", tracks: [9, 10], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { from: "phantom", to: "daroga", kind: "complex", label: "旧识与追查", shortLabel: "旧识/追查", note: "小说中达洛加曾在波斯与埃里克相识，后来在巴黎追查他的下落，并在终局带拉乌尔进入地下；音乐剧没有这个角色。", tracks: [19, 21], sourceIds: ["p_gutenberg"] },
          { from: "daroga", to: "raoul", kind: "ally", label: "小说中的向导", shortLabel: "向导/盟友", note: "小说结尾，达洛加为拉乌尔带路，帮助他找到克里斯汀与魅影的巢穴；音乐剧中这一功能由吉里夫人承担。", tracks: [21], sourceIds: ["p_gutenberg", "p_opera_australia"] }
        ]
      },
      plot: {
        title: "舞台剧情时间线",
        intro: "按1986年音乐剧的演出顺序整理，曲目号可直接跳转到站内精读。不同制作与巡演版在调度、服装与个别细节上可能不同。",
        items: [
          { id: "pp1", time: "序幕 · 1905 / 1881", title: "拍卖会与吊灯倒转", text: "1905年，年迈的拉乌尔在歌剧院拍卖会上买下第665号音乐盒。拍卖师展示第666号物品——修复后的吊灯；吊灯亮起，时间倒转回1881年的歌剧院。", tracks: [1, 2], sourceIds: ["p_alw", "p_opera_australia", "p_official"] },
          { id: "pp2", time: "第一幕 · 排练日", title: "《Think of Me》与替补登台", text: "歌剧院正在排练，首席女高音卡洛塔因不满新经理与神秘来信而罢演。芭蕾舞者克里斯汀被推上舞台代唱《Think of Me》，一鸣惊人，台下的拉乌尔认出了童年玩伴。", tracks: [3, 4], sourceIds: ["p_opera_australia", "p_official"] },
          { id: "pp3", time: "第一幕 · 化妆间", title: "镜后的音乐天使", text: "克里斯汀向化妆镜祈求“音乐天使”出现，镜中传来熟悉的声音。《Little Lotte / The Mirror》中，镜子滑开，魅影现身并将她引入地下通道。", tracks: [4, 5, 6], sourceIds: ["p_opera_australia", "p_official"] },
          { id: "pp4", time: "第一幕 · 地下湖", title: "音乐课与地下巢穴", text: "魅影带克里斯汀乘船穿过地下湖，来到烛光环绕的巢穴，以《The Music of the Night》向她展示音乐的世界。克里斯汀好奇揭下面具，看见他的脸；魅影在《I Remember / Stranger Than You Dreamt It》中从愤怒转为脆弱。", tracks: [6, 7, 8], sourceIds: ["p_opera_australia", "p_gutenberg"] },
          { id: "pp5", time: "第一幕 · 剧院后台", title: "神秘来信与《Il Muto》", text: "魅影以署名 O.G. 的信件要求剧院让克里斯汀主演《Il Muto》、保留五号包厢。经理与卡洛塔试图违抗，结果卡洛塔在演出中出丑；《Magical Lasso》则让布凯的传闻与死亡笼罩后台。", tracks: [9, 10, 11], sourceIds: ["p_opera_australia", "p_official"] },
          { id: "pp6", time: "第一幕 · 屋顶", title: "《All I Ask of You》与吊灯坠落", text: "克里斯汀把拉乌尔带到屋顶，向他讲述魅影的事；拉乌尔承诺保护她，两人以《All I Ask of You》互诉衷肠。魅影在暗处听见一切，以重现曲结尾，吊灯在剧院中坠落，第一幕在混乱中结束。", tracks: [12, 13, 14], sourceIds: ["p_opera_australia", "p_alw", "p_official"] },
          { id: "pp7", time: "第二幕 · 化装舞会", title: "《Masquerade》与《唐璜的胜利》", text: "半年后，歌剧院举行化装舞会，魅影化装成红死病形象出现，当众交出自己新写的歌剧《Don Juan Triumphant》乐谱，命令剧院排演并由克里斯汀主演；克里斯汀与拉乌尔则面临是否配合的两难。", tracks: [15, 16, 17], sourceIds: ["p_opera_australia", "p_official"] },
          { id: "pp8", time: "第二幕 · 墓园与首演", title: "父亲之墓与《The Point of No Return》", text: "克里斯汀在父亲墓前唱出《Wishing You Were Somehow Here Again》，魅影的声音再次引诱她；拉乌尔赶到，三人陷入《Wandering Child》的对峙。随后《Don Juan Triumphant》首演，克里斯汀在舞台上认出魅影，掀开他的面具，剧院大乱。", tracks: [18, 19, 20], sourceIds: ["p_opera_australia", "p_official"] },
          { id: "pp9", time: "第二幕 · 终局", title: "地下追逐、吻与放逐", text: "魅影把克里斯汀掳回地下巢穴，拉乌尔在吉里夫人带领下追入。魅影以拉乌尔性命逼迫克里斯汀选择；克里斯汀没有屈服，而是吻了他并说出“你并不孤单”。魅影在震惊与崩溃中放走两人，克里斯汀把戒指还给他；魅影消失在斗篷与王座之后，生死留白。", tracks: [21], sourceIds: ["p_opera_australia", "p_mcgill", "p_official"] }
        ]
      },
      history: {
        title: "历史、文学与舞台时间线",
        intro: "把真实剧院史、勒鲁小说与音乐剧改编分开看：加尼叶宫确实有地下蓄水结构，1896年也真的发生过吊灯配重坠落事故，但“魅影”是勒鲁在1910年小说中创造的角色。",
        items: [
          { id: "ph1", year: "1861–1875", tag: "真实建筑", title: "加尼叶宫建成开放", text: "建筑师夏尔·加尼叶（Charles Garnier）设计的巴黎歌剧院于1875年1月5日正式启用，即今天的加尼叶宫（Palais Garnier）。它并非魅影所建，但后来成为小说与音乐剧的地标。", tracks: [2], sourceIds: ["p_garnier", "p_opera_paris"] },
          { id: "ph2", year: "19世纪", tag: "真实建筑", title: "地下蓄水与“湖”的传说", text: "加尼叶宫地下确有用于消防与地下水的蓄水池/水箱，施工时积水形成“湖”的说法。勒鲁把这一真实建筑细节写进小说，变成魅影划船穿行的地下湖。", tracks: [7], sourceIds: ["p_garnier", "p_opera_paris", "p_gutenberg"] },
          { id: "ph3", year: "1896", tag: "真实事故", title: "吊灯配重坠落", text: "1896年5月，加尼叶宫演出时吊灯的一件配重坠落，造成一名观众死亡；整盏吊灯并未像小说与音乐剧中那样砸向观众席。勒鲁在小说里把事故改写成吊灯整盏坠落，音乐剧则把它变成第一幕结尾的舞台奇观。", tracks: [1, 14, 16], sourceIds: ["p_garnier", "p_opera_paris", "p_opera_australia"] },
          { id: "ph4", year: "1909–1910", tag: "小说出版", title: "勒鲁《歌剧魅影》连载并成书", text: "加斯东·勒鲁的小说《Le Fantôme de l'Opéra》于1909年9月23日至1910年1月8日在《Le Gaulois》连载，1910年出版单行本。小说把歌剧院的地下湖、五号包厢、吊灯事故与“幽灵”传闻编织成一个完整故事。", tracks: [1, 2], sourceIds: ["p_gutenberg", "p_garnier"] },
          { id: "ph5", year: "1986", tag: "音乐剧首演", title: "韦伯音乐剧伦敦首演", text: "安德鲁·劳埃德·韦伯作曲、查尔斯·哈特作词、理查德·斯蒂尔戈与韦伯编剧的音乐剧《The Phantom of the Opera》于1986年10月9日在伦敦女王陛下剧院首演，哈罗德·普林斯执导，迈克尔·克劳福德、莎拉·布莱曼与史蒂夫·巴顿主演。", tracks: [1, 6, 7], sourceIds: ["p_alw", "p_official", "p_oup"] },
          { id: "ph6", year: "1988", tag: "百老汇", title: "百老汇首演与长期演出", text: "1988年1月26日，该剧在纽约威严剧院（Majestic Theatre）开幕，原伦敦主演阵容领衔。它后来成为百老汇历史上演出时间最长的剧目之一，并衍生出多国版本与巡演。", tracks: [10, 13, 16], sourceIds: ["p_alw", "p_official", "p_oup"] }
        ]
      },
      compare: {
        title: "小说原著 vs 舞台音乐剧",
        sourceLabel: "勒鲁小说（1910）",
        stageLabel: "韦伯音乐剧（1986）",
        note: "对照底本：加斯东·勒鲁（Gaston Leroux）小说《Le Fantôme de l'Opéra》（1909–1910连载，1910出版）；舞台作品：安德鲁·劳埃德·韦伯音乐剧《The Phantom of the Opera》（1986年伦敦首演）。音乐剧保留了小说的人物骨架与歌剧院传说，但对人物身世、配角功能和结局处理做了大幅改写；不同舞台版本的调度也有差异。",
        rows: [
          { id: "pc1", topic: "魅影的身份与名字", source: "小说中的魅影名叫埃里克（Erik），容貌畸形，曾是建筑师、工程师与魔术师，参与过歌剧院相关工程，并有在波斯宫廷的经历。结尾他放走克里斯汀与拉乌尔后，三周后报纸刊登“Erik is dead”。", stage: "音乐剧几乎不称呼“埃里克”，更强调他是天才作曲家与克里斯汀的音乐导师；过去被留白，终局以斗篷消失或王座后消失留下生死悬念，不同版本调度不同。", note: "音乐剧把小说中复杂的冒险与波斯背景删去，集中为“音乐天才—面具—占有欲—被爱救赎”的悲剧。", tracks: [6, 7, 8, 21], sourceIds: ["p_gutenberg", "p_alw", "p_mcgill"] },
          { id: "pc2", topic: "克里斯汀的出身", source: "克里斯汀是瑞典小提琴手之女，母亲早逝；父亲去世后，瓦莱里乌斯夫妇把她带到法国。她相信父亲许诺的“音乐天使”，并在巴黎歌剧院学习声乐。", stage: "音乐剧开场时她是歌剧院芭蕾舞团的群舞演员，随后以替补身份一唱成名；《Wishing You Were Somehow Here Again》把她在父亲墓前的思念集中成一场独唱。", note: "舞台把她从“被保护的外来少女”改写为剧院内部成长的舞者，使替补登台与成名更具戏剧性。", tracks: [3, 4, 18], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "pc3", topic: "拉乌尔与三角关系", source: "拉乌尔是夏尼子爵，克里斯汀童年的玩伴。小说中他在歌剧院认出她，追求并保护她，但她一度被魅影带走；两人的感情线与魅影的威胁交织。", stage: "音乐剧以《All I Ask of You》把拉乌尔塑造成温柔、正直的保护者，并让魅影在暗处听见二重唱，从而触发第一幕结尾的吊灯坠落。", note: "小说与音乐剧都以三角关系为核心，但音乐剧用屋顶二重唱把情感冲突压缩成一首标志性曲目。", tracks: [5, 12, 13, 14], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "pc4", topic: "镜子与地下湖", source: "小说中魅影通过化妆间的镜子/暗门把克里斯汀带入地下，地下有湖、小船与巢穴。这些设定取材于加尼叶宫真实的地下蓄水与暗道传闻。", stage: "1986年音乐剧把穿衣镜设计成可以滑开的舞台机关：克里斯汀对镜歌唱，镜子打开，魅影从镜后出现。镜子成为全剧最著名的视觉转场之一。", note: "小说依靠叙述营造暗道的神秘，音乐剧则用可见的舞台机关把“镜后有人”当场呈现给观众。", tracks: [5, 6], sourceIds: ["p_gutenberg", "p_garnier", "p_opera_australia"] },
          { id: "pc5", topic: "吊灯事故", source: "真实历史中，1896年5月加尼叶宫吊灯的配重坠落，造成一人死亡，吊灯本体并未整个坠落。勒鲁在小说中把事故夸张成整盏吊灯砸向观众席，作为魅影制造的灾难之一。", stage: "音乐剧把吊灯坠落放在第一幕结尾（《All I Ask of You (Reprise)》之后），作为幕间转折和视觉奇观；序幕则用拍卖会上的吊灯升起把时间倒转回1881年。", note: "小说与音乐剧都把真实事故元素升级为舞台/叙事高潮，但位置与功能不同。", tracks: [1, 14, 16], sourceIds: ["p_garnier", "p_opera_paris", "p_opera_australia"] },
          { id: "pc6", topic: "吉里夫人、梅格与达洛加", source: "小说中吉里夫人是五号包厢的引座员，女儿梅格是芭蕾舞者；来自波斯的达洛加（Daroga）是重要配角，熟悉埃里克的过去，并在结尾带拉乌尔找到地下巢穴。", stage: "音乐剧删除了达洛加，把吉里夫人改为芭蕾教师，让她掌握魅影的旧事并在终局为拉乌尔引路；梅格仍是芭蕾舞者与克里斯汀的同伴。", note: "舞台通过合并角色缩减人物线，使吉里夫人承担“知情者+引路人”的双重功能。", tracks: [4, 9, 10, 21], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "pc7", topic: "剧中剧与皮昂吉", source: "小说中《Don Juan Triumphant》是魅影创作的歌剧，克里斯汀在首演中担纲女主角；小说并没有名为皮昂吉的首席男高音角色，也没有音乐剧里的滑稽歌剧《Il Muto》。", stage: "音乐剧新增了戏仿喜歌剧《Il Muto》（《Poor Fool, He Makes Me Laugh》）与首席男高音皮昂吉，用它们制造喜剧、展示卡洛塔与克里斯汀的替代关系，并让皮昂吉在《Don Juan Triumphant》首演中被魅影杀害。", note: "《Il Muto》与皮昂吉都是音乐剧的舞台创造，用来补足配角冲突与终局动机。", tracks: [10, 11, 20], sourceIds: ["p_gutenberg", "p_opera_australia", "p_alw"] },
          { id: "pc8", topic: "剧院经理的名字", source: "小说中歌剧院的两位经理是菲尔曼·理查（Firmin Richard）与阿尔芒·蒙沙尔曼（Armand Moncharmin），他们收到署名 O.G. 的信件并被要求保留五号包厢。", stage: "音乐剧把两位经理改为菲尔曼先生（Monsieur Firmin）与安德烈先生（Monsieur André），并让他们在《Notes / Prima Donna》中以喜剧二重唱处理魅影的索函。", note: "角色名字与关系被重组，但“经理与魅影的索函对抗”这一喜剧功能保留了下来。", tracks: [10, 17], sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "pc9", topic: "终局：吻与结局", source: "小说中克里斯汀以吻安抚埃里克，埃里克放走她与拉乌尔；他告诉达洛加自己不久于人世，三周后《L'Époque》刊登“Erik is dead”，达洛加成为讲述这段往事的人。", stage: "音乐剧终场克里斯汀吻魅影后，他放走她与拉乌尔；克里斯汀把戒指还给他，魅影在斗篷/王座后消失，拉乌尔与吉里夫人目睹这一幕。舞台没有明确交代魅影之后是否死亡。", note: "小说给出明确的死亡结局与波斯人叙述者；音乐剧则把结局留在消失戏法与情感留白中。", tracks: [21], sourceIds: ["p_gutenberg", "p_opera_australia", "p_mcgill"] }
        ]
      }
    }
  };

  var TABS = ["graph", "plot", "history", "compare"];
  var state = {
    open: false,
    show: "hamilton",
    revealed: false,
    tab: "graph",
    collapsed: false,
    selected: { hamilton: "alexander", poto: "phantom" },
    artwork: null,
    artworkTrigger: null,
    lastFocus: null
  };
  var dialogEl = null;
  var booted = false;
  var COLLAPSE_MIN_SCROLL = 28;
  var RESTORE_UP_DELTA = 12;
  var RECOLLAPSE_DOWN_DELTA = 16;
  var scrollState = { lastTop: 0, peakTop: 0, resumeTop: 0, lastMax: null };

  function esc(s) {
    if (window.ME && typeof window.ME.esc === "function") return window.ME.esc(s);
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function currentShow() {
    var id = window.MUSICAL_CURRENT_SHOW;
    if (!id && document.documentElement && document.documentElement.getAttribute) {
      id = document.documentElement.getAttribute("data-show");
    }
    if (!id && document.body && document.body.getAttribute) {
      id = document.body.getAttribute("data-show");
    }
    return ATLAS[id] ? id : "hamilton";
  }

  function getURLSearchParams() {
    if (typeof window !== "undefined" && window.URLSearchParams) return window.URLSearchParams;
    if (typeof URLSearchParams !== "undefined") return URLSearchParams;
    return null;
  }

  function readQuery() {
    var USP = getURLSearchParams();
    if (!USP || typeof window === "undefined" || !window.location) return null;
    try { return new USP(window.location.search || ""); } catch (e) { return null; }
  }

  function queryAtlasWanted() {
    var q = readQuery();
    if (!q) return false;
    var v = q.get("atlas");
    return v === "1" || v === "true";
  }

  function queryShow() {
    var q = readQuery();
    if (!q) return null;
    var s = q.get("show");
    return s && ATLAS[s] ? s : null;
  }

  function syncUrl(isOpen) {
    if (typeof window === "undefined" || !window.location) return;
    var USP = getURLSearchParams();
    if (!USP) return;
    var q;
    try { q = new USP(window.location.search || ""); } catch (e) { return; }
    if (isOpen) q.set("atlas", "1");
    else q.delete("atlas");
    var qs = q.toString();
    var path = window.location.pathname || "";
    var hash = window.location.hash || "";
    var url = path + (qs ? "?" + qs : "") + hash;
    if (window.history && typeof window.history.replaceState === "function") {
      try { window.history.replaceState(window.history.state || null, "", url); } catch (e) {}
    }
  }

  function ensureStyles() {
    if (typeof document === "undefined") return;
    if (document.getElementById && document.getElementById("atlasStyles")) return;
    if (document.querySelector && document.querySelector('link[href="assets/atlas.css"]')) return;
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "assets/atlas.css";
    link.id = "atlasStyles";
    (document.head || document.documentElement).appendChild(link);
  }

  function tabsFor(show) {
    return [
      { id: "graph", label: "人物关系", shortLabel: "人物" },
      { id: "plot", label: "剧情时间线", shortLabel: "剧情" },
      { id: "history", label: "历史时间线", shortLabel: "历史" },
      { id: "compare", label: show.id === "poto" ? "小说 vs 音乐剧" : "史实 vs 舞台", shortLabel: "对照" }
    ];
  }

  function nodeMap(show) {
    var map = {};
    show.graph.nodes.forEach(function (n) { map[n.id] = n; });
    return map;
  }

  function selectedId(show) {
    if (!state.selected[show.id] || !nodeMap(show)[state.selected[show.id]]) {
      state.selected[show.id] = show.graph.nodes[0].id;
    }
    return state.selected[show.id];
  }

  function neighborsOf(show, id) {
    var out = {};
    show.graph.relations.forEach(function (r) {
      if (r.from === id) out[r.to] = true;
      if (r.to === id) out[r.from] = true;
    });
    return out;
  }

  function relationsOf(show, id) {
    return show.graph.relations.filter(function (r) {
      return r.from === id || r.to === id;
    });
  }

  function trackHref(showId, n) {
    return "?show=" + encodeURIComponent(showId) + "&n=" + encodeURIComponent(n) + "&view=study";
  }

  function trackLink(showId, n) {
    var show = ATLAS[showId];
    var title = show.trackTitles[n - 1] || ("第 " + n + " 首");
    return '<a class="atlas-track" href="' + esc(trackHref(showId, n)) + '" data-atlas-track="' + showId + ":" + n +
      '" data-show="' + showId + '" data-n="' + n + '" title="跳转到《' + esc(show.zh) + "》第 " + n + ' 首精读">' +
      '<span class="atlas-track-n">' + pad2(n) + "</span><span>" + esc(title) + "</span></a>";
  }

  function trackRow(showId, nums) {
    if (!nums || !nums.length) return "";
    return '<div class="atlas-tracks"><span class="atlas-tracks-label">相关曲目</span><div class="atlas-track-list">' +
      nums.map(function (n) { return trackLink(showId, n); }).join("") + "</div></div>";
  }

  function sourceInline(show, ids) {
    if (!ids || !ids.length) return "";
    var seen = {};
    var links = [];
    ids.forEach(function (id) {
      if (seen[id] || !show.sources[id]) return;
      seen[id] = true;
      var s = show.sources[id];
      links.push('<a class="atlas-src" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer" data-atlas-source="' + id +
        '" title="' + esc(s.note) + '">' + esc(s.publisher) + " · " + esc(s.title) + "</a>");
    });
    if (!links.length) return "";
    return '<div class="atlas-src-row"><span class="atlas-src-label">出处</span>' + links.join("") + "</div>";
  }

  function englishName(node) {
    return (node && (node.nameEn || node.name)) || "";
  }

  function wrapName(name) {
    var s = String(name || "").replace(/\s+/g, " ").trim();
    if (s.length <= 14) return [s];
    var words = s.split(" ");
    if (words.length === 1) return [s];
    var best = null;
    for (var i = 1; i < words.length; i++) {
      var a = words.slice(0, i).join(" ");
      var b = words.slice(i).join(" ");
      var score = Math.max(a.length, b.length) * 100 + Math.abs(a.length - b.length);
      if (!best || score < best.score) best = { lines: [a, b], score: score };
    }
    return best ? best.lines : [s];
  }

  /* ---------------- 馆藏肖像与矢量剪影 ---------------- */

  function portraitFor(node) {
    if (!node || !node.id) return null;
    var map = (typeof window !== "undefined" && window.ATLAS_PORTRAITS) || null;
    if (!map || typeof map !== "object") return null;
    var p = map[node.id];
    if (!p || typeof p !== "object") return null;
    var src = typeof p.src === "string" ? p.src.trim() : "";
    if (!src || /^\s*javascript:/i.test(src)) return null;
    return p;
  }

  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = (h * 16777619) >>> 0;
    }
    return h;
  }

  var SILHOUETTE_OVERRIDES = {
    alexander: { head: 14.6, shoulder: 31.2, hair: 0.4, crown: 0.8, collar: 0.4 },
    burr: { head: 14.9, shoulder: 30.4, hair: 0.3, crown: 0.3, collar: 0.3 },
    eliza: { head: 14.2, shoulder: 27.4, hair: 1.5, crown: 1.4, collar: 0.1 },
    angelica: { head: 14.4, shoulder: 28.2, hair: 1.7, crown: 1.7, collar: 0.1 },
    washington: { head: 15.0, shoulder: 33.8, hair: 0.7, crown: 0.6, collar: 0.9 },
    jefferson: { head: 15.1, shoulder: 32.0, hair: 0.9, crown: 0.7, collar: 0.5 },
    madison: { head: 14.4, shoulder: 28.6, hair: 0.5, crown: 0.4, collar: 0.3 },
    king: { head: 15.0, shoulder: 33.0, hair: 0.6, crown: 1.4, collar: 1.0 },
    lafayette: { head: 14.7, shoulder: 32.8, hair: 0.9, crown: 0.8, collar: 0.5 },
    laurens: { head: 14.9, shoulder: 31.8, hair: 0.6, crown: 0.5, collar: 0.4 },
    mulligan: { head: 15.1, shoulder: 33.0, hair: 0.6, crown: 0.6, collar: 0.4 },
    philip: { head: 14.1, shoulder: 28.4, hair: 0.5, crown: 0.4, collar: 0.2 },
    maria: { head: 14.1, shoulder: 26.6, hair: 1.9, crown: 1.6, collar: 0.1 },
    phantom: { head: 14.8, shoulder: 33.4, hair: 0.2, crown: 1.2, collar: 1.5, asym: 0.7 },
    christine: { head: 14.0, shoulder: 27.6, hair: 1.8, crown: 1.2, collar: 0.1 },
    raoul: { head: 14.8, shoulder: 32.2, hair: 0.7, crown: 0.6, collar: 0.6 },
    carlotta: { head: 14.3, shoulder: 28.8, hair: 1.8, crown: 1.8, collar: 0.1 },
    piangi: { head: 15.2, shoulder: 33.6, hair: 0.3, crown: 0.4, collar: 0.5 },
    giry: { head: 14.2, shoulder: 28.0, hair: 0.7, crown: 1.0, collar: 1.0 },
    meg: { head: 14.0, shoulder: 26.4, hair: 1.4, crown: 1.2, collar: 0.1 },
    firmin: { head: 14.5, shoulder: 30.8, hair: 0.4, crown: 0.4, collar: 0.8 },
    andre: { head: 14.8, shoulder: 31.6, hair: 0.3, crown: 0.3, collar: 0.7 },
    buquet: { head: 14.6, shoulder: 31.8, hair: 0.2, crown: 1.0, collar: 0.3 },
    daroga: { head: 14.7, shoulder: 31.2, hair: 0.3, crown: 1.1, collar: 0.8 }
  };

  function profileFor(node, show) {
    var base = { head: 14.6, shoulder: 31.0, hair: 0.4, crown: 0.5, collar: 0.4, asym: 0 };
    var over = SILHOUETTE_OVERRIDES[node.id] || {};
    var h = hashStr((show && show.id ? show.id : "") + ":" + node.id);
    var j1 = ((h % 11) - 5) * 0.06;
    var j2 = (((h >> 4) % 11) - 5) * 0.08;
    var j3 = (((h >> 8) % 9) - 4) * 0.05;
    return {
      head: (over.head || base.head) + j1,
      shoulder: (over.shoulder || base.shoulder) + j2,
      hair: (over.hair !== undefined ? over.hair : base.hair) + j3,
      crown: (over.crown !== undefined ? over.crown : base.crown) + j1 * 0.5,
      collar: (over.collar !== undefined ? over.collar : base.collar) + j2 * 0.3,
      asym: (over.asym !== undefined ? over.asym : base.asym) + (((h >> 12) % 5) - 2) * 0.12
    };
  }

  /* 每个人物的自然头肩轮廓：头部、发量、颈肩与衣领各有差异 */
  function silhouettePath(show, node) {
    var cx = node.x, cy = node.y;
    var p = profileFor(node, show);
    var hw = p.head;
    var side = hw + p.hair;
    var neck = 6.4 + p.collar * 0.6;
    var baseY = 2.6 + p.collar;
    var sh = p.shoulder;
    var asym = p.asym;
    var top = -36.4 - p.crown;
    function X(v) { return (cx + v).toFixed(2); }
    function Y(v) { return (cy + v).toFixed(2); }
    return [
      "M " + X(0) + " " + Y(top),
      "C " + X(side * 0.62) + " " + Y(top) + " " + X(side) + " " + Y(top + 7.2) + " " + X(side) + " " + Y(-19.2),
      "C " + X(side) + " " + Y(-11.8 + p.hair * 0.8) + " " + X(hw * 0.86) + " " + Y(-6.4) + " " + X(hw * 0.62) + " " + Y(-4.4),
      "C " + X(neck) + " " + Y(-1.8) + " " + X(neck) + " " + Y(baseY - 0.5) + " " + X(neck + 2.8) + " " + Y(baseY + 1.8),
      "C " + X(sh * 0.68) + " " + Y(baseY + 3.4 + p.collar * 0.6) + " " + X(sh) + " " + Y(baseY + 10.6) + " " + X(sh + asym) + " " + Y(39.2),
      "L " + X(-sh + asym) + " " + Y(39.2),
      "C " + X(-sh) + " " + Y(baseY + 10.6) + " " + X(-sh * 0.68) + " " + Y(baseY + 3.4 + p.collar * 0.6) + " " + X(-(neck + 2.8)) + " " + Y(baseY + 1.8),
      "C " + X(-neck) + " " + Y(baseY - 0.5) + " " + X(-neck) + " " + Y(-1.8) + " " + X(-hw * 0.62) + " " + Y(-4.4),
      "C " + X(-hw * 0.86) + " " + Y(-6.4) + " " + X(-side) + " " + Y(-11.8 + p.hair * 0.8) + " " + X(-side) + " " + Y(-19.2),
      "C " + X(-side) + " " + Y(top + 7.2) + " " + X(-side * 0.62) + " " + Y(top) + " " + X(0) + " " + Y(top) + " Z"
    ].join(" ");
  }

  function shapeId(show, node, kind) {
    return "atlas-" + kind + "-" + show.id + "-" + node.id;
  }

  /* 干净椭圆取景：每个有图节点单独设定脸中心在原图中的百分比、整图渲染高度；
   * 脸中心对准 node.x, node.y + targetY（默认 -6），不镜像；
   * 原图宽高比在 assets/portraits/catalog.js 中以 sips 实测的 width/height 固定写入。 */
  var PORTRAIT_ELLIPSE = { rx: 29, ry: 36 };

  var PORTRAIT_FRAME = {
    alexander: { faceX: 49, faceY: 32, height: 120 },
    burr: { faceX: 50, faceY: 52, height: 146 },
    eliza: { faceX: 46, faceY: 28, height: 210 },
    angelica: { faceX: 37, faceY: 35, height: 296 },
    washington: { faceX: 48, faceY: 32, height: 110 },
    jefferson: { faceX: 54, faceY: 36, height: 132 },
    madison: { faceX: 44, faceY: 34, height: 104 },
    king: { faceX: 54, faceY: 24, height: 338 },
    lafayette: { faceX: 49, faceY: 36, height: 128 },
    laurens: { faceX: 52, faceY: 34, height: 96 },
    phantom: { faceX: 33, faceY: 37, height: 408 },
    christine: { faceX: 62, faceY: 43, height: 396 },
    raoul: { faceX: 49, faceY: 68, height: 392 }
  };

  function portraitTargetY(frame) {
    return frame && typeof frame.targetY === "number" ? frame.targetY : -6;
  }

  function portraitRect(node, p) {
    var frame = PORTRAIT_FRAME[node.id];
    var iw = Number(p && p.width), ih = Number(p && p.height);
    if (!frame || !(iw > 0) || !(ih > 0)) return null;
    var height = frame.height;
    var width = height * (iw / ih);
    var faceCenterY = node.y + portraitTargetY(frame);
    return {
      x: node.x - width * (frame.faceX / 100),
      y: faceCenterY - height * (frame.faceY / 100),
      width: width,
      height: height
    };
  }

  function portraitLinkLabel(p) {
    var url = p && p.url ? String(p.url) : "";
    if (/npg\.si\.edu/i.test(url)) return "National Portrait Gallery";
    if (/metmuseum\.org/i.test(url)) return "The Metropolitan Museum of Art";
    if (/commons\.wikimedia\.org/i.test(url)) return "Wikimedia Commons";
    if (/nga\.gov/i.test(url)) return "National Gallery of Art";
    if (/si\.edu/i.test(url)) return "Smithsonian Institution";
    if (/royalcollection\.org/i.test(url)) return "Royal Collection Trust";
    var host = url.replace(/^https?:\/\//i, "").split("/")[0].replace(/^www\./i, "");
    return host || (p && p.museum) || "馆藏页面";
  }

  function vectorVariant(showId, node) {
    var id = node.id;
    if (showId === "hamilton") {
      if (id === "king") return "king";
      if (id === "washington") return "general";
      if (id === "lafayette" || id === "laurens") return "soldier";
      if (id === "mulligan") return "tailor";
      if (id === "eliza" || id === "angelica" || id === "maria") return "gown";
      if (id === "philip") return "youth";
      return "statesman";
    }
    if (id === "phantom") return "phantom";
    if (id === "christine") return "heroine";
    if (id === "raoul") return "nobleman";
    if (id === "carlotta") return "diva";
    if (id === "piangi") return "tenor";
    if (id === "giry") return "governess";
    if (id === "meg") return "ballerina";
    if (id === "firmin" || id === "andre") return "manager";
    if (id === "buquet") return "worker";
    if (id === "daroga") return "persian";
    return "statesman";
  }

  function vecHead(hair) {
    return '<ellipse class="atlas-vec-skin" cx="0" cy="-20.2" rx="11.3" ry="14.1"/>' +
      '<path class="atlas-vec-skin" d="M-4.6 -8.4 L-5.2 2.2 L5.2 2.2 L4.6 -8.4 Z"/>' +
      (hair || "");
  }

  function vecHairMale(extra) {
    return '<path class="atlas-vec-hair" d="M-12.5 -19.6 C-14.2 -30.6 -7.4 -36.4 0 -36.4 C7.4 -36.4 14.2 -30.6 12.5 -19.6 C10.8 -26.2 6.3 -29.2 0 -29.2 C-6.3 -29.2 -10.8 -26.2 -12.5 -19.6 Z"/>' +
      '<path class="atlas-vec-hair" d="M-12.5 -23 C-13.4 -17.4 -12.4 -12.4 -10.2 -9.8 C-11.1 -14.8 -11.2 -18.8 -10.6 -23.6 Z M12.5 -23 C13.4 -17.4 12.4 -12.4 10.2 -9.8 C11.1 -14.8 11.2 -18.8 10.6 -23.6 Z"/>' +
      (extra || "");
  }

  function vecHairUpdo(extra) {
    return '<path class="atlas-vec-hair" d="M-13.2 -21 C-15.4 -31.4 -8.2 -37.8 0 -37.8 C8.2 -37.8 15.4 -31.4 13.2 -21 C11.2 -28.2 6.2 -31.4 0 -31.4 C-6.2 -31.4 -11.2 -28.2 -13.2 -21 Z"/>' +
      '<circle class="atlas-vec-hair" cx="0" cy="-33.6" r="5.6"/>' +
      '<path class="atlas-vec-hair" d="M-13.4 -24 C-15.6 -18.4 -14.6 -12.8 -11.4 -9.8 C-12.3 -14.8 -12.4 -19.2 -11.4 -24.4 Z M13.4 -24 C15.6 -18.4 14.6 -12.8 11.4 -9.8 C12.3 -14.8 12.4 -19.2 11.4 -24.4 Z"/>' +
      (extra || "");
  }

  function vecHairLong(extra) {
    return '<path class="atlas-vec-hair" d="M-13.2 -20.4 C-15.8 -32.4 -8 -38.2 0 -38.2 C8 -38.2 15.8 -32.4 13.2 -20.4 C15.6 -10.4 16.8 -1.4 13.8 8.6 C10.4 1.8 10.2 -6.4 8.2 -13.4 C4.6 -25.4 -4.6 -25.4 -8.2 -13.4 C-10.2 -6.4 -10.4 1.8 -13.8 8.6 C-16.8 -1.4 -15.6 -10.4 -13.2 -20.4 Z"/>' +
      (extra || "");
  }

  function vecCoat(extra) {
    return '<path class="atlas-vec-garment" d="M-8.6 1 C-19.6 4.2 -28.4 11.6 -32 27.4 L-32 44 L32 44 L32 27.4 C28.4 11.6 19.6 4.2 8.6 1 Z"/>' +
      '<path class="atlas-vec-garment-2" d="M-8.6 1 L0 12.4 L8.6 1 L13.6 7.4 L0 26.4 L-13.6 7.4 Z"/>' +
      '<path class="atlas-vec-skin" d="M-3.8 1 L0 10.4 L3.8 1 Z"/>' +
      '<path class="atlas-vec-accent" d="M-5.4 4.2 L0 6.8 L5.4 4.2 L3.6 10.4 L0 17.6 L-3.6 10.4 Z"/>' +
      '<path class="atlas-vec-line" d="M0 26.6 L0 44"/>' +
      '<circle class="atlas-vec-button" cx="-4.8" cy="24.4" r="1.15"/>' +
      '<circle class="atlas-vec-button" cx="-4.8" cy="31.4" r="1.15"/>' +
      '<circle class="atlas-vec-button" cx="-4.8" cy="38.4" r="1.15"/>' +
      (extra || "");
  }

  function vecEpaulettes(scale) {
    var s = scale || 1;
    return '<path class="atlas-vec-accent" d="M-27 9.8 L-17.2 7.4 L-15.6 11.4 L-25.4 14.2 Z"/>' +
      '<path class="atlas-vec-accent" d="M27 9.8 L17.2 7.4 L15.6 11.4 L25.4 14.2 Z"/>' +
      '<path class="atlas-vec-detail" d="M-24.6 14.6 L-24.2 ' + (15.6 + s) + ' M-21.8 14.8 L-21.6 ' + (15.8 + s) + ' M-19.2 14.8 L-19 ' + (15.8 + s) + ' M24.6 14.6 L24.2 ' + (15.6 + s) + ' M21.8 14.8 L21.6 ' + (15.8 + s) + ' M19.2 14.8 L19 ' + (15.8 + s) + '"/>';
  }

  function vecSash() {
    return '<path class="atlas-vec-accent" d="M-18.4 5.6 L-11.8 3.4 L18.4 44 L8.6 44 Z" opacity="0.78"/>';
  }

  function vecGown(node) {
    var id = node.id;
    var neck;
    if (id === "maria") {
      neck = '<path class="atlas-vec-skin" d="M-15.2 2.8 C-8.4 9.4 8.4 9.4 15.2 2.8 L11 12.6 C3.8 16.4 -3.8 16.4 -11 12.6 Z"/>';
    } else if (id === "angelica") {
      neck = '<path class="atlas-vec-skin" d="M-10.6 1.8 L10.6 1.8 L0 19.2 Z"/>';
    } else {
      neck = '<path class="atlas-vec-skin" d="M-9.8 1.8 L9.8 1.8 L8.6 12.2 L-8.6 12.2 Z"/>';
    }
    var trim = id === "maria"
      ? '<path class="atlas-vec-detail" d="M-15 3.4 C-8 9.8 8 9.8 15 3.4"/>'
      : id === "angelica"
        ? '<path class="atlas-vec-detail" d="M-10.6 2.4 L0 19.2 L10.6 2.4"/>'
        : '<path class="atlas-vec-detail" d="M-9.8 2.4 L-8.6 12.4 L8.6 12.4 L9.8 2.4"/>';
    var pearls = '<circle class="atlas-vec-accent" cx="-6.4" cy="14.8" r="0.9"/><circle class="atlas-vec-accent" cx="0" cy="16.4" r="0.9"/><circle class="atlas-vec-accent" cx="6.4" cy="14.8" r="0.9"/>';
    var sash = id === "angelica"
      ? '<path class="atlas-vec-accent" d="M-22 15 L-17 12.6 L7 44 L-3 44 Z" opacity="0.72"/>'
      : "";
    return vecHead(vecHairUpdo()) +
      '<path class="atlas-vec-skin" d="M-13.4 1.4 C-21.4 3.2 -29.2 12 -32 27.8 L-32 44 L32 44 L32 27.8 C29.2 12 21.4 3.2 13.4 1.4 Z"/>' +
      '<path class="atlas-vec-garment" d="M-13.4 2.6 C-21 6.4 -27 15.4 -30 31 L-30 44 L30 44 L30 31 C27 15.4 21 6.4 13.4 2.6 L4 10.4 L0 18.6 L-4 10.4 Z"/>' +
      neck + trim + pearls + sash +
      '<path class="atlas-vec-detail" d="M-9 22 C-5 29 -5 35 -7 44 M9 22 C5 29 5 35 7 44 M-18 17 C-22 25 -23 34 -22 44 M18 17 C22 25 23 34 22 44"/>';
  }

  function vecKing() {
    return vecHead(vecHairMale()) +
      '<path class="atlas-vec-accent" d="M-10.4 -29.2 L-12.2 -36.8 L-5.4 -32.8 L0 -37.6 L5.4 -32.8 L12.2 -36.8 L10.4 -29.2 Z"/>' +
      '<path class="atlas-vec-line" d="M-10.4 -29.2 L10.4 -29.2 M-4 -33 L-4 -29.2 M4 -33 L4 -29.2"/>' +
      '<path class="atlas-vec-garment" d="M-8.6 1 C-20.4 4.4 -30.2 12.4 -33.4 28 L-33.4 44 L33.4 44 L33.4 28 C30.2 12.4 20.4 4.4 8.6 1 Z"/>' +
      '<path class="atlas-vec-fur" d="M-16.8 1.8 C-24.8 11.4 -28.8 24.6 -30.6 44 L-19.4 44 C-18.2 27.4 -14.2 13.6 -7 5 Z M16.8 1.8 C24.8 11.4 28.8 24.6 30.6 44 L19.4 44 C18.2 27.4 14.2 13.6 7 5 Z"/>' +
      '<path class="atlas-vec-line" d="M-8.6 1.6 L0 13.2 L8.6 1.6 L14 8.4 L0 28.4 L-14 8.4 Z"/>' +
      '<path class="atlas-vec-accent" d="M-5.2 4.6 L0 7.2 L5.2 4.6 L3.4 11 L0 18.4 L-3.4 11 Z"/>' +
      '<circle class="atlas-vec-accent" cx="-20.6" cy="17.8" r="1.2"/><circle class="atlas-vec-accent" cx="-23.8" cy="27.6" r="1.2"/><circle class="atlas-vec-accent" cx="-25.6" cy="37.4" r="1.2"/>' +
      '<circle class="atlas-vec-accent" cx="20.6" cy="17.8" r="1.2"/><circle class="atlas-vec-accent" cx="23.8" cy="27.6" r="1.2"/><circle class="atlas-vec-accent" cx="25.6" cy="37.4" r="1.2"/>' +
      '<path class="atlas-vec-accent" d="M-9.4 22 L9.4 22 L10.6 28 L-10.6 28 Z" opacity="0.75"/>';
  }

  function vecGeneral() {
    return vecHead(vecHairMale()) +
      vecCoat(vecEpaulettes(2.2) + vecSash() +
        '<path class="atlas-vec-accent" d="M12.4 10.2 L14.8 12.6 L12.4 15 L10 12.6 Z M16.2 14.2 L18.6 16.6 L16.2 19 L13.8 16.6 Z"/>' +
        '<path class="atlas-vec-detail" d="M-12 31 L-5 31 M-12 34.4 L-5 34.4"/>');
  }

  function vecSoldier() {
    return vecHead(vecHairMale()) +
      vecCoat(vecEpaulettes(1.4) +
        '<path class="atlas-vec-line" d="M-13 6.4 L-27 20 M13 6.4 L27 20"/>' +
        '<path class="atlas-vec-accent" d="M-29.4 17.4 L-26.4 20.4 L-28.4 22.4 L-31.4 19.4 Z"/>');
  }

  function vecTailor() {
    return vecHead(vecHairMale()) +
      vecHeadTailorExtra() +
      vecCoat('<path class="atlas-vec-detail" d="M-10 28 L-12.4 44 M10 28 L12.4 44"/>' +
        '<path class="atlas-vec-line" d="M4.8 31.4 C10 33.4 14 35.8 18 40"/>' +
        '<circle class="atlas-vec-accent" cx="-5.4" cy="17.6" r="1.2"/>');
  }

  function vecHeadTailorExtra() {
    return "";
  }

  function vecYouth() {
    return vecHead(vecHairMale()) +
      vecCoat('<path class="atlas-vec-detail" d="M-11.4 26.4 C-8 31.4 -8 37.4 -9.6 44 M11.4 26.4 C8 31.4 8 37.4 9.6 44"/>' +
        '<circle class="atlas-vec-accent" cx="4.6" cy="18.4" r="1.05"/>');
  }

  function vecStatesman() {
    return vecHead(vecHairMale()) +
      vecCoat('<path class="atlas-vec-detail" d="M-11.4 26.4 C-8 31.4 -8 37.4 -9.6 44 M11.4 26.4 C8 31.4 8 37.4 9.6 44"/>' +
        '<path class="atlas-vec-line" d="M-6 18.4 L6 18.4"/>');
  }

  function vecPhantom() {
    return vecHead(vecHairMale()) +
      '<path class="atlas-vec-mask" d="M0 -29.8 C6.4 -29.8 11.4 -25.8 11.4 -19.6 C11.4 -13.4 6.2 -10.4 0 -11.4 Z"/>' +
      '<path class="atlas-vec-line" d="M3.2 -22 L8.2 -21.2"/>' +
      '<path class="atlas-vec-garment-2" d="M-35 44 L-35 22 C-32 10 -25 2 -15 -2 L-24 -16 L-6 -2 L0 3 L6 -2 L24 -16 L15 -2 C25 2 32 10 35 22 L35 44 Z"/>' +
      '<path class="atlas-vec-garment" d="M-8.4 2 C-18.4 6 -24.4 14.4 -26.4 29 L-26.4 44 L26.4 44 L26.4 29 C24.4 14.4 18.4 6 8.4 2 Z"/>' +
      '<path class="atlas-vec-accent" d="M-12.8 1.2 L0 7.8 L12.8 1.2 L9.4 5.4 L0 10.8 L-9.4 5.4 Z"/>' +
      '<path class="atlas-vec-fur" d="M-4.4 4.4 L0 7.4 L4.4 4.4 L3.2 14.4 L0 25.4 L-3.2 14.4 Z"/>' +
      '<path class="atlas-vec-line" d="M0 25.4 L0 44"/>' +
      '<circle class="atlas-vec-accent" cx="-4.2" cy="27.4" r="1.05"/><circle class="atlas-vec-accent" cx="-4.2" cy="34.4" r="1.05"/>' +
      '<path class="atlas-vec-detail" d="M-20 17 C-17 19.4 -15 23 -14.4 27 M20 17 C17 19.4 15 23 14.4 27"/>';
  }

  function vecHeroine() {
    return vecHead(vecHairLong()) +
      '<path class="atlas-vec-skin" d="M-12 1.4 C-19 4 -25 12 -27 27 L-27 44 L27 44 L27 27 C25 12 19 4 12 1.4 Z"/>' +
      '<path class="atlas-vec-garment" d="M-12 3 C-19 7.4 -23 16 -25 30 L-25 44 L25 44 L25 30 C23 16 19 7.4 12 3 L5.4 9.4 L0 15.6 L-5.4 9.4 Z"/>' +
      '<path class="atlas-vec-skin" d="M-9 2 L9 2 L0 15.4 Z"/>' +
      '<path class="atlas-vec-accent" d="M-10.4 2.4 L0 15.8 L10.4 2.4 L8.2 16 L0 19.6 L-8.2 16 Z"/>' +
      '<path class="atlas-vec-accent" d="M-17 19.4 L17 19.4 L18.4 23.4 L-18.4 23.4 Z"/>' +
      '<path class="atlas-vec-detail" d="M-7 27 C-4 33 -4 38 -5.4 44 M7 27 C4 33 4 38 5.4 44 M-15 25 C-18 31 -18.4 37 -17.4 44 M15 25 C18 31 18.4 37 17.4 44"/>' +
      '<circle class="atlas-vec-accent" cx="0" cy="19.4" r="1.8"/>';
  }

  function vecNobleman() {
    return vecHead(vecHairMale()) +
      vecCoat(vecEpaulettes(1.0) + vecSash() +
        '<path class="atlas-vec-line" d="M-6 18.4 L6 18.4"/>');
  }

  function vecDiva() {
    return vecHead(vecHairUpdo(
        '<path class="atlas-vec-accent" d="M7.8 -34.4 C16.4 -43.4 23.4 -43.4 27 -37.4 C20.6 -37.6 16.4 -33.4 13.4 -28.2 Z"/>' +
        '<path class="atlas-vec-accent" d="M-8.4 -35 L-8.4 -39.4 L-5.4 -37.2 L-2.4 -40.6 L0.6 -37.2 L3.6 -40.6 L6.6 -37.2 L9.4 -39.4 L9.4 -35 Z"/>'
      )) +
      '<path class="atlas-vec-skin" d="M-14.6 1.6 C-23 4 -30.6 13 -33 28.4 L-33 44 L33 44 L33 28.4 C30.6 13 23 4 14.6 1.6 Z"/>' +
      '<path class="atlas-vec-garment" d="M-14.6 3.4 C-22 7.4 -27.4 16.4 -30.4 31.4 L-30.4 44 L30.4 44 L30.4 31.4 C27.4 16.4 22 7.4 14.6 3.4 L8 10.4 L6 20 L-6 20 L-8 10.4 Z"/>' +
      '<path class="atlas-vec-skin" d="M-12.6 2 L12.6 2 C9.4 10.4 5 15 0 17.4 C-5 15 -9.4 10.4 -12.6 2 Z"/>' +
      '<path class="atlas-vec-accent" d="M-13 2.2 C-9.4 11.4 -5 16.4 0 18.8 C5 16.4 9.4 11.4 13 2.2"/>' +
      '<path class="atlas-vec-detail" d="M-13 2.2 C-9.4 11.4 -5 16.4 0 18.8 C5 16.4 9.4 11.4 13 2.2"/>' +
      '<circle class="atlas-vec-accent" cx="-7.4" cy="18" r="1"/><circle class="atlas-vec-accent" cx="0" cy="21.4" r="1"/><circle class="atlas-vec-accent" cx="7.4" cy="18" r="1"/>' +
      '<path class="atlas-vec-detail" d="M-8.4 25 C-4.8 32 -4.8 38 -6.2 44 M8.4 25 C4.8 32 4.8 38 6.2 44 M-19 18 C-22.4 25 -23 34 -22 44 M19 18 C22.4 25 23 34 22 44"/>' +
      '<path class="atlas-vec-line" d="M-27 29 C-21 33 -17 37 -13 44"/>';
  }

  function vecTenor() {
    return vecHead(vecHairMale()) +
      vecCoat(vecEpaulettes(1.9) + vecSash() +
        '<path class="atlas-vec-detail" d="M-12 31.4 L-4.6 31.4 M-12 34.6 L-4.6 34.6 M4.6 31.4 L12 31.4 M4.6 34.6 L12 34.6"/>' +
        '<path class="atlas-vec-accent" d="M-11 7.4 L-8.6 5 L-6.2 7.4 L-8.6 9.8 Z M11 7.4 L8.6 5 L6.2 7.4 L8.6 9.8 Z"/>');
  }

  function vecGoverness() {
    return vecHead(vecHairUpdo()) +
      '<path class="atlas-vec-garment" d="M-8.4 0.4 C-19.6 3.8 -29 11.8 -32.4 27.6 L-32.4 44 L32.4 44 L32.4 27.6 C29 11.8 19.6 3.8 8.4 0.4 Z"/>' +
      '<path class="atlas-vec-garment-2" d="M-8.4 0.6 L0 10.6 L8.4 0.6 L14 6.6 L0 23.6 L-14 6.6 Z"/>' +
      '<path class="atlas-vec-accent" d="M-6.4 3.4 L0 7.4 L6.4 3.4 L4.4 9.4 L0 15.4 L-4.4 9.4 Z"/>' +
      '<path class="atlas-vec-line" d="M0 24.4 L0 44"/>' +
      '<circle class="atlas-vec-button" cx="-4.4" cy="24.4" r="1.05"/><circle class="atlas-vec-button" cx="-4.4" cy="31.4" r="1.05"/><circle class="atlas-vec-button" cx="-4.4" cy="38.4" r="1.05"/>' +
      '<path class="atlas-vec-line" d="M8.4 20.4 L8.4 32.4 M6 20.8 C9 19.4 11.6 21 11.4 23.4"/>' +
      '<circle class="atlas-vec-accent" cx="8.4" cy="33.4" r="1.5"/><circle class="atlas-vec-accent" cx="0" cy="15.4" r="1.4"/>';
  }

  function vecBallerina() {
    return vecHead(vecHairUpdo()) +
      '<path class="atlas-vec-skin" d="M-13 1.6 C-19 4 -24 11 -26 24 L-26 44 L26 44 L26 24 C24 11 19 4 13 1.6 Z"/>' +
      '<path class="atlas-vec-garment" d="M-13 2.6 C-18 6.4 -21 13 -22 22 L-22 30 L22 30 L22 22 C21 13 18 6.4 13 2.6 L6.4 9 L0 14 L-6.4 9 Z"/>' +
      '<path class="atlas-vec-skin" d="M-9 2 L9 2 L0 14 Z"/>' +
      '<path class="atlas-vec-accent" d="M-10.4 2.6 L0 14.4 L10.4 2.6 L8.4 14.6 L0 18 L-8.4 14.6 Z"/>' +
      '<path class="atlas-vec-accent" d="M-17.4 19 L17.4 19 L18 22.4 L-18 22.4 Z"/>' +
      '<path class="atlas-vec-garment-2" d="M-15 26 L15 26 L24 34 L10 36 L0 33 L-10 36 L-24 34 Z"/>' +
      '<path class="atlas-vec-garment-2" d="M-19 31 L19 31 L27 40 L12 41.4 L0 38 L-12 41.4 L-27 40 Z"/>' +
      '<path class="atlas-vec-detail" d="M-15 26.4 L-22 34 M15 26.4 L22 34 M-10 36.4 L-19 40 M10 36.4 L19 40"/>' +
      '<path class="atlas-vec-accent" d="M-8.4 19 L-5.4 15.6 L-2.4 19 L-5.4 22.4 Z M8.4 19 L5.4 15.6 L2.4 19 L5.4 22.4 Z"/>';
  }

  function vecManager() {
    return vecHead(vecHairMale()) +
      vecCoat('<path class="atlas-vec-garment-2" d="M-4 13 L0 14.8 L4 13 L2.8 17.2 L0 20 L-2.8 17.2 Z"/>' +
        '<path class="atlas-vec-accent" d="M-4.4 3.4 L0 7 L4.4 3.4 L3 7.4 L0 10.4 L-3 7.4 Z"/>' +
        '<path class="atlas-vec-line" d="M-10 24.4 C-5 27.4 2 26.4 6 23.4"/>' +
        '<circle class="atlas-vec-accent" cx="6.4" cy="23.2" r="1.1"/>' +
        '<path class="atlas-vec-detail" d="M-10 28 C-7 32 -7 38 -8.4 44 M10 28 C7 32 7 38 8.4 44"/>');
  }

  function vecWorker() {
    return vecHead(vecHairMale()) +
      '<path class="atlas-vec-garment-2" d="M-13.4 -24.4 C-12.8 -34.4 -6.8 -38.4 0 -38.4 C7.2 -38.4 13 -34.4 13.4 -24.4 Z"/>' +
      '<path class="atlas-vec-accent" d="M-15.8 -24.4 C-6 -27.4 6 -27.4 15.8 -24.4 L15.8 -22.2 C6 -24.8 -6 -24.8 -15.8 -22.2 Z"/>' +
      '<path class="atlas-vec-garment" d="M-9 1.6 C-19.6 5 -28 12.6 -31.4 27.4 L-31.4 44 L31.4 44 L31.4 27.4 C28 12.6 19.6 5 9 1.6 Z"/>' +
      '<path class="atlas-vec-garment-2" d="M-12.4 4.6 C-19.4 8.6 -23.4 16 -24.4 29 L-24.4 44 L24.4 44 L24.4 29 C23.4 16 19.4 8.6 12.4 4.6 L0 17.4 Z"/>' +
      '<path class="atlas-vec-skin" d="M-4.6 1.6 L0 8.4 L4.6 1.6 Z"/>' +
      '<path class="atlas-vec-accent" d="M-7.4 4.6 L0 8.4 L7.4 4.6 L5.4 10.4 L0 17.6 L-5.4 10.4 Z"/>' +
      '<path class="atlas-vec-line" d="M0 18.4 L0 44"/>' +
      '<circle class="atlas-vec-button" cx="-4.6" cy="25.4" r="1.1"/><circle class="atlas-vec-button" cx="-4.6" cy="32.4" r="1.1"/>' +
      '<path class="atlas-vec-detail" d="M-19.4 15.4 L-21.4 22.4 M19.4 15.4 L21.4 22.4"/>';
  }

  function vecPersian() {
    return vecHead(vecHairMale()) +
      '<path class="atlas-vec-garment-2" d="M-13.8 -26.4 C-13.2 -34.8 -7 -38.6 0 -38.6 C7 -38.6 13.2 -34.8 13.8 -26.4 Z"/>' +
      '<path class="atlas-vec-detail" d="M-11 -31 L11 -31 M-12 -28 L12 -28"/>' +
      '<path class="atlas-vec-garment" d="M-8.8 1 C-20.4 4.4 -30.2 12.4 -33.4 28 L-33.4 44 L33.4 44 L33.4 28 C30.2 12.4 20.4 4.4 8.8 1 Z"/>' +
      '<path class="atlas-vec-garment-2" d="M-8.8 1 L0 13.4 L8.8 1 L15 7.4 L0 30 L-15 7.4 Z"/>' +
      '<path class="atlas-vec-skin" d="M-4 1 L0 9.4 L4 1 Z"/>' +
      '<path class="atlas-vec-accent" d="M-17.4 20 L17.4 20 L18.4 24.4 L-18.4 24.4 Z" opacity="0.86"/>' +
      '<path class="atlas-vec-detail" d="M-5.4 30 L0 34.4 L5.4 30 M-5.4 36.4 L0 40.8 L5.4 36.4"/>' +
      '<circle class="atlas-vec-accent" cx="-12" cy="17" r="1"/><circle class="atlas-vec-accent" cx="12" cy="17" r="1"/><circle class="atlas-vec-accent" cx="0" cy="9.4" r="1.5"/>';
  }

  function vectorArt(show, node) {
    var variant = vectorVariant(show.id, node);
    var body;
    if (variant === "king") body = vecKing();
    else if (variant === "general") body = vecGeneral();
    else if (variant === "soldier") body = vecSoldier();
    else if (variant === "tailor") body = vecTailor();
    else if (variant === "youth") body = vecYouth();
    else if (variant === "gown") body = vecGown(node);
    else if (variant === "phantom") body = vecPhantom();
    else if (variant === "heroine") body = vecHeroine();
    else if (variant === "nobleman") body = vecNobleman();
    else if (variant === "diva") body = vecDiva();
    else if (variant === "tenor") body = vecTenor();
    else if (variant === "governess") body = vecGoverness();
    else if (variant === "ballerina") body = vecBallerina();
    else if (variant === "manager") body = vecManager();
    else if (variant === "worker") body = vecWorker();
    else if (variant === "persian") body = vecPersian();
    else body = vecStatesman();
    return '<g class="atlas-vec atlas-vec-' + variant + '" transform="translate(' + node.x + " " + node.y + ')">' +
      '<rect class="atlas-vec-bg" x="-40" y="-44" width="80" height="88"/>' +
      '<circle class="atlas-vec-glow" cx="0" cy="-8" r="28"/>' +
      body +
      "</g>";
  }

  /* ---------------- 弹层与内容 ---------------- */

  function shellHtml() {
    return '<div class="atlas-shell">' +
      '<header class="atlas-head">' +
        '<div class="atlas-head-title"><p class="atlas-kicker">剧目地图 · Atlas</p><h2 class="serif" id="atlasTitle"></h2><p class="atlas-sub" id="atlasSub"></p></div>' +
        '<button type="button" class="atlas-close" data-atlas-action="close" aria-label="关闭剧目地图"><span class="atlas-close-label">关闭</span><span class="atlas-close-icon" aria-hidden="true">×</span></button>' +
      "</header>" +
      '<div class="atlas-controls">' +
        '<div class="atlas-showbar" id="atlasShowbar" role="group" aria-label="切换剧目"></div>' +
        '<div class="atlas-spoiler" id="atlasSpoiler" role="status" aria-live="polite"></div>' +
      "</div>" +
      '<div class="atlas-tabs" id="atlasTabs" role="tablist" aria-label="剧目地图栏目"></div>' +
      '<div class="atlas-body" id="atlasBody"></div>' +
      '<div class="atlas-artwork-view" id="atlasArtwork" hidden></div>' +
    "</div>";
  }

  function bindAtlasBodyScroll(d) {
    if (!d || !d.querySelector) return;
    var body = d.querySelector("#atlasBody");
    if (!body || !body.addEventListener || body._atlasScrollBound) return;
    body._atlasScrollBound = true;
    body.addEventListener("scroll", onAtlasBodyScroll, { passive: true });
  }

  function ensureDialog() {
    if (dialogEl) return dialogEl;
    if (typeof document === "undefined" || !document.createElement || !document.body) return null;
    var existing = document.getElementById && document.getElementById("atlasDialog");
    if (existing) { dialogEl = existing; bindAtlasBodyScroll(dialogEl); return dialogEl; }
    var d = document.createElement("dialog");
    d.id = "atlasDialog";
    d.className = "reader atlas-dialog";
    if (d.setAttribute) {
      d.setAttribute("aria-labelledby", "atlasTitle");
      d.setAttribute("aria-modal", "true");
    }
    d.innerHTML = shellHtml();
    if (document.body.appendChild) document.body.appendChild(d);
    if (d.addEventListener) {
      d.addEventListener("close", function () {
        state.open = false;
      });
      d.addEventListener("cancel", function () {
        state.open = false;
      });
    }
    dialogEl = d;
    bindAtlasBodyScroll(d);
    return d;
  }

  function part(sel) {
    var d = dialogEl;
    if (!d) return document.getElementById ? document.getElementById(sel.replace(/^#/, "")) : null;
    if (d.querySelector) {
      var el = d.querySelector(sel);
      if (el) return el;
    }
    return document.getElementById ? document.getElementById(sel.replace(/^#/, "")) : null;
  }

  function renderShowbar(show) {
    var bar = part("#atlasShowbar");
    if (!bar) return;
    bar.innerHTML = ["hamilton", "poto"].map(function (id) {
      var s = ATLAS[id];
      return '<button type="button" class="atlas-show-btn' + (id === show.id ? " is-active" : "") +
        '" data-atlas-action="show" data-show="' + id + '" aria-pressed="' + (id === show.id) + '">' +
        '<span class="atlas-show-zh">' + esc(s.zh) + '</span><span class="atlas-show-en">' + esc(s.title) + "</span></button>";
    }).join("");
  }

  function renderSpoiler(show) {
    var sp = part("#atlasSpoiler");
    if (!sp) return;
    if (!state.revealed) {
      sp.className = "atlas-spoiler is-gate";
      sp.innerHTML = '<div class="atlas-spoiler-text"><p class="atlas-spoiler-title">剧透提示</p><p>' + esc(show.spoiler) +
        '</p><p class="atlas-spoiler-sub">人物关系、剧情时间线与改编对照均涉及关键情节，请确认后再展开。</p></div>' +
        '<button type="button" class="atlas-btn atlas-btn-primary" data-atlas-action="reveal">显示含剧透内容</button>';
    } else {
      sp.className = "atlas-spoiler is-mini";
      sp.innerHTML = '<p class="atlas-spoiler-text"><strong>剧透已显示</strong> · 当前包含人物关系、剧情与结局对照。</p>' +
        '<button type="button" class="atlas-btn atlas-btn-ghost" data-atlas-action="hide">隐藏剧透</button>';
    }
  }

  function renderTabs(show) {
    var el = part("#atlasTabs");
    if (!el) return;
    el.hidden = !state.revealed;
    if (!state.revealed) { el.innerHTML = ""; return; }
    el.innerHTML = tabsFor(show).map(function (t) {
      var active = t.id === state.tab;
      return '<button type="button" role="tab" class="atlas-tab' + (active ? " is-active" : "") + '" id="atlasTab-' + t.id +
        '" data-atlas-action="tab" data-tab="' + t.id + '" aria-controls="atlasPanel-' + t.id +
        '" aria-label="' + esc(t.label) + '" aria-selected="' + active + '" tabindex="' + (active ? "0" : "-1") + '">' +
        '<span class="atlas-tab-full">' + esc(t.label) + '</span><span class="atlas-tab-short" aria-hidden="true">' + esc(t.shortLabel || t.label) + "</span></button>";
    }).join("");
  }

  function graphLegendHtml(show) {
    var kinds = {};
    show.graph.relations.forEach(function (r) { kinds[r.kind] = true; });
    var hasFallback = show.graph.nodes.some(function (n) { return !portraitFor(n); });
    return '<div class="atlas-legend" aria-label="关系类型图例">' +
      Object.keys(KIND_LABELS).filter(function (k) { return kinds[k]; }).map(function (k) {
        return '<span class="atlas-legend-item"><span class="atlas-swatch kind-' + k + '" aria-hidden="true"></span>' + esc(KIND_LABELS[k]) + "</span>";
      }).join("") +
      (hasFallback ? '<span class="atlas-legend-item atlas-legend-fallback"><span class="atlas-swatch atlas-swatch-fallback" aria-hidden="true"></span>矢量剪影（无馆藏原画）</span>' : "") +
    "</div>";
  }

  function isNarrowViewport() {
    if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
      try { return !!window.matchMedia("(max-width: 900px)").matches; } catch (e) {}
    }
    return false;
  }

  function charIndexHtml(show, hintHtml) {
    var sel = selectedId(show);
    var openAttr = isNarrowViewport() ? " open" : "";
    return '<details class="atlas-index-details"' + openAttr + '>' +
      '<summary class="atlas-index-summary"><span class="atlas-index-summary-label">人物索引 · ' + show.graph.nodes.length +
        ' 人</span><span class="atlas-index-summary-state" aria-hidden="true">展开</span></summary>' +
      '<div class="atlas-char-index" role="group" aria-label="人物索引">' +
        show.graph.nodes.map(function (n) {
          return '<button type="button" class="atlas-char-btn' + (n.id === sel ? " is-active" : "") +
            '" data-atlas-action="char" data-atlas-index="' + n.id + '" data-char="' + n.id +
            '" aria-pressed="' + (n.id === sel) + '">' + esc(englishName(n)) + "</button>";
        }).join("") +
      "</div>" + (hintHtml || "") + "</details>";
  }

  function safeExternalUrl(url) {
    return typeof url === "string" && /^https?:\/\//i.test(url.trim());
  }

  function creditHtml(show, node) {
    var p = portraitFor(node);
    if (p) {
      var url = p.url ? String(p.url) : "";
      var urlHtml = safeExternalUrl(url)
        ? '<a class="atlas-credit-url" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(portraitLinkLabel(p)) + "</a>"
        : esc(url || "—");
      return '<div class="atlas-detail-block atlas-credit" data-atlas-credit="portrait">' +
        '<details class="atlas-credit-details">' +
          '<summary class="atlas-credit-summary"><span class="atlas-credit-heading">原画与馆藏信息</span><span class="atlas-credit-toggle" aria-hidden="true"></span></summary>' +
          '<dl class="atlas-credit-list">' +
            '<div><dt>artist</dt><dd>' + esc(p.artist || "—") + "</dd></div>" +
            '<div><dt>date</dt><dd>' + esc(p.date || "—") + "</dd></div>" +
            '<div><dt>museum</dt><dd>' + esc(p.museum || "—") + "</dd></div>" +
            '<div><dt>url</dt><dd>' + urlHtml + "</dd></div>" +
            '<div><dt>license</dt><dd>' + esc(p.license || "—") + "</dd></div>" +
          "</dl>" +
        "</details>" +
        '<button type="button" class="atlas-btn atlas-btn-art" data-atlas-action="artwork" data-char="' + node.id + '">查看原画</button>' +
      "</div>";
    }
    return '<div class="atlas-detail-block atlas-credit is-fallback" data-atlas-credit="fallback">' +
      '<h4>肖像与素材</h4>' +
      '<p class="atlas-credit-fallback">原创矢量剪影 · 暂无可靠馆藏原图</p>' +
      '<p class="atlas-credit-note">依据时代服饰原创绘制的 SVG 矢量剪影，仅作人物示意，并非历史肖像。</p>' +
      '<dl class="atlas-credit-list">' +
        '<div><dt>artist</dt><dd>原创矢量剪影（本站绘制）</dd></div>' +
        '<div><dt>date</dt><dd>—</dd></div>' +
        '<div><dt>museum</dt><dd>—</dd></div>' +
        '<div><dt>url</dt><dd>—</dd></div>' +
        '<div><dt>license</dt><dd>原创示意绘制</dd></div>' +
      "</dl>" +
    "</div>";
  }

  function detailHtml(show) {
    var sel = selectedId(show);
    var map = nodeMap(show);
    var node = map[sel];
    if (!node) return "";
    var rels = relationsOf(show, sel);
    var relHtml = rels.map(function (r) {
      var otherId = r.from === sel ? r.to : r.from;
      var other = map[otherId];
      if (!other) return "";
      return '<li class="atlas-rel-item">' +
        '<div class="atlas-rel-head"><button type="button" class="atlas-rel-other" data-atlas-action="char" data-char="' + other.id +
        '">' + esc(englishName(other)) + '</button><span class="atlas-rel-kind kind-text-' + r.kind + '">' + esc(r.label) + "</span></div>" +
        "<p>" + esc(r.note) + "</p>" +
        trackRow(show.id, r.tracks) +
        sourceInline(show, r.sourceIds) +
      "</li>";
    }).join("");
    return '<div class="atlas-detail-head">' +
        '<p class="atlas-detail-role">' + esc(node.role) + "</p>" +
        '<h3 class="serif atlas-detail-name">' + esc(englishName(node)) + "</h3>" +
        '<p class="atlas-detail-zh">' + esc(node.name) + "</p>" +
        '<p class="atlas-detail-bio">' + esc(node.bio) + "</p>" +
      "</div>" +
      creditHtml(show, node) +
      '<div class="atlas-detail-block"><h4>人物关系</h4><ul class="atlas-rel-list">' + relHtml + "</ul></div>" +
      '<div class="atlas-detail-block"><h4>人物关联曲目</h4>' + trackRow(show.id, node.tracks) + "</div>" +
      '<div class="atlas-detail-block">' + sourceInline(show, node.sourceIds) + "</div>";
  }

  function nodeLabelBox(node, pad) {
    var lines = wrapName(englishName(node));
    var maxW = 0;
    lines.forEach(function (line) { maxW = Math.max(maxW, labelPixelWidth(line)); });
    var halfW = Math.max(34, maxW / 2 + 3);
    var p = pad || 0;
    var bottom = node.y + 51 + 12.5 * (lines.length - 1) + 4;
    return {
      left: node.x - halfW - p,
      right: node.x + halfW + p,
      top: node.y + 41 - p,
      bottom: bottom + p
    };
  }

  function rayRectExit(ox, oy, ux, uy, rect) {
    var tmin = -Infinity, tmax = Infinity;
    if (Math.abs(ux) < 1e-9) {
      if (ox < rect.left || ox > rect.right) return -1;
    } else {
      var tx1 = (rect.left - ox) / ux, tx2 = (rect.right - ox) / ux;
      if (tx1 > tx2) { var tmp = tx1; tx1 = tx2; tx2 = tmp; }
      tmin = Math.max(tmin, tx1);
      tmax = Math.min(tmax, tx2);
    }
    if (Math.abs(uy) < 1e-9) {
      if (oy < rect.top || oy > rect.bottom) return -1;
    } else {
      var ty1 = (rect.top - oy) / uy, ty2 = (rect.bottom - oy) / uy;
      if (ty1 > ty2) { var tmp2 = ty1; ty1 = ty2; ty2 = tmp2; }
      tmin = Math.max(tmin, ty1);
      tmax = Math.min(tmax, ty2);
    }
    if (tmax < 0 || tmin > tmax) return -1;
    return tmax;
  }

  function trimDistance(node, ux, uy) {
    var rx = PORTRAIT_ELLIPSE.rx + 1, ry = PORTRAIT_ELLIPSE.ry + 1;
    var dist = 1 / Math.sqrt(Math.pow(ux / rx, 2) + Math.pow(uy / ry, 2));
    var rectExit = rayRectExit(node.x, node.y, ux, uy, nodeLabelBox(node, 2));
    if (rectExit > dist) dist = rectExit;
    return dist;
  }

  function trimEdge(a, b) {
    var dx = b.x - a.x, dy = b.y - a.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var da = trimDistance(a, ux, uy);
    var db = trimDistance(b, -ux, -uy);
    if (da + db > len - 6) {
      var k = Math.max(0, (len - 6) / Math.max(1, da + db));
      da *= k; db *= k;
    }
    return {
      x1: a.x + ux * da, y1: a.y + uy * da,
      x2: b.x - ux * db, y2: b.y - uy * db
    };
  }

  function segmentHitsBox(x1, y1, x2, y2, box) {
    var dx = x2 - x1, dy = y2 - y1;
    var tmin = 0, tmax = 1;
    var ps = [-dx, dx, -dy, dy];
    var qs = [x1 - box.left, box.right - x1, y1 - box.top, box.bottom - y1];
    for (var i = 0; i < 4; i++) {
      if (Math.abs(ps[i]) < 1e-9) {
        if (qs[i] < 0) return false;
        continue;
      }
      var t = qs[i] / ps[i];
      if (ps[i] < 0) {
        if (t > tmax) return false;
        if (t > tmin) tmin = t;
      } else {
        if (t < tmin) return false;
        if (t < tmax) tmax = t;
      }
    }
    return tmin <= tmax;
  }

  function polylineClear(points, boxes) {
    for (var i = 0; i < points.length - 1; i++) {
      var a = points[i], b = points[i + 1];
      for (var j = 0; j < boxes.length; j++) {
        if (segmentHitsBox(a.x, a.y, b.x, b.y, boxes[j])) return false;
      }
    }
    return true;
  }

  function pathLength(points) {
    var len = 0;
    for (var i = 0; i < points.length - 1; i++) {
      var dx = points[i + 1].x - points[i].x, dy = points[i + 1].y - points[i].y;
      len += Math.sqrt(dx * dx + dy * dy);
    }
    return len;
  }

  function polylineClearForEdge(points, obstacles, fromId, toId) {
    for (var i = 0; i < points.length - 1; i++) {
      var a = points[i], b = points[i + 1];
      for (var j = 0; j < obstacles.length; j++) {
        var ob = obstacles[j];
        if (ob.nodeId === fromId && ob.type === "avatar" && i === 0) continue;
        if (ob.nodeId === toId && ob.type === "avatar" && i === points.length - 2) continue;
        if (segmentHitsBox(a.x, a.y, b.x, b.y, ob)) return false;
      }
    }
    return true;
  }

  function pointInsideObstacle(p, obstacles) {
    for (var i = 0; i < obstacles.length; i++) {
      var b = obstacles[i];
      if (p.x > b.left + 0.5 && p.x < b.right - 0.5 && p.y > b.top + 0.5 && p.y < b.bottom - 0.5) return true;
    }
    return false;
  }

  function cornerPoints(obstacles, margin) {
    var pts = [], seen = {};
    obstacles.forEach(function (b) {
      var left = Math.max(4, b.left - margin), right = Math.min(796, b.right + margin);
      var top = Math.max(4, b.top - margin), bottom = Math.min(476, b.bottom + margin);
      [[left, top], [right, top], [left, bottom], [right, bottom]].forEach(function (xy) {
        var key = xy[0].toFixed(1) + "|" + xy[1].toFixed(1);
        if (!seen[key]) { seen[key] = true; pts.push({ x: xy[0], y: xy[1] }); }
      });
    });
    return pts;
  }

  function segmentAllowedForRoute(a, b, ia, ib, nodeCount, obstacles, fromId, toId) {
    for (var j = 0; j < obstacles.length; j++) {
      var ob = obstacles[j];
      if (ob.nodeId === fromId && ob.type === "avatar" && ia === 0) continue;
      if (ob.nodeId === toId && ob.type === "avatar" && ib === nodeCount - 1) continue;
      if (segmentHitsBox(a.x, a.y, b.x, b.y, ob)) return false;
    }
    return true;
  }

  function shortestVisibilityPath(start, end, corners, obstacles, fromId, toId) {
    var nodes = [start].concat(corners, [end]);
    var n = nodes.length;
    var dist = new Array(n), prev = new Array(n), used = new Array(n);
    for (var i = 0; i < n; i++) { dist[i] = Infinity; prev[i] = -1; used[i] = false; }
    dist[0] = 0;
    for (var iter = 0; iter < n; iter++) {
      var u = -1, bestD = Infinity;
      for (var k = 0; k < n; k++) {
        if (!used[k] && dist[k] < bestD) { bestD = dist[k]; u = k; }
      }
      if (u < 0) break;
      if (u === n - 1) break;
      used[u] = true;
      for (var v = 0; v < n; v++) {
        if (used[v] || v === u) continue;
        if (!segmentAllowedForRoute(nodes[u], nodes[v], u, v, n, obstacles, fromId, toId)) continue;
        var dx = nodes[u].x - nodes[v].x, dy = nodes[u].y - nodes[v].y;
        var nd = dist[u] + Math.sqrt(dx * dx + dy * dy);
        if (nd < dist[v]) { dist[v] = nd; prev[v] = u; }
      }
    }
    if (prev[n - 1] < 0) return null;
    var path = [], cur = n - 1;
    while (cur >= 0) { path.unshift(nodes[cur]); cur = prev[cur]; }
    return path;
  }

  function routeEdgePath(t, obstacles, fromId, toId) {
    var start = { x: t.x1, y: t.y1 };
    var end = { x: t.x2, y: t.y2 };
    var straight = [start, end];
    if (polylineClearForEdge(straight, obstacles, fromId, toId)) return straight;
    var hits = obstacles.filter(function (b) {
      if ((b.nodeId === fromId || b.nodeId === toId) && b.type === "avatar") return false;
      return segmentHitsBox(start.x, start.y, end.x, end.y, b);
    });
    var cands = cornerPoints(hits, 5).filter(function (p) { return !pointInsideObstacle(p, obstacles); });
    if (!cands.length) cands = cornerPoints(obstacles, 5).filter(function (p) { return !pointInsideObstacle(p, obstacles); });
    var best = null, bestLen = Infinity;
    cands.forEach(function (w) {
      var pts = [start, w, end];
      if (!polylineClearForEdge(pts, obstacles, fromId, toId)) return;
      var len = pathLength(pts);
      if (len < bestLen) { bestLen = len; best = pts; }
    });
    if (best) return best;
    if (cands.length <= 24) {
      for (var i = 0; i < cands.length; i++) {
        for (var j = 0; j < cands.length; j++) {
          var p1 = cands[i], p2 = cands[j];
          if (p1.x === p2.x && p1.y === p2.y) continue;
          var pts2 = [start, p1, p2, end];
          if (!polylineClearForEdge(pts2, obstacles, fromId, toId)) continue;
          var len2 = pathLength(pts2);
          if (len2 < bestLen) { bestLen = len2; best = pts2; }
        }
      }
    }
    if (best) return best;
    var allCorners = cornerPoints(obstacles, 5).filter(function (p) { return !pointInsideObstacle(p, obstacles); });
    var vis = shortestVisibilityPath(start, end, allCorners, obstacles, fromId, toId);
    return vis || straight;
  }

  function pathD(points) {
    return points.map(function (p, i) {
      return (i ? "L " : "M ") + p.x.toFixed(1) + " " + p.y.toFixed(1);
    }).join(" ");
  }

  function nodeSvg(show, node, sel, neighbors) {
    var p = portraitFor(node);
    var x = node.x, y = node.y;
    var lines = wrapName(englishName(node));
    var isSel = node.id === sel;
    var isNb = !!neighbors[node.id];
    var cls = "atlas-node" + (p ? " has-portrait" : " is-vector-fallback") +
      (isSel ? " is-selected" : "") + (isNb ? " is-neighbor" : "") + (!isSel && !isNb ? " is-dim" : "");
    var clipId = shapeId(show, node, "clip");
    var art = "";
    var outline = "";
    if (p) {
      var rect = portraitRect(node, p) || { x: x - PORTRAIT_ELLIPSE.rx, y: y - PORTRAIT_ELLIPSE.ry, width: PORTRAIT_ELLIPSE.rx * 2, height: PORTRAIT_ELLIPSE.ry * 2 };
      art = '<image class="atlas-node-portrait" data-atlas-portrait="' + node.id + '" href="' + esc(p.src) +
        '" x="' + rect.x.toFixed(2) + '" y="' + rect.y.toFixed(2) +
        '" width="' + rect.width.toFixed(2) + '" height="' + rect.height.toFixed(2) +
        '" preserveAspectRatio="none" clip-path="url(#' + clipId + ')" />';
    } else {
      var d = silhouettePath(show, node);
      art = '<path class="atlas-node-silhouette" d="' + d + '"></path>' +
        '<g class="atlas-node-vector-clip" clip-path="url(#' + clipId + ')">' + vectorArt(show, node) + "</g>";
      outline = '<path class="atlas-node-outline" d="' + d + '"></path>';
    }
    var label = '<text class="atlas-node-label" x="' + x + '" y="' + y + '" text-anchor="middle">' +
      lines.map(function (line, i) {
        return '<tspan x="' + x + '" dy="' + (i === 0 ? 51 : 12.5) + '">' + esc(line) + "</tspan>";
      }).join("") + "</text>";
    var aria = englishName(node) + "：" + node.role + (p ? "" : "（原创矢量剪影）");
    return '<g class="' + cls + '" data-atlas-action="char" data-atlas-node="' + node.id + '" data-char="' + node.id +
      '" tabindex="0" role="button" aria-label="' + esc(aria) + '" aria-pressed="' + isSel + '">' +
      '<title>' + esc(englishName(node)) + (p ? "" : " · 原创矢量剪影") + "</title>" +
      art + '<ellipse class="atlas-node-hit" cx="' + x + '" cy="' + y + '" rx="' + PORTRAIT_ELLIPSE.rx + '" ry="' + PORTRAIT_ELLIPSE.ry + '"></ellipse>' +
      outline + label + "</g>";
  }

  function graphDefs(show) {
    return show.graph.nodes.map(function (node) {
      var p = portraitFor(node);
      var cid = shapeId(show, node, "clip");
      if (p) {
        return '<clipPath id="' + cid + '" clipPathUnits="userSpaceOnUse"><ellipse cx="' + node.x + '" cy="' + node.y +
          '" rx="' + PORTRAIT_ELLIPSE.rx + '" ry="' + PORTRAIT_ELLIPSE.ry + '"/></clipPath>';
      }
      var d = silhouettePath(show, node);
      return '<clipPath id="' + cid + '" clipPathUnits="userSpaceOnUse"><path d="' + d + '"/></clipPath>';
    }).join("");
  }

  function labelPixelWidth(text) {
    var w = 0;
    String(text || "").split("").forEach(function (ch) {
      w += ch.charCodeAt(0) > 255 ? 11.0 : 6.3;
    });
    return w;
  }

  function edgeObstacles(show) {
    var list = [];
    show.graph.nodes.forEach(function (n) {
      var portrait = !!portraitFor(n);
      var ax = portrait ? PORTRAIT_ELLIPSE.rx : 40;
      var ay = portrait ? PORTRAIT_ELLIPSE.ry : 44;
      list.push({
        nodeId: n.id, type: "avatar",
        left: n.x - ax, right: n.x + ax, top: n.y - ay, bottom: n.y + ay
      });
      var lb = nodeLabelBox(n, 0);
      list.push({
        nodeId: n.id, type: "label",
        left: lb.left, right: lb.right, top: lb.top, bottom: lb.bottom
      });
    });
    return list;
  }

  function overlapBox(a, b, pad) {
    return a.left < b.right + pad && b.left < a.right + pad && a.top < b.bottom + pad && b.top < a.bottom + pad;
  }

  function routeAtFraction(points, frac) {
    var segs = [], total = 0;
    for (var i = 0; i < points.length - 1; i++) {
      var a = points[i], b = points[i + 1];
      var dx = b.x - a.x, dy = b.y - a.y;
      var len = Math.sqrt(dx * dx + dy * dy);
      if (len > 0.01) {
        segs.push({ a: a, dx: dx, dy: dy, len: len, start: total });
        total += len;
      }
    }
    if (!segs.length) return null;
    var target = total * frac;
    var seg = segs[segs.length - 1];
    for (var k = 0; k < segs.length; k++) {
      if (target <= segs[k].start + segs[k].len) { seg = segs[k]; break; }
    }
    var local = Math.max(0, Math.min(seg.len, target - seg.start));
    var ratio = local / seg.len;
    return {
      x: seg.a.x + seg.dx * ratio,
      y: seg.a.y + seg.dy * ratio,
      ux: seg.dx / seg.len,
      uy: seg.dy / seg.len
    };
  }

  function placeEdgeLabel(points, label, obstacles, placed) {
    var w = labelPixelWidth(label) + 8;
    var h = 15;
    var fracs = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74, 0.18, 0.82, 0.9, 0.1, 0.95, 0.05];
    var offsets = [0, 11, -11, 17, -17, 23, -23, 29, -29, 35, -35, 41, -41, 47, -47, 53, -53];
    var best = null, bestScore = Infinity, bestHard = null, bestHardScore = Infinity;
    for (var fi = 0; fi < fracs.length; fi++) {
      var frac = fracs[fi];
      var pt = routeAtFraction(points, frac);
      if (!pt) continue;
      var nx = -pt.uy, ny = pt.ux;
      for (var oi = 0; oi < offsets.length; oi++) {
        var off = offsets[oi];
        var cx = pt.x + nx * off;
        var cy = pt.y + ny * off;
        var box = { left: cx - w / 2, right: cx + w / 2, top: cy - h / 2, bottom: cy + h / 2 };
        var hard = false;
        var score = Math.abs(frac - 0.5) * 2 + Math.abs(off) * 0.03;
        if (box.left < 4 || box.right > 796 || box.top < 4 || box.bottom > 476) { hard = true; score += 50; }
        for (var a = 0; a < obstacles.length; a++) {
          if (overlapBox(box, obstacles[a], 2.5)) { hard = true; score += 40; }
        }
        for (var b = 0; b < placed.length; b++) {
          if (overlapBox(box, placed[b], 2.5)) { hard = true; score += 60; }
        }
        if (!hard) {
          if (score < bestScore) {
            bestScore = score;
            best = { x: cx, y: cy + 3.6, box: box };
          }
        } else if (score < bestHardScore) {
          bestHardScore = score;
          bestHard = { x: cx, y: cy + 3.6, box: box };
        }
      }
    }
    var chosen = best || bestHard;
    if (chosen) placed.push(chosen.box);
    return chosen;
  }

  function graphPanelHtml(show) {
    var sel = selectedId(show);
    var neighbors = neighborsOf(show, sel);
    var map = nodeMap(show);
    var obstacles = edgeObstacles(show);
    var placedLabels = [];
    var routedEdges = show.graph.relations.map(function (r) {
      var a = map[r.from], b = map[r.to];
      if (!a || !b) return null;
      var t = trimEdge(a, b);
      var pts = routeEdgePath(t, obstacles, r.from, r.to);
      return { r: r, pts: pts, active: r.from === sel || r.to === sel };
    });
    var edges = routedEdges.map(function (item) {
      if (!item) return "";
      var r = item.r, pts = item.pts, active = item.active;
      var lp = placeEdgeLabel(pts, r.shortLabel || r.label, obstacles, placedLabels);
      return '<g class="atlas-edge-group' + (active ? " is-active" : " is-dim") + '">' +
        '<path class="atlas-edge kind-' + r.kind + (active ? " is-active" : " is-dim") + '" data-atlas-edge="' + r.from + "|" + r.to +
        '" data-edge-kind="' + r.kind + '" d="' + pathD(pts) + '"></path>' +
        (lp ? '<text class="atlas-edge-label' + (active ? " is-active" : "") + '" data-atlas-edge-label="' + r.from + "|" + r.to +
          '" x="' + lp.x.toFixed(1) + '" y="' + lp.y.toFixed(1) +
          '" text-anchor="middle">' + esc(r.shortLabel || r.label) + "</text>" : "") + "</g>";
    }).join("");
    var nodes = show.graph.nodes.map(function (n) { return nodeSvg(show, n, sel, neighbors); }).join("");
    var hasPortraits = show.graph.nodes.some(function (n) { return !!portraitFor(n); });
    var hintHtml = '<p class="atlas-hint">点选人物肖像节点，或使用下方英文索引与键盘方向键，查看人物关系、相关曲目、原画出处与馆藏信息。' +
      '<span class="atlas-hint-mobile"> 可左右滑动查看完整关系图。</span>' +
      (hasPortraits ? "" : " 当前未加载馆藏肖像清单，人物均以原创时代服饰矢量剪影呈现。") + "</p>";
    return '<div class="atlas-graph-layout">' +
      '<div class="atlas-graph-main">' +
        '<div class="atlas-graph-scroll" tabindex="0" role="region" aria-label="人物关系图，可横向滚动查看">' +
          '<svg class="atlas-graph" viewBox="0 0 800 480" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="atlasGraphTitle atlasGraphDesc">' +
            '<title id="atlasGraphTitle">' + esc(show.zh) + "人物关系图</title>" +
            '<desc id="atlasGraphDesc">' + esc("展示《" + show.zh + "》主要人物的英文原名、肖像或原创矢量剪影及其关系。选中人物后在右侧或下方查看详细说明。") + "</desc>" +
            "<defs>" + graphDefs(show) + "</defs>" +
            '<g class="atlas-edges">' + edges + "</g>" +
            '<g class="atlas-nodes">' + nodes + "</g>" +
          "</svg>" +
        "</div>" +
        '<div class="atlas-graph-extra">' +
          graphLegendHtml(show) +
          charIndexHtml(show, hintHtml) +
        "</div>" +
      "</div>" +
      '<aside class="atlas-detail" id="atlasDetail" aria-live="polite" aria-atomic="true">' + detailHtml(show) + "</aside>" +
    "</div>";
  }

  function timelineHtml(show, kind) {
    var data = show[kind];
    var items = data.items.map(function (it) {
      var tag = it.tag || it.act || (kind === "plot" ? "剧情" : "历史");
      return '<li class="atlas-tl-item" data-atlas-item="' + esc(it.id) + '">' +
        '<span class="atlas-tl-dot" aria-hidden="true"></span>' +
        '<article class="atlas-card">' +
          '<div class="atlas-card-meta"><span class="atlas-year">' + esc(it.year || it.time) + '</span><span class="atlas-tag">' + esc(tag) + "</span></div>" +
          '<h4 class="serif">' + esc(it.title) + "</h4>" +
          "<p>" + esc(it.text) + "</p>" +
          trackRow(show.id, it.tracks) +
          sourceInline(show, it.sourceIds) +
        "</article></li>";
    }).join("");
    return '<div class="atlas-panel-head">' +
      '<p class="atlas-kicker">' + (kind === "plot" ? "剧情时间线 · 含剧透" : "历史时间线") + "</p>" +
      '<h3 class="serif">' + esc(data.title) + "</h3>" +
      '<p class="atlas-lede">' + esc(data.intro) + "</p>" +
    "</div>" +
    '<ol class="atlas-timeline atlas-timeline-' + kind + '">' + items + "</ol>";
  }

  function compareHtml(show) {
    var data = show.compare;
    var rows = data.rows.map(function (r, i) {
      return '<article class="atlas-compare-row" data-atlas-compare="' + esc(r.id) + '">' +
        '<header class="atlas-compare-head"><span class="atlas-compare-num">' + pad2(i + 1) + '</span><h4 class="serif">' + esc(r.topic) + "</h4></header>" +
        '<div class="atlas-compare-cols">' +
          '<div class="atlas-compare-col is-source"><p class="atlas-col-label">' + esc(data.sourceLabel) + '</p><p class="atlas-col-text">' + esc(r.source) + "</p></div>" +
          '<div class="atlas-compare-col is-stage"><p class="atlas-col-label">' + esc(data.stageLabel) + '</p><p class="atlas-col-text">' + esc(r.stage) + "</p></div>" +
        "</div>" +
        '<p class="atlas-compare-note"><strong>对照要点</strong> ' + esc(r.note) + "</p>" +
        trackRow(show.id, r.tracks) +
        sourceInline(show, r.sourceIds) +
      "</article>";
    }).join("");
    return '<div class="atlas-panel-head">' +
      '<p class="atlas-kicker">原著与改编对照 · 含剧透</p>' +
      '<h3 class="serif">' + esc(data.title) + "</h3>" +
      '<p class="atlas-lede">' + esc(data.note) + "</p>" +
    "</div>" +
    '<div class="atlas-compare">' + rows + "</div>";
  }

  function centerGraphOnSelected() {
    if (!dialogEl || typeof dialogEl.querySelector !== "function") return;
    var scroller = dialogEl.querySelector(".atlas-graph-scroll");
    if (!scroller || !scroller.clientWidth || scroller.scrollWidth <= scroller.clientWidth) return;
    var show = ATLAS[state.show];
    if (!show) return;
    var node = nodeMap(show)[selectedId(show)];
    if (!node) return;
    var target = (node.x / 800) * scroller.scrollWidth - scroller.clientWidth / 2;
    var max = scroller.scrollWidth - scroller.clientWidth;
    try {
      scroller.scrollLeft = Math.max(0, Math.min(max, target));
    } catch (e) {}
  }

  function renderBody(show) {
    var body = part("#atlasBody");
    if (!body) return;
    if (body.classList) body.classList.toggle("is-graph", state.revealed && state.tab === "graph");
    if (!state.revealed) {
      body.innerHTML = '<div class="atlas-gate-card">' +
        '<h3 class="serif">先确认：本页包含剧透</h3>' +
        '<p>展开后可查看《' + esc(show.zh) + '》的四类互动资料：</p>' +
        '<ul class="atlas-gate-list">' +
          "<li><strong>人物关系</strong>：带馆藏原画或原创矢量剪影的人物关系图、关系说明、相关曲目与出处。</li>" +
          "<li><strong>剧情时间线</strong>：按演出顺序梳理的关键情节。</li>" +
          "<li><strong>历史时间线</strong>：" + (show.id === "poto" ? "真实剧院史、小说出版与音乐剧首演。" : "与舞台情节对照的真实历史事件。") + "</li>" +
          "<li><strong>" + (show.id === "poto" ? "小说 vs 音乐剧" : "史实 vs 舞台") + "</strong>：区分原著/史实与舞台改编。</li>" +
        "</ul>" +
        '<p class="atlas-gate-foot">点击上方「显示含剧透内容」开始查看。所有来源链接均在新标签页打开。</p>' +
      "</div>";
      return;
    }
    var content;
    if (state.tab === "graph") content = graphPanelHtml(show);
    else if (state.tab === "plot") content = timelineHtml(show, "plot");
    else if (state.tab === "history") content = timelineHtml(show, "history");
    else content = compareHtml(show);
    body.innerHTML = '<section class="atlas-panel" id="atlasPanel-' + state.tab + '" role="tabpanel" aria-labelledby="atlasTab-' + state.tab + '" tabindex="0">' +
      content + "</section>";
    if (state.tab === "graph") centerGraphOnSelected();
  }

  function isCompactViewport() {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
    try {
      return !!window.matchMedia("(max-width: 560px)").matches ||
        (!!window.matchMedia("(max-width: 900px)").matches && !!window.matchMedia("(max-height: 500px)").matches);
    } catch (e) { return false; }
  }

  function moveFocusOutOfControls() {
    if (!dialogEl || !dialogEl.querySelector || typeof document === "undefined") return;
    var active = document.activeElement;
    var controls = dialogEl.querySelector(".atlas-controls");
    if (!active || !controls || !controls.contains || !controls.contains(active)) return;
    var target = dialogEl.querySelector(".atlas-tab.is-active") || dialogEl.querySelector(".atlas-close");
    if (target && target.focus) {
      try { target.focus(); } catch (e) {}
    }
  }

  function setCollapsed(next) {
    next = !!next;
    if (state.collapsed === next) return;
    if (next) moveFocusOutOfControls();
    state.collapsed = next;
    if (dialogEl && dialogEl.setAttribute) dialogEl.setAttribute("data-atlas-collapsed", next ? "true" : "false");
  }

  function resetCompactScroll(body) {
    state.collapsed = false;
    scrollState.lastTop = 0;
    scrollState.peakTop = 0;
    scrollState.resumeTop = 0;
    scrollState.lastMax = null;
    if (dialogEl && dialogEl.setAttribute) dialogEl.setAttribute("data-atlas-collapsed", "false");
    if (body && typeof body.scrollTop === "number" && body.scrollTop !== 0) {
      try { body.scrollTop = 0; } catch (e) {}
    }
  }

  function onAtlasBodyScroll() {
    if (!state.open || !state.revealed || !isCompactViewport()) {
      if (state.collapsed) setCollapsed(false);
      return;
    }
    var body = part("#atlasBody");
    if (!body) return;
    var max = Math.max(0, (body.scrollHeight || 0) - (body.clientHeight || 0));
    if (max <= 0) {
      if (state.collapsed) setCollapsed(false);
      scrollState.lastTop = 0;
      scrollState.peakTop = 0;
      scrollState.resumeTop = 0;
      scrollState.lastMax = 0;
      return;
    }
    var rawTop = body.scrollTop || 0;
    var top = Math.max(0, Math.min(max, rawTop));
    var prevTop = scrollState.lastTop;
    var prevMax = scrollState.lastMax;
    scrollState.lastTop = top;
    scrollState.lastMax = max;
    if (!state.collapsed) {
      if (top < COLLAPSE_MIN_SCROLL) {
        scrollState.resumeTop = 0;
        return;
      }
      if (prevMax !== null && max < prevMax - 1) return;
      if (top > prevTop && top >= scrollState.resumeTop + RECOLLAPSE_DOWN_DELTA) {
        scrollState.peakTop = top;
        setCollapsed(true);
      }
    } else {
      if (prevMax !== null && max < prevMax - 1) {
        scrollState.peakTop = Math.min(scrollState.peakTop, max);
      }
      if (top > scrollState.peakTop) scrollState.peakTop = top;
      if (top <= 2 || top <= scrollState.peakTop - RESTORE_UP_DELTA) {
        scrollState.resumeTop = top;
        scrollState.peakTop = top;
        setCollapsed(false);
      }
    }
  }

  function onAtlasResize() {
    if (!state.open) return;
    if (!isCompactViewport()) {
      if (state.collapsed) setCollapsed(false);
      return;
    }
    if (state.collapsed) {
      var body = part("#atlasBody");
      if (body && (body.scrollHeight || 0) <= (body.clientHeight || 0)) setCollapsed(false);
    }
  }

  function renderAll() {
    var d = ensureDialog();
    if (!d) return;
    var show = ATLAS[state.show] || ATLAS.hamilton;
    if (TABS.indexOf(state.tab) < 0) state.tab = "graph";
    state.collapsed = false;
    if (d.setAttribute) {
      d.setAttribute("data-atlas-show", show.id);
      d.setAttribute("data-atlas-revealed", state.revealed ? "true" : "false");
      d.setAttribute("data-atlas-collapsed", "false");
    }
    var title = part("#atlasTitle");
    if (title) title.textContent = show.zh + " · 剧目地图";
    var sub = part("#atlasSub");
    if (sub) sub.textContent = show.title + " · " + show.subtitle;
    renderShowbar(show);
    renderSpoiler(show);
    renderTabs(show);
    renderBody(show);
    resetCompactScroll(part("#atlasBody"));
  }

  function updateGraphSelection() {
    if (!dialogEl) return;
    var show = ATLAS[state.show];
    var sel = selectedId(show);
    var neighbors = neighborsOf(show, sel);
    var nodes = dialogEl.querySelectorAll ? dialogEl.querySelectorAll("[data-atlas-node]") : [];
    Array.prototype.forEach.call(nodes, function (el) {
      var id = el.getAttribute && el.getAttribute("data-atlas-node");
      var isSel = id === sel;
      var isNb = !!neighbors[id];
      if (el.classList) {
        el.classList.toggle("is-selected", isSel);
        el.classList.toggle("is-neighbor", isNb);
        el.classList.toggle("is-dim", !isSel && !isNb);
      }
      if (el.setAttribute) el.setAttribute("aria-pressed", String(isSel));
    });
    var edges = dialogEl.querySelectorAll ? dialogEl.querySelectorAll("[data-atlas-edge]") : [];
    Array.prototype.forEach.call(edges, function (el) {
      var key = (el.getAttribute && el.getAttribute("data-atlas-edge")) || "";
      var parts = key.split("|");
      var active = parts[0] === sel || parts[1] === sel;
      if (el.classList) {
        el.classList.toggle("is-active", active);
        el.classList.toggle("is-dim", !active);
      }
      var group = el.parentNode;
      if (group && group.classList) {
        group.classList.toggle("is-active", active);
        group.classList.toggle("is-dim", !active);
      }
    });
    var labels = dialogEl.querySelectorAll ? dialogEl.querySelectorAll(".atlas-edge-label") : [];
    Array.prototype.forEach.call(labels, function (el) {
      var lkey = (el.getAttribute && el.getAttribute("data-atlas-edge-label")) || "";
      var lparts = lkey.split("|");
      var lactive = lparts[0] === sel || lparts[1] === sel;
      if (el.classList) el.classList.toggle("is-active", lactive);
    });
    var idxBtns = dialogEl.querySelectorAll ? dialogEl.querySelectorAll("[data-atlas-index]") : [];
    Array.prototype.forEach.call(idxBtns, function (el) {
      var id = el.getAttribute && el.getAttribute("data-atlas-index");
      if (el.classList) el.classList.toggle("is-active", id === sel);
      if (el.setAttribute) el.setAttribute("aria-pressed", String(id === sel));
    });
    var detail = part("#atlasDetail");
    if (detail) {
      detail.innerHTML = detailHtml(show);
      detail.scrollTop = 0;
    }
  }

  /* ---------------- 原画查看层 ---------------- */

  function artworkFieldsHtml(p) {
    var url = p.url ? String(p.url) : "";
    var urlHtml = safeExternalUrl(url)
      ? '<a class="atlas-credit-url" href="' + esc(url) + '" target="_blank" rel="noopener noreferrer">' + esc(portraitLinkLabel(p)) + "</a>"
      : esc(url || "—");
    return '<dl class="atlas-credit-list">' +
      '<div><dt>artist</dt><dd>' + esc(p.artist || "—") + "</dd></div>" +
      '<div><dt>date</dt><dd>' + esc(p.date || "—") + "</dd></div>" +
      '<div><dt>museum</dt><dd>' + esc(p.museum || "—") + "</dd></div>" +
      '<div><dt>url</dt><dd>' + urlHtml + "</dd></div>" +
      '<div><dt>license</dt><dd>' + esc(p.license || "—") + "</dd></div>" +
    "</dl>";
  }

  function renderArtwork() {
    var host = part("#atlasArtwork");
    if (!host) return;
    var show = ATLAS[state.show];
    var node = state.artwork && show ? nodeMap(show)[state.artwork] : null;
    var p = node ? portraitFor(node) : null;
    if (!node || !p) {
      host.hidden = true;
      host.innerHTML = "";
      return;
    }
    host.hidden = false;
    host.innerHTML = '<div class="atlas-artwork-backdrop" data-atlas-action="artwork-close" aria-hidden="true"></div>' +
      '<section class="atlas-artwork-card" role="dialog" aria-modal="true" aria-labelledby="atlasArtworkTitle">' +
        '<header class="atlas-artwork-head">' +
          '<div><p class="atlas-kicker">馆藏原画</p><h3 class="serif" id="atlasArtworkTitle">' + esc(englishName(node)) + "</h3>" +
          '<p class="atlas-artwork-zh">' + esc(node.name) + "</p></div>" +
          '<button type="button" class="atlas-close" id="atlasArtworkClose" data-atlas-action="artwork-close" aria-label="关闭原画">关闭</button>' +
        "</header>" +
        '<div class="atlas-artwork-stage"><img class="atlas-artwork-img" src="' + esc(p.src) + '" alt="' + esc(englishName(node) + " 馆藏原画") + '"></div>' +
        '<div class="atlas-artwork-meta">' + artworkFieldsHtml(p) + "</div>" +
      "</section>";
  }

  function openArtwork(id) {
    var show = ATLAS[state.show];
    if (!show || !nodeMap(show)[id]) return;
    if (!portraitFor(nodeMap(show)[id])) return;
    state.artworkTrigger = document.activeElement || null;
    state.artwork = id;
    renderArtwork();
    focusPart("#atlasArtworkClose");
  }

  function closeArtwork(refocus) {
    var trigger = state.artworkTrigger;
    state.artwork = null;
    state.artworkTrigger = null;
    var host = part("#atlasArtwork");
    if (host) {
      host.hidden = true;
      host.innerHTML = "";
    }
    if (refocus) {
      if (trigger && trigger.focus) {
        try { trigger.focus(); } catch (e) {}
      } else {
        var btn = dialogEl && dialogEl.querySelector ? dialogEl.querySelector('[data-atlas-action="artwork"]') : null;
        if (btn && btn.focus) { try { btn.focus(); } catch (e) {} }
      }
    }
  }

  /* ---------------- 交互 ---------------- */

  function focusPart(sel) {
    var el = part(sel);
    if (el && el.focus) {
      try { el.focus(); } catch (e) {}
    }
  }

  function open(showId) {
    ensureStyles();
    var d = ensureDialog();
    if (!d) return api;
    var id = showId && ATLAS[showId] ? showId : (queryShow() || currentShow());
    state.show = id;
    state.revealed = false;
    state.tab = "graph";
    state.artwork = null;
    state.artworkTrigger = null;
    state.open = true;
    state.lastFocus = (typeof document !== "undefined" && document.activeElement) || null;
    if (d.hidden) d.hidden = false;
    if (d.open !== true && typeof d.showModal === "function") {
      try {
        if (!d.open) d.showModal();
      } catch (e) {
        if (d.setAttribute) d.setAttribute("open", "");
      }
    } else if (d.setAttribute && !(d.hasAttribute && d.hasAttribute("open"))) {
      d.setAttribute("open", "");
    }
    var artworkHost = part("#atlasArtwork");
    if (artworkHost) { artworkHost.hidden = true; artworkHost.innerHTML = ""; }
    renderAll();
    syncUrl(true);
    focusPart('[data-atlas-action="reveal"]');
    return api;
  }

  function close() {
    var d = dialogEl;
    state.open = false;
    state.artwork = null;
    state.artworkTrigger = null;
    if (d) {
      var artworkHost = part("#atlasArtwork");
      if (artworkHost) { artworkHost.hidden = true; artworkHost.innerHTML = ""; }
      try {
        if (d.open && typeof d.close === "function") d.close();
      } catch (e) {}
      if (d.removeAttribute) d.removeAttribute("open");
      d.hidden = true;
    }
    syncUrl(false);
    if (state.lastFocus && state.lastFocus.focus) {
      try { state.lastFocus.focus(); } catch (e) {}
    }
    state.lastFocus = null;
  }

  function selectShow(id) {
    if (!ATLAS[id]) return;
    if (state.artwork) closeArtwork(false);
    state.show = id;
    state.revealed = false;
    state.tab = "graph";
    renderAll();
    focusPart('[data-atlas-action="reveal"]');
  }

  function revealSpoilers() {
    state.revealed = true;
    renderAll();
    focusPart("#atlasTab-" + state.tab);
  }

  function hideSpoilers() {
    if (state.artwork) closeArtwork(false);
    state.revealed = false;
    renderAll();
    focusPart('[data-atlas-action="reveal"]');
  }

  function selectTab(tab, shouldFocus) {
    if (TABS.indexOf(tab) < 0) return;
    if (state.artwork) closeArtwork(false);
    state.tab = tab;
    renderAll();
    if (shouldFocus) focusPart("#atlasTab-" + tab);
  }

  function selectCharacter(id) {
    var show = ATLAS[state.show];
    if (!show || !nodeMap(show)[id]) return;
    if (state.artwork) closeArtwork(false);
    state.selected[show.id] = id;
    if (state.revealed && state.tab === "graph") updateGraphSelection();
  }

  function handleTabKey(e, tabEl) {
    var order = tabsFor(ATLAS[state.show]).map(function (t) { return t.id; });
    var current = tabEl.getAttribute("data-tab") || state.tab;
    var idx = order.indexOf(current);
    if (idx < 0) idx = order.indexOf(state.tab);
    if (idx < 0) idx = 0;
    var next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = (idx + 1) % order.length;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = (idx - 1 + order.length) % order.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = order.length - 1;
    if (next >= 0) {
      if (e.preventDefault) e.preventDefault();
      selectTab(order[next], true);
    }
  }

  function onDocumentClick(e) {
    var t = e && e.target;
    if (!t || !t.closest) return;
    var openBtn = t.closest("[data-open-atlas], #atlasOpen");
    if (openBtn) {
      if (e.preventDefault) e.preventDefault();
      open(currentShow());
      return;
    }
    if (!state.open || !dialogEl) return;
    if (t === dialogEl) { close(); return; }
    var actionEl = t.closest("[data-atlas-action]");
    if (!actionEl) {
      var trackEl = t.closest("[data-atlas-track]");
      if (trackEl) close();
      return;
    }
    var action = actionEl.getAttribute("data-atlas-action");
    if (action === "close") close();
    else if (action === "reveal") revealSpoilers();
    else if (action === "hide") hideSpoilers();
    else if (action === "show") selectShow(actionEl.getAttribute("data-show"));
    else if (action === "tab") selectTab(actionEl.getAttribute("data-tab"), true);
    else if (action === "char") selectCharacter(actionEl.getAttribute("data-char"));
    else if (action === "artwork") openArtwork(actionEl.getAttribute("data-char") || state.selected[state.show]);
    else if (action === "artwork-close") closeArtwork(true);
  }

  function onDocumentKeydown(e) {
    if (!state.open) return;
    if (e.key === "Escape") {
      if (e.preventDefault) e.preventDefault();
      if (state.artwork) closeArtwork(true);
      else close();
      return;
    }
    if (state.artwork && e.key === "Tab" && dialogEl && dialogEl.querySelectorAll) {
      var focusables = dialogEl.querySelectorAll('.atlas-artwork-view button, .atlas-artwork-view a[href]');
      if (focusables && focusables.length) {
        var list = Array.prototype.slice.call(focusables);
        var first = list[0], last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          if (e.preventDefault) e.preventDefault();
          if (last.focus) last.focus();
          return;
        }
        if (!e.shiftKey && document.activeElement === last) {
          if (e.preventDefault) e.preventDefault();
          if (first.focus) first.focus();
          return;
        }
      }
    }
    var t = e && e.target;
    if (!t || !t.closest) return;
    var node = t.closest("[data-atlas-node]");
    if (node && (e.key === "Enter" || e.key === " " || e.key === "Spacebar")) {
      if (e.preventDefault) e.preventDefault();
      selectCharacter(node.getAttribute("data-char"));
      return;
    }
    var tab = t.closest(".atlas-tab");
    if (tab) handleTabKey(e, tab);
  }

  function boot() {
    if (booted) return;
    booted = true;
    ensureStyles();
    if (typeof document !== "undefined" && document.addEventListener) {
      document.addEventListener("click", onDocumentClick);
      document.addEventListener("keydown", onDocumentKeydown);
    }
    if (typeof window !== "undefined" && window.addEventListener) {
      try { window.addEventListener("resize", onAtlasResize); } catch (e) {}
    }
    if (queryAtlasWanted()) {
      open(queryShow() || currentShow());
    }
  }

  var api = {
    data: ATLAS,
    tabs: TABS,
    open: open,
    close: close,
    selectShow: selectShow,
    revealSpoilers: revealSpoilers,
    hideSpoilers: hideSpoilers,
    selectTab: selectTab,
    selectCharacter: selectCharacter,
    trackHref: trackHref,
    getState: function () {
      return {
        open: state.open,
        show: state.show,
        revealed: state.revealed,
        tab: state.tab,
        collapsed: state.collapsed,
        artwork: state.artwork,
        selected: { hamilton: state.selected.hamilton, poto: state.selected.poto }
      };
    },
    isOpen: function () { return !!state.open; }
  };

  window.MUSICAL_ATLAS = api;
  boot();
})();
