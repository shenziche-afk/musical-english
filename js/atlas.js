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
          { id: "alexander", name: "亚历山大·汉密尔顿", nameEn: "Alexander Hamilton", short: "汉密尔顿", role: "核心人物 · 移民、孤儿与首任财政部长", group: "核心", x: 390, y: 240,
            bio: "生于加勒比海尼维斯岛，少年时靠写作获得资助前往北美。独立战争中担任华盛顿副官，战后成为律师、制宪推动者与首任财政部长。音乐剧以他的笔与野心串起美国建国初期。",
            tracks: [1, 3, 23, 36, 45],
            sourceIds: ["h_brit", "h_nps", "h_gilder_ham"] },
          { id: "burr", name: "阿龙·伯尔", nameEn: "Aaron Burr", short: "伯尔", role: "旁白者 · 政敌与决斗对手", group: "核心", x: 400, y: 80,
            bio: "普林斯顿毕业生、律师与政治家，革命战争时期曾任军官。音乐剧中他既是叙述者，也是汉密尔顿一生的镜像：谨慎、等待、渴望权力，最终在1804年决斗中开枪击中汉密尔顿。",
            tracks: [2, 13, 22, 42, 43, 45],
            sourceIds: ["h_burr", "h_duel"] },
          { id: "eliza", name: "伊莱莎·斯凯勒·汉密尔顿", nameEn: "Elizabeth Schuyler Hamilton", short: "伊莱莎", role: "妻子 · 遗产的讲述者", group: "核心", x: 205, y: 315,
            bio: "纽约州政治家菲利普·斯凯勒之女，1780年与汉密尔顿结婚。音乐剧把她从一见钟情的少女写到独撑家庭、最终整理丈夫遗产的讲述者；历史上她长期致力于孤儿慈善与保存汉密尔顿的文件。",
            tracks: [10, 17, 23, 38, 41, 46],
            sourceIds: ["h_eliza", "h_eliza_smith"] },
          { id: "angelica", name: "安吉莉卡·斯凯勒·丘奇", nameEn: "Angelica Schuyler Church", short: "安吉莉卡", role: "姐姐 · 知己与政治对话者", group: "家人", x: 95, y: 195,
            bio: "伊莱莎的姐姐，1780年已嫁给英国国会议员约翰·丘奇。音乐剧把她写成与汉密尔顿智识相当的知己，并用《Satisfied》虚构了一段她为妹妹退让的内心独白。",
            tracks: [5, 11, 26, 38],
            sourceIds: ["h_angelica_oup", "h_angelica_nysm"] },
          { id: "washington", name: "乔治·华盛顿", nameEn: "George Washington", short: "华盛顿", role: "总司令 · 导师与政治靠山", group: "政治", x: 560, y: 160,
            bio: "大陆军总司令、美国首任总统。汉密尔顿自1777年起担任他的副官，两人既有深厚信任也有冲突；音乐剧用《History Has Its Eyes on You》和《One Last Time》写出他对继承者的告诫与退出。",
            tracks: [8, 19, 32],
            sourceIds: ["h_wash", "h_farewell"] },
          { id: "jefferson", name: "托马斯·杰斐逊", nameEn: "Thomas Jefferson", short: "杰斐逊", role: "国务卿 · 财政政策的政敌", group: "政治", x: 690, y: 90,
            bio: "美国第三任总统，1790年代任国务卿。他反对汉密尔顿的联邦财政计划与强势中央政府，音乐剧用两场《Cabinet Battle》呈现两人截然不同的国家愿景。",
            tracks: [24, 25, 28, 30, 31, 42],
            sourceIds: ["h_jefferson", "h_parties"] },
          { id: "madison", name: "詹姆斯·麦迪逊", nameEn: "James Madison", short: "麦迪逊", role: "制宪者 · 合作者与政敌", group: "政治", x: 585, y: 45,
            bio: "美国宪法的重要设计者，与汉密尔顿、杰伊合写《联邦党人文集》。1790年代他与汉密尔顿在国债与首都问题上达成妥协，随后又在财政与外交政策上成为对手。",
            tracks: [23, 25, 28, 31, 42],
            sourceIds: ["h_madison", "h_fed"] },
          { id: "king", name: "乔治三世", nameEn: "King George III", short: "乔治三世", role: "英国国王 · 殖民地的宗主", group: "政治", x: 755, y: 190,
            bio: "北美殖民地独立前的英国君主。音乐剧把北美独立战争与英美关系写成他反复出现的独唱抒情曲《You'll Be Back》，以流行情歌戏仿失恋与失落的帝国。",
            tracks: [7, 21, 33],
            sourceIds: ["h_king_royal", "h_king_loc"] },
          { id: "lafayette", name: "拉法叶侯爵", nameEn: "Marquis de Lafayette", short: "拉法叶", role: "法国志愿军官 · 战友", group: "革命", x: 690, y: 310,
            bio: "法国贵族出身的志愿军官，在北美独立战争中成为华盛顿麾下的重要将领，也是汉密尔顿与劳伦斯的朋友。音乐剧把他写成充满激情的年轻盟友，并以《Guns and Ships》展示他的说唱速度。",
            tracks: [18, 20],
            sourceIds: ["h_lafayette", "h_alliance"] },
          { id: "laurens", name: "约翰·劳伦斯", nameEn: "John Laurens", short: "劳伦斯", role: "南卡军官 · 挚友", group: "革命", x: 565, y: 365,
            bio: "南卡罗来纳军官与政治家，主张招募黑人士兵并废除奴隶制，是汉密尔顿的密友。1782年在南卡的一次小规模冲突中阵亡；音乐剧把他压缩进汉密尔顿的战争岁月。",
            tracks: [3, 4, 14, 18],
            sourceIds: ["h_laurens"] },
          { id: "mulligan", name: "赫拉克勒斯·穆里根", nameEn: "Hercules Mulligan", short: "穆里根", role: "纽约裁缝 · 革命同伴", group: "革命", x: 410, y: 425,
            bio: "纽约裁缝，与汉密尔顿在独立战争前后往来密切。音乐剧把他写成革命朋友圈的一员，用《The Story of Tonight》表现几位年轻人举杯相认的情谊。",
            tracks: [3, 4],
            sourceIds: ["h_mulligan"] },
          { id: "philip", name: "菲利普·汉密尔顿", nameEn: "Philip Hamilton", short: "菲利普", role: "长子 · 1801年决斗身亡", group: "家人", x: 220, y: 425,
            bio: "汉密尔顿与伊莱莎的长子。1801年，他因维护父亲名誉与乔治·伊克决斗而重伤身亡，年仅十九岁。音乐剧用《Blow Us All Away》《Stay Alive (Reprise)》《It's Quiet Uptown》把这一打击写成全剧情感转折。",
            tracks: [22, 39, 40, 41],
            sourceIds: ["h_philip", "h_duel"] },
          { id: "maria", name: "玛丽亚·雷诺兹", nameEn: "Maria Reynolds", short: "玛丽亚", role: "婚外情事件当事人", group: "其他", x: 300, y: 105,
            bio: "1791年夏在费城与汉密尔顿发生婚外情，其丈夫詹姆斯·雷诺兹随后以曝光相威胁索取钱财。1797年汉密尔顿公开小册子承认私情，音乐剧以《Say No to This》与《The Reynolds Pamphlet》呈现这一丑闻。",
            tracks: [27, 35, 37],
            sourceIds: ["h_maria_founders", "h_maria_pbs"] }
        ],
        relations: [
          { from: "alexander", to: "burr", kind: "complex", label: "亦敌亦友", shortLabel: "亦敌亦友", note: "两人同在纽约求学、参军、执业，却走上相反的权力道路；《Aaron Burr, Sir》与《The World Was Wide Enough》首尾呼应。", tracks: [2, 42, 43, 45], sourceIds: ["h_burr", "h_duel"] },
          { from: "alexander", to: "eliza", kind: "love", label: "夫妻", shortLabel: "夫妻", note: "1780年相识并结婚。音乐剧用《Helpless》写相遇、《That Would Be Enough》写家庭，再用《Burn》《It's Quiet Uptown》写裂痕与宽恕。", tracks: [10, 17, 38, 41], sourceIds: ["h_eliza", "h_morristown"] },
          { from: "alexander", to: "angelica", kind: "complex", label: "姻亲与知己", shortLabel: "知己/姻亲", note: "安吉莉卡是伊莱莎的姐姐，也是汉密尔顿长期通信的知己。《Satisfied》把她对汉密尔顿的欣赏写成舞台上的内心独白，但史实中没有依据表明她曾为妹妹让出婚约。", tracks: [11, 26], sourceIds: ["h_angelica_oup", "h_angelica_nysm"] },
          { from: "eliza", to: "angelica", kind: "kin", label: "姐妹", shortLabel: "姐妹", note: "斯凯勒家的姐妹，安吉莉卡与伊莱莎一生保持亲密通信；《The Schuyler Sisters》把她们与佩吉一同带上街头。", tracks: [5, 11], sourceIds: ["h_eliza", "h_angelica_nysm"] },
          { from: "alexander", to: "washington", kind: "mentor", label: "上下级与政治伙伴", shortLabel: "上下级", note: "汉密尔顿任华盛顿副官多年，后来成为其内阁财政部长。两人因战争指挥方式发生过冲突，但政治上彼此倚重。", tracks: [8, 16, 19, 32], sourceIds: ["h_wash"] },
          { from: "alexander", to: "jefferson", kind: "rival", label: "政敌", shortLabel: "政敌", note: "围绕国债、银行、外交与中央政府权力，两人在华盛顿内阁中针锋相对；《Cabinet Battle #1》《#2》把他们的辩论写成说唱对决。", tracks: [25, 30, 31], sourceIds: ["h_jefferson", "h_house_bank"] },
          { from: "jefferson", to: "madison", kind: "ally", label: "政治盟友", shortLabel: "盟友", note: "杰斐逊与麦迪逊共同反对汉密尔顿的财政政策，并在1790年代逐步组织起民主共和党。", tracks: [24, 28, 31], sourceIds: ["h_jefferson", "h_madison"] },
          { from: "alexander", to: "madison", kind: "complex", label: "合著者与政敌", shortLabel: "合作/对立", note: "两人曾与杰伊合写《联邦党人文集》，又在1790年围绕国债与首都选址达成政治妥协，随后成为政敌。", tracks: [23, 28, 31], sourceIds: ["h_fed", "h_compromise"] },
          { from: "alexander", to: "lafayette", kind: "ally", label: "战友", shortLabel: "战友", note: "拉法叶在革命战争中与汉密尔顿、劳伦斯结下友谊；《Guns and Ships》把他塑造成扭转战局的法国盟友。", tracks: [18, 20], sourceIds: ["h_lafayette"] },
          { from: "alexander", to: "laurens", kind: "ally", label: "挚友与战友", shortLabel: "挚友", note: "劳伦斯是汉密尔顿最亲近的朋友之一，两人都反对奴隶制；《The Story of Tonight》与《My Shot》写出他们的共同理想。", tracks: [3, 4, 14], sourceIds: ["h_laurens"] },
          { from: "laurens", to: "lafayette", kind: "ally", label: "战友", shortLabel: "战友", note: "劳伦斯与拉法叶在革命战争中并肩作战，也都是汉密尔顿年轻朋友圈的一员。", tracks: [4, 18], sourceIds: ["h_laurens", "h_lafayette"] },
          { from: "alexander", to: "mulligan", kind: "ally", label: "革命同伴", shortLabel: "同伴", note: "穆里根是汉密尔顿在纽约的革命同伴；音乐剧把两人与劳伦斯、拉法叶放在同一首举杯歌里。", tracks: [3, 4], sourceIds: ["h_mulligan"] },
          { from: "alexander", to: "king", kind: "rival", label: "殖民地与宗主国", shortLabel: "对立", note: "北美殖民地与英国王权的冲突构成全剧历史背景；乔治三世的三首歌从英王视角戏仿这段“分手”。", tracks: [7, 21, 33], sourceIds: ["h_king_royal", "h_king_loc"] },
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
          { id: "phantom", name: "魅影（埃里克）", nameEn: "The Phantom / Erik", short: "魅影", role: "核心人物 · 歌剧院幽灵与作曲家", group: "核心", x: 400, y: 220,
            bio: "戴面具的神秘人，住在歌剧院地下，声音与作曲才华令克里斯汀着迷。小说给出他的名字“埃里克”和更完整的过去；音乐剧保留面具、地下湖与音乐天才，却让他的身世更神秘。",
            tracks: [1, 6, 7, 16, 20, 21],
            sourceIds: ["p_gutenberg", "p_alw", "p_opera_australia"] },
          { id: "christine", name: "克里斯汀·达埃", nameEn: "Christine Daaé", short: "克里斯汀", role: "核心人物 · 年轻女高音", group: "核心", x: 240, y: 270,
            bio: "瑞典小提琴手之女，父亲去世后由瓦莱里乌斯夫妇带到法国。她相信父亲许诺的“音乐天使”，在魅影的教导下成为歌剧院新星，也在拉乌尔的爱情与魅影的控制之间挣扎。",
            tracks: [3, 4, 5, 6, 7, 13, 18, 20, 21],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "raoul", name: "拉乌尔·德·夏尼子爵", nameEn: "Vicomte Raoul de Chagny", short: "拉乌尔", role: "核心人物 · 童年玩伴与恋人", group: "核心", x: 165, y: 145,
            bio: "克里斯汀童年时的玩伴，长大后成为法国贵族军官。他认出舞台上的克里斯汀并追求她，在屋顶向她许诺保护，也在终局中与魅影正面对峙。",
            tracks: [3, 4, 5, 12, 13, 14, 21],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "carlotta", name: "卡洛塔·朱迪切利", nameEn: "Carlotta Giudicelli", short: "卡洛塔", role: "歌剧院首席女高音", group: "歌剧院", x: 95, y: 315,
            bio: "歌剧院的首席女高音，脾气与嗓音同样突出。魅影要求由克里斯汀接替她出演《Il Muto》主角，卡洛塔愤而罢演，却在随后演出中遭遇魅影的报复。",
            tracks: [3, 10, 11],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "piangi", name: "乌巴尔多·皮昂吉", nameEn: "Ubaldo Piangi", short: "皮昂吉", role: "歌剧院首席男高音", group: "歌剧院", x: 160, y: 425,
            bio: "歌剧院的首席男高音，卡洛塔的舞台搭档。在《唐璜的胜利》首演中，他被魅影杀害并取代，成为终局追杀与悲剧的导火索之一。",
            tracks: [10, 11, 20, 21],
            sourceIds: ["p_opera_australia", "p_alw"] },
          { id: "giry", name: "吉里夫人", nameEn: "Madame Giry", short: "吉里夫人", role: "芭蕾教师 · 知情者与引路人", group: "歌剧院", x: 555, y: 320,
            bio: "歌剧院芭蕾教师，知晓魅影的过去并在他与剧院之间传递指示。小说中她原是五号包厢的引座员，音乐剧则把她改为芭蕾教师，并在终局带拉乌尔深入地下。",
            tracks: [4, 9, 10, 17, 21],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "meg", name: "梅格·吉里", nameEn: "Meg Giry", short: "梅格", role: "芭蕾舞者 · 克里斯汀的同伴", group: "歌剧院", x: 660, y: 420,
            bio: "吉里夫人之女，歌剧院芭蕾舞团成员，也是克里斯汀的舞伴与朋友。小说与音乐剧都保留了她与克里斯汀的同伴关系。",
            tracks: [4, 5, 9],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "firmin", name: "菲尔曼先生", nameEn: "Monsieur Firmin", short: "菲尔曼", role: "歌剧院新任经理之一", group: "歌剧院", x: 565, y: 110,
            bio: "接掌歌剧院的经理之一，与安德烈共同收到署名 O.G. 的神秘来信和魅影的种种要求，在《Notes / Prima Donna》中焦头烂额。",
            tracks: [10, 17],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "andre", name: "安德烈先生", nameEn: "Monsieur André", short: "安德烈", role: "歌剧院新任经理之一", group: "歌剧院", x: 710, y: 220,
            bio: "歌剧院的另一位新任经理，与菲尔曼共同应对魅影的索函、票房与演出安排；两人常以喜剧二重唱的方式出现。",
            tracks: [10, 17],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "buquet", name: "约瑟夫·布凯", nameEn: "Joseph Buquet", short: "布凯", role: "舞台工人 · 传闻的讲述者", group: "歌剧院", x: 350, y: 400,
            bio: "歌剧院舞台工人，向年轻舞者讲述歌剧院幽灵的传闻；随后被发现吊死在后台。他的死让“幽灵”从传闻变成剧院里的恐惧。",
            tracks: [9],
            sourceIds: ["p_gutenberg", "p_opera_australia"] },
          { id: "daroga", name: "达洛加（波斯人）", nameEn: "The Persian / Daroga", short: "达洛加", role: "仅小说 · 追查者与叙述者", group: "原著小说", x: 290, y: 70,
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
    selected: { hamilton: "alexander", poto: "phantom" },
    lastFocus: null
  };
  var dialogEl = null;
  var booted = false;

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
      { id: "graph", label: "人物关系" },
      { id: "plot", label: "剧情时间线" },
      { id: "history", label: "历史时间线" },
      { id: "compare", label: show.id === "poto" ? "小说 vs 音乐剧" : "史实 vs 舞台" }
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

  function shellHtml() {
    return '<div class="atlas-shell">' +
      '<header class="atlas-head">' +
        '<div class="atlas-head-title"><p class="atlas-kicker">剧目地图 · Atlas</p><h2 class="serif" id="atlasTitle"></h2><p class="atlas-sub" id="atlasSub"></p></div>' +
        '<button type="button" class="atlas-close" data-atlas-action="close" aria-label="关闭剧目地图">关闭</button>' +
      "</header>" +
      '<div class="atlas-showbar" id="atlasShowbar" role="group" aria-label="切换剧目"></div>' +
      '<div class="atlas-spoiler" id="atlasSpoiler" role="status" aria-live="polite"></div>' +
      '<div class="atlas-tabs" id="atlasTabs" role="tablist" aria-label="剧目地图栏目"></div>' +
      '<div class="atlas-body" id="atlasBody"></div>' +
    "</div>";
  }

  function ensureDialog() {
    if (dialogEl) return dialogEl;
    if (typeof document === "undefined" || !document.createElement || !document.body) return null;
    var existing = document.getElementById && document.getElementById("atlasDialog");
    if (existing) { dialogEl = existing; return dialogEl; }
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
        '<span class="atlas-show-zh">' + esc(s.zh) + "</span><span class=\"atlas-show-en\">" + esc(s.title) + "</span></button>";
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
        '" aria-selected="' + active + '" tabindex="' + (active ? "0" : "-1") + '">' + esc(t.label) + "</button>";
    }).join("");
  }

  function graphLegendHtml(show) {
    var kinds = {};
    show.graph.relations.forEach(function (r) { kinds[r.kind] = true; });
    return '<div class="atlas-legend" aria-label="关系类型图例">' +
      Object.keys(KIND_LABELS).filter(function (k) { return kinds[k]; }).map(function (k) {
        return '<span class="atlas-legend-item"><span class="atlas-swatch kind-' + k + '" aria-hidden="true"></span>' + esc(KIND_LABELS[k]) + "</span>";
      }).join("") + "</div>";
  }

  function charIndexHtml(show) {
    var sel = selectedId(show);
    return '<div class="atlas-char-index" role="group" aria-label="人物索引">' +
      '<span class="atlas-index-label">人物索引</span>' +
      show.graph.nodes.map(function (n) {
        return '<button type="button" class="atlas-char-btn' + (n.id === sel ? " is-active" : "") +
          '" data-atlas-action="char" data-atlas-index="' + n.id + '" data-char="' + n.id +
          '" aria-pressed="' + (n.id === sel) + '">' + esc(n.short || n.name) + "</button>";
      }).join("") + "</div>";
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
        '">' + esc(other.name) + '</button><span class="atlas-rel-kind kind-text-' + r.kind + '">' + esc(r.label) + "</span></div>" +
        "<p>" + esc(r.note) + "</p>" +
        trackRow(show.id, r.tracks) +
        sourceInline(show, r.sourceIds) +
      "</li>";
    }).join("");
    return '<div class="atlas-detail-head">' +
        '<p class="atlas-detail-role">' + esc(node.role) + "</p>" +
        '<h3 class="serif">' + esc(node.name) + '</h3>' +
        (node.nameEn ? '<p class="atlas-detail-en">' + esc(node.nameEn) + "</p>" : "") +
        '<p class="atlas-detail-bio">' + esc(node.bio) + "</p>" +
      "</div>" +
      '<div class="atlas-detail-block"><h4>人物关系</h4><ul class="atlas-rel-list">' + relHtml + "</ul></div>" +
      '<div class="atlas-detail-block"><h4>人物关联曲目</h4>' + trackRow(show.id, node.tracks) + "</div>" +
      '<div class="atlas-detail-block">' + sourceInline(show, node.sourceIds) + "</div>";
  }

  function graphPanelHtml(show) {
    var sel = selectedId(show);
    var neighbors = neighborsOf(show, sel);
    var map = nodeMap(show);
    var edges = show.graph.relations.map(function (r) {
      var a = map[r.from], b = map[r.to];
      if (!a || !b) return "";
      var active = r.from === sel || r.to === sel;
      var mx = (a.x + b.x) / 2;
      var my = (a.y + b.y) / 2;
      return '<g class="atlas-edge-group' + (active ? " is-active" : " is-dim") + '">' +
        '<line class="atlas-edge kind-' + r.kind + (active ? " is-active" : " is-dim") + '" data-atlas-edge="' + r.from + "|" + r.to +
        '" x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"></line>' +
        '<text class="atlas-edge-label' + (active ? " is-active" : "") + '" x="' + mx + '" y="' + my + '" dy="-4">' + esc(r.shortLabel || r.label) + "</text></g>";
    }).join("");
    var nodes = show.graph.nodes.map(function (n) {
      var isSel = n.id === sel;
      var isNb = !!neighbors[n.id];
      var cls = "atlas-node" + (isSel ? " is-selected" : "") + (isNb ? " is-neighbor" : "") + (!isSel && !isNb ? " is-dim" : "");
      return '<g class="' + cls + '" data-atlas-action="char" data-atlas-node="' + n.id + '" data-char="' + n.id +
        '" tabindex="0" role="button" aria-label="' + esc(n.name + "：" + n.role) + '" aria-pressed="' + isSel + '">' +
        '<circle class="atlas-node-dot" cx="' + n.x + '" cy="' + n.y + '" r="30"></circle>' +
        '<text class="atlas-node-label" x="' + n.x + '" y="' + n.y + '" dy="0.35em">' + esc(n.short || n.name) + "</text></g>";
    }).join("");
    return '<div class="atlas-graph-layout">' +
      '<div class="atlas-graph-main">' +
        '<p class="atlas-hint">点选人物节点，或用下方人物索引与键盘选择，查看人物关系、相关曲目与出处。</p>' +
        '<div class="atlas-graph-scroll" tabindex="0" role="region" aria-label="人物关系图，可横向滚动查看">' +
          '<svg class="atlas-graph" viewBox="0 0 800 480" role="img" aria-labelledby="atlasGraphTitle atlasGraphDesc">' +
            '<title id="atlasGraphTitle">' + esc(show.zh) + "人物关系图</title>" +
            '<desc id="atlasGraphDesc">' + esc("展示《" + show.zh + "》主要人物及其关系。选中人物后在右侧或下方查看详细说明。") + "</desc>" +
            edges + nodes +
          "</svg>" +
        "</div>" +
        graphLegendHtml(show) +
        charIndexHtml(show) +
      "</div>" +
      '<aside class="atlas-detail" id="atlasDetail" aria-live="polite" aria-atomic="true">' + detailHtml(show) + "</aside>" +
    "</div>";
  }

  function timelineHtml(show, kind) {
    var data = show[kind];
    var items = data.items.map(function (it, i) {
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

  function renderBody(show) {
    var body = part("#atlasBody");
    if (!body) return;
    if (!state.revealed) {
      body.innerHTML = '<div class="atlas-gate-card">' +
        '<h3 class="serif">先确认：本页包含剧透</h3>' +
        '<p>展开后可查看《' + esc(show.zh) + '》的四类互动资料：</p>' +
        '<ul class="atlas-gate-list">' +
          "<li><strong>人物关系</strong>：可点选的人物关系图、关系说明、相关曲目与出处。</li>" +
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
  }

  function renderAll() {
    var d = ensureDialog();
    if (!d) return;
    var show = ATLAS[state.show] || ATLAS.hamilton;
    if (TABS.indexOf(state.tab) < 0) state.tab = "graph";
    if (d.setAttribute) d.setAttribute("data-atlas-show", show.id);
    var title = part("#atlasTitle");
    if (title) title.textContent = show.zh + " · 剧目地图";
    var sub = part("#atlasSub");
    if (sub) sub.textContent = show.title + " · " + show.subtitle;
    renderShowbar(show);
    renderSpoiler(show);
    renderTabs(show);
    renderBody(show);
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
    });
    var labels = dialogEl.querySelectorAll ? dialogEl.querySelectorAll(".atlas-edge-label") : [];
    Array.prototype.forEach.call(labels, function (el, i) {
      var r = show.graph.relations[i];
      var active = r && (r.from === sel || r.to === sel);
      if (el.classList) el.classList.toggle("is-active", !!active);
    });
    var idxBtns = dialogEl.querySelectorAll ? dialogEl.querySelectorAll("[data-atlas-index]") : [];
    Array.prototype.forEach.call(idxBtns, function (el) {
      var id = el.getAttribute && el.getAttribute("data-atlas-index");
      if (el.classList) el.classList.toggle("is-active", id === sel);
      if (el.setAttribute) el.setAttribute("aria-pressed", String(id === sel));
    });
    var detail = part("#atlasDetail");
    if (detail) detail.innerHTML = detailHtml(show);
  }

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
    var id = showId && ATLAS[showId] ? showId : currentShow();
    state.show = id;
    state.revealed = false;
    state.tab = "graph";
    state.open = true;
    state.lastFocus = document.activeElement || null;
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
    renderAll();
    focusPart('[data-atlas-action="reveal"]');
    return api;
  }

  function close() {
    var d = dialogEl;
    state.open = false;
    if (d) {
      try {
        if (d.open && typeof d.close === "function") d.close();
      } catch (e) {}
      if (d.removeAttribute) d.removeAttribute("open");
      d.hidden = true;
    }
    if (state.lastFocus && state.lastFocus.focus) {
      try { state.lastFocus.focus(); } catch (e) {}
    }
    state.lastFocus = null;
  }

  function selectShow(id) {
    if (!ATLAS[id]) return;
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
    state.revealed = false;
    renderAll();
    focusPart('[data-atlas-action="reveal"]');
  }

  function selectTab(tab, shouldFocus) {
    if (TABS.indexOf(tab) < 0) return;
    state.tab = tab;
    renderAll();
    if (shouldFocus) focusPart("#atlasTab-" + tab);
  }

  function selectCharacter(id) {
    var show = ATLAS[state.show];
    if (!show || !nodeMap(show)[id]) return;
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
    var openBtn = t.closest("#atlasOpen");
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
  }

  function onDocumentKeydown(e) {
    if (!state.open) return;
    if (e.key === "Escape") {
      if (e.preventDefault) e.preventDefault();
      close();
      return;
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
        selected: { hamilton: state.selected.hamilton, poto: state.selected.poto }
      };
    },
    isOpen: function () { return !!state.open; }
  };

  window.MUSICAL_ATLAS = api;
  boot();
})();
