/* ==========================================================================
   三国立志传 · 风云录 — 核心历史与世界数据 (js/data.js)
   ========================================================================== */

window.SGData = (() => {
  const SEASONS = ['春', '夏', '秋', '冬'];

  const SKILLS = [
    { id: 'martial',   name: '武艺', cat: '武', desc: '提升单挑伤害、防御与剿匪效率' },
    { id: 'cavalry',   name: '骑术', cat: '武', desc: '缩短大地图行军天数，强化骑兵突击' },
    { id: 'archery',   name: '弓术', cat: '武', desc: '强化弓兵齐射与远战压制威力' },
    { id: 'tactics',   name: '兵法', cat: '谋', desc: '提升合战计策、部队士气与军团战力' },
    { id: 'farming',   name: '开垦', cat: '政', desc: '提高农田开发、筹措军粮主命成效' },
    { id: 'commerce',  name: '算术', cat: '商', desc: '提升跑商买卖利润与商业振兴效率' },
    { id: 'rhetoric',  name: '辩才', cat: '谋', desc: '提升舌战攻防、外交游说与登用成功率' },
    { id: 'etiquette', name: '礼法', cat: '政', desc: '提升名将结交增幅、名望获取与晋见效果' },
    { id: 'espionage', name: '谍报', cat: '谋', desc: '提高流言离间、刺探军情与识破伏击能力' },
    { id: 'medicine',  name: '医术', cat: '艺', desc: '加快体力恢复、降低合战伤亡并可悬壶济世' }
  ];

  const SKILL_RANKS = ['未入', '初传', '中传', '奥传', '皆传'];

  const CAREERS = {
    officer: {
      id: 'officer',
      name: '仕官武将',
      ranks: [
        { lv: 0, title: '什长',     merit: 0,    salary: 45,   maxTroops: 300,   desc: '军中基层小校，听命奔走' },
        { lv: 1, title: '屯长',     merit: 120,  salary: 90,   maxTroops: 600,   desc: '统领一屯兵马，初露锋芒' },
        { lv: 2, title: '偏将',     merit: 280,  salary: 160,  maxTroops: 1200,  desc: '可随军征战，独当一面' },
        { lv: 3, title: '牙门将',   merit: 520,  salary: 260,  maxTroops: 2000,  desc: '帐前亲信大将，权责渐重' },
        { lv: 4, title: '校尉',     merit: 860,  salary: 380,  maxTroops: 3200,  desc: '统率精锐军团，参与中枢评定' },
        { lv: 5, title: '杂号将军', merit: 1350, salary: 560,  maxTroops: 5000,  desc: '威震一方之将，可举荐名士' },
        { lv: 6, title: '太守',     merit: 2000, salary: 850,  maxTroops: 8000,  desc: '主政一城，可发兵攻伐他城' },
        { lv: 7, title: '大都督',   merit: 3000, salary: 1300, maxTroops: 12000, desc: '总揽军政大权，一人之下' },
        { lv: 8, title: '雄霸诸侯', merit: 9999, salary: 2000, maxTroops: 20000, desc: '自立一方，剑指天下大统' }
      ]
    },
    merchant: {
      id: 'merchant',
      name: '九州商贾',
      ranks: [
        { lv: 0, title: '行脚小贩', req: 0,    desc: '肩挑背扛，初涉商道' },
        { lv: 1, title: '商队伙计', req: 150,  desc: '熟悉各地物产价差' },
        { lv: 2, title: '坐店掌柜', req: 400,  desc: '财源广进，结交官绅' },
        { lv: 3, title: '郡中豪商', req: 900,  desc: '商队遍行九州，声名显赫' },
        { lv: 4, title: '天下巨贾', req: 1800, desc: '富可敌国，左右群雄粮饷' }
      ]
    },
    ronin: {
      id: 'ronin',
      name: '江湖游侠',
      ranks: [
        { lv: 0, title: '在野浪人', req: 0,    desc: '仗剑天涯，自由无羁' },
        { lv: 1, title: '江湖豪侠', req: 150,  desc: '行侠仗义，略具声望' },
        { lv: 2, title: '绿林名宿', req: 420,  desc: '武艺高强，群豪敬仰' },
        { lv: 3, title: '一代宗师', req: 900,  desc: '融汇诸家秘技，名震九州' },
        { lv: 4, title: '无双武圣', req: 1700, desc: '天下武人莫敢争锋' }
      ]
    },
    scholar: {
      id: 'scholar',
      name: '隐士名流',
      ranks: [
        { lv: 0, title: '寒门书生', req: 0,    desc: '苦读诗书，静待明主' },
        { lv: 1, title: '郡县名士', req: 160,  desc: '才辩纵横，乡党推崇' },
        { lv: 2, title: '海内大儒', req: 450,  desc: '门生故吏遍及州郡' },
        { lv: 3, title: '卧龙国士', req: 1000, desc: '未出茅庐而知三分天下，出仕即授重任' }
      ]
    }
  };

  const FACTIONS = {
    wei:      { id: 'wei',      name: '曹操军', short: '曹', leaderId: 'caocao',     color: '#294d70', tint: '#dbe7f3', motto: '宁教我负天下人，休教天下人负我' },
    shu:      { id: 'shu',      name: '刘备军', short: '刘', leaderId: 'liubei',     color: '#a32c24', tint: '#f7dfdd', motto: '上报国家，下安黎庶' },
    wu:       { id: 'wu',       name: '孙策军', short: '孙', leaderId: 'sunce',      color: '#b06919', tint: '#f7ead6', motto: '江东子弟，何惧天下群雄' },
    yuan:     { id: 'yuan',     name: '袁绍军', short: '袁', leaderId: 'yuanshao',   color: '#34634b', tint: '#d9ede2', motto: '四世三公，门生故吏满天下' },
    dong:     { id: 'dong',     name: '西凉军', short: '董', leaderId: 'dongzhuo',   color: '#593b30', tint: '#ebe0db', motto: '挟天子以震慑关东' },
    lu:       { id: 'lu',       name: '吕布军', short: '吕', leaderId: 'lubu',       color: '#7e2639', tint: '#f2dce1', motto: '人中吕布，马中赤兔' },
    liubiao:  { id: 'liubiao',  name: '刘表军', short: '表', leaderId: 'liubiao',    color: '#366570', tint: '#d9ebef', motto: '坐镇荆襄，静观中原变局' },
    liuzhang: { id: 'liuzhang', name: '刘璋军', short: '璋', leaderId: 'liuzhang',   color: '#6b652e', tint: '#eeecd7', motto: '天府沃野，保境安民' },
    gongsun:  { id: 'gongsun',  name: '公孙军', short: '公', leaderId: 'gongsunzan', color: '#4d5d6e', tint: '#e1e7ed', motto: '白马义从，威震幽燕' },
    player:   { id: 'player',   name: '义军',   short: '义', leaderId: 'player',     color: '#b5231b', tint: '#fce2df', motto: '布衣起势，再造山河' }
  };

  // 12座名城，x/y 采用 SVG 0..1000 x 0..760 地图坐标系
  const CITIES = [
    {
      id: 'beiping', name: '北平', region: '幽州', x: 745, y: 128, faction: 'gongsun', governor: 'gongsunzan',
      scale: 3, agri: 60, comm: 62, def: 78, troops: 7200, food: 9500,
      specialty: ['fur', 'horse'], hotBuy: ['silk', 'tea'],
      desc: '幽燕边塞雄镇，胡马云集，民风彪悍。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'yecheng', name: '邺城', region: '冀州', x: 625, y: 245, faction: 'yuan', governor: 'yuanshao',
      scale: 5, agri: 85, comm: 80, def: 82, troops: 12500, food: 16000,
      specialty: ['armor', 'brocade'], hotBuy: ['wine', 'herb'],
      desc: '河北第一重镇，袁氏基业所在，粮丰甲坚。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'changan', name: '长安', region: '关中', x: 340, y: 345, faction: 'dong', governor: 'jiaxu',
      scale: 5, agri: 74, comm: 78, def: 88, troops: 11000, food: 13000,
      specialty: ['jade', 'horse'], hotBuy: ['silk', 'salt'],
      desc: '西汉故都，四塞之地，丝路商旅驼铃不绝。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'luoyang', name: '洛阳', region: '司隶', x: 515, y: 340, faction: 'dong', governor: 'dongzhuo',
      scale: 5, agri: 70, comm: 86, def: 85, troops: 13000, food: 14500,
      specialty: ['wine', 'jade'], hotBuy: ['fur', 'shu_silk'],
      desc: '千年帝都，虽历战火，依然文人商贾荟萃。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'xuchang', name: '许昌', region: '豫州', x: 595, y: 405, faction: 'wei', governor: 'caocao',
      scale: 4, agri: 82, comm: 78, def: 80, troops: 11800, food: 15000,
      specialty: ['books', 'porcelain'], hotBuy: ['horse', 'sword'],
      desc: '中原要冲，屯田兴盛，曹操广纳天下英才之处。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'xiapi', name: '下邳', region: '徐州', x: 755, y: 392, faction: 'shu', governor: 'liubei',
      scale: 4, agri: 78, comm: 82, def: 72, troops: 7500, food: 10500,
      specialty: ['salt', 'porcelain'], hotBuy: ['fur', 'jade'],
      desc: '徐州富庶大城，漕运发达，商帮林立。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'shouchun', name: '寿春', region: '扬州', x: 702, y: 486, faction: 'lu', governor: 'lubu',
      scale: 4, agri: 75, comm: 76, def: 74, troops: 8600, food: 10000,
      specialty: ['tea', 'salt'], hotBuy: ['armor', 'horse'],
      desc: '淮南水陆枢纽，南北兵家必争之咽喉。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'jianye', name: '建业', region: '江东', x: 830, y: 545, faction: 'wu', governor: 'sunce',
      scale: 5, agri: 80, comm: 90, def: 80, troops: 11200, food: 14800,
      specialty: ['sword', 'silk'], hotBuy: ['fur', 'books'],
      desc: '虎踞龙盘之江东霸府，舟楫蔽江，商贸极盛。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'xiangyang', name: '襄阳', region: '荆州', x: 505, y: 492, faction: 'liubiao', governor: 'liubiao',
      scale: 4, agri: 84, comm: 80, def: 84, troops: 9600, food: 13500,
      specialty: ['herb', 'books'], hotBuy: ['sword', 'armor'],
      desc: '荆襄学术名城，汉水环绕，名士隐逸多居于此。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'jiangling', name: '江陵', region: '南郡', x: 528, y: 598, faction: 'liubiao', governor: 'huangzhong',
      scale: 4, agri: 82, comm: 76, def: 76, troops: 8400, food: 12000,
      specialty: ['lacquer', 'herb'], hotBuy: ['salt', 'wine'],
      desc: '长江中游重镇，水军泊岸，西通巴蜀东下吴会。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'hanzhong', name: '汉中', region: '汉中', x: 295, y: 465, faction: 'liuzhang', governor: 'machao',
      scale: 3, agri: 70, comm: 60, def: 86, troops: 7400, food: 10200,
      specialty: ['herb', 'armor'], hotBuy: ['silk', 'porcelain'],
      desc: '秦巴群山间的咽喉盆地，北控关中南护蜀道。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    },
    {
      id: 'chengdu', name: '成都', region: '益州', x: 205, y: 600, faction: 'liuzhang', governor: 'liuzhang',
      scale: 5, agri: 92, comm: 85, def: 82, troops: 10500, food: 17500,
      specialty: ['shu_silk', 'tea'], hotBuy: ['jade', 'sword'],
      desc: '天府之国，沃野千里，锦官城中织机昼夜不歇。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence', 'barracks']
    }
  ];

  // 城市连通道路 [cityA, cityB, baseDays]
  const ROADS = [
    ['beiping', 'yecheng', 4],
    ['yecheng', 'luoyang', 4],
    ['yecheng', 'xuchang', 4],
    ['yecheng', 'xiapi', 5],
    ['changan', 'luoyang', 4],
    ['changan', 'hanzhong', 5],
    ['luoyang', 'xuchang', 3],
    ['luoyang', 'xiangyang', 4],
    ['xuchang', 'xiapi', 4],
    ['xuchang', 'shouchun', 3],
    ['xuchang', 'xiangyang', 3],
    ['xiapi', 'shouchun', 3],
    ['xiapi', 'jianye', 4],
    ['shouchun', 'jianye', 3],
    ['shouchun', 'xiangyang', 4],
    ['shouchun', 'jiangling', 5],
    ['jianye', 'jiangling', 5],
    ['xiangyang', 'jiangling', 3],
    ['xiangyang', 'hanzhong', 5],
    ['hanzhong', 'chengdu', 5],
    ['jiangling', 'chengdu', 6]
  ];

  const GOODS = [
    { id: 'fur',       name: '幽州貂皮', basePrice: 120, unit: '捆', desc: '塞北御寒珍皮，江南与帝都极受追捧' },
    { id: 'horse',     name: '塞外良马', basePrice: 185, unit: '匹', desc: '关西燕北骏马，中原与淮南军镇急需' },
    { id: 'armor',     name: '精铁札甲', basePrice: 165, unit: '副', desc: '河北汉中锻造军械，乱世抢手货' },
    { id: 'brocade',   name: '冀州绫罗', basePrice: 110, unit: '匹', desc: '北方名贵绸缎，质地细密' },
    { id: 'jade',      name: '西域美玉', basePrice: 210, unit: '块', desc: '关中洛阳流传之和田珍玉，巴蜀徐州高价求购' },
    { id: 'wine',      name: '洛阳杜康', basePrice: 95,  unit: '坛', desc: '醇厚佳酿，河北与荆楚酒肆常年紧缺' },
    { id: 'books',     name: '颍川典籍', basePrice: 105, unit: '箱', desc: '经史子集善本，江东士族争相收藏' },
    { id: 'porcelain', name: '官窑青瓷', basePrice: 130, unit: '套', desc: '釉色温润如玉，关西巴蜀颇爱之' },
    { id: 'salt',      name: '淮北精盐', basePrice: 75,  unit: '袋', desc: '民生必需，运入内陆利润丰厚' },
    { id: 'tea',       name: '巴蜀茗茶', basePrice: 90,  unit: '篓', desc: '清香隽永，北上幽燕大受欢迎' },
    { id: 'sword',     name: '吴越利剑', basePrice: 175, unit: '柄', desc: '江东名匠百炼之刃，中原巴蜀重金难求' },
    { id: 'silk',      name: '江南生丝', basePrice: 125, unit: '匹', desc: '光泽柔滑，北销幽州西销关中' },
    { id: 'herb',      name: '云梦药材', basePrice: 88,  unit: '包', desc: '荆楚秦岭道地药材，军镇常备' },
    { id: 'lacquer',   name: '南郡漆器', basePrice: 115, unit: '件', desc: '黑红朱漆精雕器皿，权贵最爱' },
    { id: 'shu_silk',  name: '蜀锦云霞', basePrice: 195, unit: '匹', desc: '天下第一织锦，运抵洛阳千金难买' }
  ];

  // 名品珍宝（装备或赠礼）
  const TREASURES = [
    { id: 'tr_bronze_sword', name: '百炼环首刀',   type: 'weapon', grade: 2, price: 320,  stat: { war: 4 }, desc: '军中精钢环首刀，锋利耐久。' },
    { id: 'tr_qinggang',     name: '青釭宝剑',     type: 'weapon', grade: 4, price: 1150, stat: { war: 9 }, desc: '削铁如泥之绝世神锋。' },
    { id: 'tr_dragon_spear', name: '龙胆亮银枪',   type: 'weapon', grade: 5, price: 1850, stat: { war: 13, lead: 3 }, desc: '枪出如龙，银芒慑敌。' },
    { id: 'tr_halberd',      name: '画杆方天戟',   type: 'weapon', grade: 5, price: 2100, stat: { war: 15 }, desc: '天下无双猛将方能驾驭之重戟。' },
    { id: 'tr_horse_steppe', name: '乌孙骏马',     type: 'mount',  grade: 2, price: 360,  stat: { lead: 3, war: 2 }, desc: '耐力惊人的良驹，行军提速。' },
    { id: 'tr_dilu',         name: '的卢名马',     type: 'mount',  grade: 4, price: 1200, stat: { lead: 5, war: 5, charm: 3 }, desc: '一跃檀溪，疾如闪电。' },
    { id: 'tr_chitu',        name: '汗血赤兔',     type: 'mount',  grade: 5, price: 2200, stat: { lead: 7, war: 9 }, desc: '日行千里，渡水登山如履平地。' },
    { id: 'tr_art_war',      name: '孙子兵法竹简', type: 'book',   grade: 4, price: 1100, stat: { lead: 6, int: 6 }, desc: '兵家至宝，读之豁然开朗。' },
    { id: 'tr_six_secret',   name: '六韬三略',     type: 'book',   grade: 3, price: 680,  stat: { int: 5, pol: 3 }, desc: '太公兵书，兼论治国与用兵。' },
    { id: 'tr_shiji',        name: '太史公书抄本', type: 'book',   grade: 3, price: 620,  stat: { int: 4, pol: 5, charm: 2 }, desc: '究天人之际，通古今之变。' },
    { id: 'tr_han_seal',     name: '汉代玉蝉佩',   type: 'art',    grade: 3, price: 540,  stat: { charm: 6, pol: 3 }, desc: '温润古玉，名士极爱佩之。' },
    { id: 'tr_guqin',        name: '焦尾古琴',     type: 'art',    grade: 4, price: 1280, stat: { charm: 9, int: 4 }, desc: '蔡邕所制名琴，余音绕梁。' },
    { id: 'tr_tea_set',      name: '越窑秘色茶盏', type: 'art',    grade: 2, price: 280,  stat: { charm: 3, pol: 2 }, desc: '江南佳器，雅集论道必备。' },
    { id: 'tr_fine_wine',    name: '十载陈酿杜康', type: 'wine',   grade: 2, price: 220,  stat: { charm: 2 }, desc: '豪杰把酒言欢之极品佳酿，赠礼奇效。' },
    { id: 'tr_qingnang',     name: '青囊医方残卷', type: 'book',   grade: 4, price: 1050, stat: { int: 5, pol: 4 }, desc: '详载伤寒金疮之秘方。' },
    { id: 'tr_abacus',       name: '紫檀算筹匣',   type: 'art',    grade: 2, price: 300,  stat: { pol: 4 }, desc: '商贾账房之利器，算无遗策。' }
  ];

  // 秘技奥义（单挑 / 舌战 / 合战）
  const TECHNIQUES = {
    // 单挑奥义
    snake_spear:   { id: 'snake_spear',   mode: 'duel',   name: '七探盘蛇', cost: 40, power: 1.75, effect: 'pierce', desc: '枪势连环，无视架招造成重创' },
    azure_slash:   { id: 'azure_slash',   mode: 'duel',   name: '青龙偃月', cost: 45, power: 1.95, effect: 'heavy',  desc: '刀气如虹，摧枯拉朽的一击' },
    roar_bridge:   { id: 'roar_bridge',   mode: 'duel',   name: '当阳怒吼', cost: 35, power: 1.45, effect: 'stun',   desc: '声震山岳，削减敌方斗志并造成伤害' },
    musou_dance:   { id: 'musou_dance',   mode: 'duel',   name: '无双乱舞', cost: 50, power: 2.15, effect: 'heavy',  desc: '鬼神莫当之连斩，天下无双' },
    tyrant_strike: { id: 'tyrant_strike', mode: 'duel',   name: '小霸王击', cost: 38, power: 1.68, effect: 'drain',  desc: '霸气贯注，重创对手并提振自身气血' },
    iron_guard:    { id: 'iron_guard',    mode: 'duel',   name: '恶来护体', cost: 30, power: 1.25, effect: 'heal',   desc: '稳守反击，回复气血并反震对手' },
    // 舌战奥义
    ten_victories: { id: 'ten_victories', mode: 'debate', name: '十胜十败', cost: 35, power: 1.85, desc: '条分缕析，一举击溃对方论点' },
    grand_rhetoric:{ id: 'grand_rhetoric',mode: 'debate', name: '舌战群儒', cost: 40, power: 2.0,  desc: '引经据典，令对手哑口无言' },
    calm_lute:     { id: 'calm_lute',     mode: 'debate', name: '抚琴定心', cost: 30, power: 1.3,  desc: '稳固心神，大幅回复己方论势' },
    // 合战战法
    fire_attack:   { id: 'fire_attack',   mode: 'battle', name: '连环火计', cost: 35, power: 1.7,  desc: '借风纵火，大破敌军阵型与士气' },
    iron_charge:   { id: 'iron_charge',   mode: 'battle', name: '铁骑突击', cost: 30, power: 1.55, desc: '全军突进，重创正前方敌阵' },
    arrow_volley:  { id: 'arrow_volley',  mode: 'battle', name: '百步齐射', cost: 28, power: 1.45, desc: '箭雨覆盖远程敌军，不遭反击' },
    rally_drum:    { id: 'rally_drum',    mode: 'battle', name: '击鼓振军', cost: 25, power: 1.2,  desc: '提振全军士气并收拢散兵' }
  };

  // 性格偏好 -> 喜欢的赠礼类型
  const PERSONALITIES = {
    heroic:  { name: '豪迈', likes: ['wine', 'weapon', 'mount'] },
    wise:    { name: '沉稳', likes: ['book', 'art'] },
    elegant: { name: '风雅', likes: ['art', 'book', 'wine'] },
    ambitious:{ name: '枭雄', likes: ['weapon', 'book', 'mount'] },
    benevolent:{ name: '仁厚', likes: ['book', 'art', 'mount'] }
  };

  // 36位经典名将与名士
  const HEROES = [
    { id: 'caocao',     name: '曹操', zi: '孟德', faction: 'wei',      city: 'xuchang',  rank: 8, lead: 97, war: 76, int: 93, pol: 95, charm: 94, pers: 'ambitious', motif: 'crown',  skills: { tactics: 4, rhetoric: 4, etiquette: 3, martial: 2, cavalry: 3 }, tech: 'iron_charge',   quote: '设使天下无有孤，不知当几人称帝，几人称王！' },
    { id: 'liubei',     name: '刘备', zi: '玄德', faction: 'shu',      city: 'xiapi',    rank: 8, lead: 84, war: 78, int: 78, pol: 82, charm: 99, pers: 'benevolent',motif: 'crown',  skills: { etiquette: 4, rhetoric: 3, martial: 2, farming: 3 }, tech: 'rally_drum',    quote: '勿以恶小而为之，勿以善小而不为。' },
    { id: 'sunce',      name: '孙策', zi: '伯符', faction: 'wu',       city: 'jianye',   rank: 8, lead: 92, war: 93, int: 74, pol: 72, charm: 93, pers: 'heroic',    motif: 'crown',  skills: { martial: 4, cavalry: 4, tactics: 3, etiquette: 2 }, tech: 'tyrant_strike', quote: '吾得江东英杰，足以横行天下！' },
    { id: 'yuanshao',   name: '袁绍', zi: '本初', faction: 'yuan',     city: 'yecheng',  rank: 8, lead: 81, war: 69, int: 72, pol: 78, charm: 89, pers: 'ambitious', motif: 'crown',  skills: { etiquette: 4, tactics: 2, farming: 3 }, tech: 'rally_drum',    quote: '吾家四世三公，岂惧区区曹阿瞒！' },
    { id: 'dongzhuo',   name: '董卓', zi: '仲颖', faction: 'dong',     city: 'luoyang',  rank: 8, lead: 82, war: 87, int: 65, pol: 52, charm: 48, pers: 'ambitious', motif: 'crown',  skills: { cavalry: 4, martial: 3, espionage: 2 }, tech: 'iron_charge',   quote: '顺我者昌，逆我者亡！' },
    { id: 'lubu',       name: '吕布', zi: '奉先', faction: 'lu',       city: 'shouchun', rank: 8, lead: 88, war: 100,int: 42, pol: 36, charm: 66, pers: 'heroic',    motif: 'halberd',skills: { martial: 4, cavalry: 4, archery: 4 }, tech: 'musou_dance',   quote: '方天画戟在此，谁敢与我一战！' },
    { id: 'liubiao',    name: '刘表', zi: '景升', faction: 'liubiao',  city: 'xiangyang',rank: 8, lead: 74, war: 58, int: 76, pol: 82, charm: 85, pers: 'elegant',   motif: 'crown',  skills: { etiquette: 4, farming: 3, rhetoric: 3 }, tech: 'calm_lute',     quote: '荆州带甲十万，惟愿保境安民。' },
    { id: 'liuzhang',   name: '刘璋', zi: '季玉', faction: 'liuzhang', city: 'chengdu',  rank: 8, lead: 62, war: 46, int: 64, pol: 75, charm: 74, pers: 'benevolent',motif: 'crown',  skills: { farming: 3, commerce: 3, etiquette: 2 }, tech: 'rally_drum',    quote: '益州险塞，沃野千里，切莫轻启兵端。' },
    { id: 'gongsunzan', name: '公孙瓒',zi: '伯圭', faction: 'gongsun', city: 'beiping',  rank: 8, lead: 84, war: 83, int: 66, pol: 64, charm: 77, pers: 'heroic',    motif: 'spear',  skills: { cavalry: 4, archery: 3, martial: 3 }, tech: 'iron_charge',   quote: '白马义从所向，胡骑不敢南下！' },

    { id: 'guanyu',     name: '关羽', zi: '云长', faction: 'shu',      city: 'xiapi',    rank: 5, lead: 95, war: 97, int: 78, pol: 66, charm: 93, pers: 'heroic',    motif: 'blade',  skills: { martial: 4, tactics: 3, etiquette: 3, cavalry: 3 }, tech: 'azure_slash',   quote: '玉可碎而不可改其白，竹可焚而不可毁其节！' },
    { id: 'zhangfei',   name: '张飞', zi: '翼德', faction: 'shu',      city: 'xiapi',    rank: 4, lead: 87, war: 98, int: 46, pol: 38, charm: 72, pers: 'heroic',    motif: 'spear',  skills: { martial: 4, cavalry: 3, tactics: 2 }, tech: 'roar_bridge',   quote: '燕人张翼德在此，谁敢来决一死战！' },
    { id: 'zhaoyun',    name: '赵云', zi: '子龙', faction: null,       city: 'beiping',  rank: 0, lead: 92, war: 96, int: 79, pol: 70, charm: 89, pers: 'benevolent',motif: 'spear',  skills: { martial: 4, cavalry: 4, tactics: 3, etiquette: 3 }, tech: 'snake_spear',   quote: '大丈夫生于乱世，当择明主而事，安民济世。' },
    { id: 'zhugeliang', name: '诸葛亮',zi: '孔明', faction: null,      city: 'xiangyang',rank: 0, lead: 94, war: 52, int: 100,pol: 98, charm: 95, pers: 'wise',      motif: 'fan',    skills: { tactics: 4, rhetoric: 4, farming: 4, espionage: 4, etiquette: 4 }, tech: 'grand_rhetoric', quote: '淡泊以明志，宁静以致远。' },
    { id: 'guojia',     name: '郭嘉', zi: '奉孝', faction: null,       city: 'xuchang',  rank: 0, lead: 82, war: 42, int: 98, pol: 86, charm: 88, pers: 'elegant',   motif: 'fan',    skills: { tactics: 4, espionage: 4, rhetoric: 4, etiquette: 3 }, tech: 'ten_victories', quote: '兵贵神速，奇谋一出，胜负立分。' },
    { id: 'zhouyu',     name: '周瑜', zi: '公瑾', faction: 'wu',       city: 'jianye',   rank: 6, lead: 96, war: 74, int: 96, pol: 88, charm: 95, pers: 'elegant',   motif: 'fan',    skills: { tactics: 4, archery: 3, etiquette: 4, rhetoric: 4 }, tech: 'fire_attack',   quote: '曲有误，周郎顾；火起处，敌军灰飞烟灭。' },
    { id: 'simayi',     name: '司马懿',zi: '仲达', faction: null,      city: 'luoyang',  rank: 0, lead: 96, war: 66, int: 97, pol: 94, charm: 82, pers: 'wise',      motif: 'fan',    skills: { tactics: 4, espionage: 4, farming: 3, rhetoric: 3 }, tech: 'ten_victories', quote: '善败者不亡，能忍者方成大器。' },
    { id: 'lumeng',     name: '吕蒙', zi: '子明', faction: 'wu',       city: 'jianye',   rank: 1, lead: 82, war: 82, int: 66, pol: 64, charm: 76, pers: 'wise',      motif: 'blade',  skills: { martial: 3, tactics: 2, espionage: 2 }, tech: 'iron_guard',    quote: '士别三日，即更刮目相待！' },
    { id: 'ganning',    name: '甘宁', zi: '兴霸', faction: null,       city: 'jiangling',rank: 0, lead: 88, war: 94, int: 72, pol: 50, charm: 78, pers: 'heroic',    motif: 'blade',  skills: { martial: 4, archery: 3, espionage: 3 }, tech: 'tyrant_strike', quote: '锦帆所至，百骑亦敢劫营！' },
    { id: 'taishici',   name: '太史慈',zi: '子义', faction: 'wu',      city: 'jianye',   rank: 4, lead: 85, war: 93, int: 68, pol: 60, charm: 82, pers: 'heroic',    motif: 'bow',    skills: { archery: 4, martial: 4, cavalry: 3 }, tech: 'arrow_volley',  quote: '大丈夫生于乱世，当带三尺剑立不世之功！' },
    { id: 'zhangliao',  name: '张辽', zi: '文远', faction: 'lu',       city: 'shouchun', rank: 5, lead: 93, war: 92, int: 80, pol: 74, charm: 86, pers: 'wise',      motif: 'blade',  skills: { cavalry: 4, martial: 4, tactics: 3 }, tech: 'iron_charge',   quote: '置之死地而后生，随我冲阵！' },
    { id: 'dianwei',    name: '典韦', zi: '恶来', faction: 'wei',      city: 'xuchang',  rank: 3, lead: 74, war: 96, int: 38, pol: 34, charm: 68, pers: 'heroic',    motif: 'halberd',skills: { martial: 4, tactics: 1 }, tech: 'iron_guard',    quote: '双铁戟在手，贼人休想近主公半步！' },
    { id: 'xiahoudun',  name: '夏侯惇',zi: '元让', faction: 'wei',     city: 'xuchang',  rank: 5, lead: 89, war: 90, int: 68, pol: 72, charm: 82, pers: 'heroic',    motif: 'spear',  skills: { martial: 3, cavalry: 3, farming: 3 }, tech: 'iron_charge',   quote: '拔矢啖睛，何足道哉！' },
    { id: 'xunyu',      name: '荀彧', zi: '文若', faction: 'wei',      city: 'xuchang',  rank: 6, lead: 76, war: 40, int: 95, pol: 98, charm: 94, pers: 'benevolent',motif: 'scroll', skills: { farming: 4, commerce: 4, etiquette: 4, rhetoric: 4 }, tech: 'grand_rhetoric',quote: '王佐之才，当以兴复海内为己任。' },
    { id: 'jiaxu',      name: '贾诩', zi: '文和', faction: 'dong',     city: 'changan',  rank: 6, lead: 86, war: 48, int: 97, pol: 86, charm: 70, pers: 'wise',      motif: 'fan',    skills: { espionage: 4, tactics: 4, rhetoric: 4 }, tech: 'ten_victories', quote: '算无遗策，先谋保全而后图胜。' },
    { id: 'huangzhong', name: '黄忠', zi: '汉升', faction: 'liubiao',  city: 'jiangling',rank: 5, lead: 86, war: 93, int: 66, pol: 58, charm: 80, pers: 'heroic',    motif: 'bow',    skills: { archery: 4, martial: 4, tactics: 2 }, tech: 'arrow_volley',  quote: '宝刀未老，百步穿杨尚不费吹灰之力！' },
    { id: 'machao',     name: '马超', zi: '孟起', faction: 'liuzhang', city: 'hanzhong', rank: 5, lead: 90, war: 97, int: 56, pol: 48, charm: 85, pers: 'heroic',    motif: 'spear',  skills: { cavalry: 4, martial: 4, archery: 2 }, tech: 'snake_spear',   quote: '西凉铁骑踏处，寸草不生！' },
    { id: 'pangtong',   name: '庞统', zi: '士元', faction: null,       city: 'xiangyang',rank: 0, lead: 86, war: 46, int: 97, pol: 88, charm: 76, pers: 'elegant',   motif: 'fan',    skills: { tactics: 4, rhetoric: 4, espionage: 3, commerce: 3 }, tech: 'fire_attack',   quote: '凤雏岂是百里之才？奇计连环可定江山。' },
    { id: 'luxun',      name: '陆逊', zi: '伯言', faction: null,       city: 'jianye',   rank: 0, lead: 95, war: 70, int: 95, pol: 90, charm: 90, pers: 'wise',      motif: 'scroll', skills: { tactics: 4, farming: 3, rhetoric: 3, etiquette: 4 }, tech: 'fire_attack',   quote: '书生拜将，亦可连营纵火破强敌。' },
    { id: 'lusu',       name: '鲁肃', zi: '子敬', faction: null,       city: 'shouchun', rank: 0, lead: 82, war: 58, int: 91, pol: 92, charm: 93, pers: 'benevolent',motif: 'scroll', skills: { commerce: 4, rhetoric: 4, etiquette: 4, farming: 3 }, tech: 'grand_rhetoric',quote: '指囷相赠，所结者乃天下豪杰也。' },
    { id: 'sunshangxiang', name: '孙尚香', zi: '枭姬', faction: 'wu',  city: 'jianye',   rank: 3, lead: 78, war: 86, int: 72, pol: 66, charm: 92, pers: 'heroic',    motif: 'bow',    skills: { archery: 4, martial: 3, etiquette: 3 }, tech: 'arrow_volley',  quote: '谁言女子不如男？弯弓跃马亦不让须眉！' },
    { id: 'diaochan',   name: '貂蝉', zi: '闭月', faction: null,       city: 'luoyang',  rank: 0, lead: 40, war: 45, int: 82, pol: 74, charm: 99, pers: 'elegant',   motif: 'flower', skills: { etiquette: 4, espionage: 4, rhetoric: 4 }, tech: 'calm_lute',     quote: '乱世浮萍，亦能以巧思扭转乾坤。' },
    { id: 'caiwenji',   name: '蔡文姬',zi: '昭姬', faction: null,      city: 'changan',  rank: 0, lead: 36, war: 30, int: 88, pol: 82, charm: 95, pers: 'elegant',   motif: 'flower', skills: { etiquette: 4, rhetoric: 3, medicine: 2 }, tech: 'calm_lute',     quote: '胡笳十八拍，字字皆山河家国。' },
    { id: 'mizhu',      name: '糜竺', zi: '子仲', faction: null,       city: 'xiapi',    rank: 0, lead: 58, war: 42, int: 80, pol: 89, charm: 88, pers: 'benevolent',motif: 'coin',   skills: { commerce: 4, etiquette: 4, farming: 3, rhetoric: 3 }, tech: 'calm_lute',     quote: '千金散尽何所惜，唯愿助苍生得安。' },
    { id: 'huatuo',     name: '华佗', zi: '元化', faction: null,       city: 'xuchang',  rank: 0, lead: 42, war: 54, int: 88, pol: 72, charm: 92, pers: 'benevolent',motif: 'herb',   skills: { medicine: 4, etiquette: 3, farming: 2 }, tech: 'iron_guard',    quote: '悬壶济世，不论贵贱，皆一视同仁。' },
    { id: 'simahui',    name: '司马徽',zi: '德操', faction: null,      city: 'xiangyang',rank: 0, lead: 45, war: 35, int: 94, pol: 84, charm: 94, pers: 'elegant',   motif: 'scroll', skills: { etiquette: 4, rhetoric: 4, espionage: 3 }, tech: 'grand_rhetoric',quote: '好好！卧龙凤雏，得一可安天下。' },
    { id: 'yanliang',   name: '颜良', zi: '勇冠', faction: 'yuan',     city: 'yecheng',  rank: 5, lead: 86, war: 94, int: 46, pol: 40, charm: 70, pers: 'heroic',    motif: 'blade',  skills: { martial: 4, cavalry: 3, tactics: 2 }, tech: 'azure_slash',   quote: '河北上将颜良在此，何人敢当！' },
    { id: 'gaoshun',    name: '高顺', zi: '陷阵', faction: 'lu',       city: 'shouchun', rank: 4, lead: 91, war: 85, int: 68, pol: 64, charm: 76, pers: 'wise',      motif: 'blade',  skills: { tactics: 4, martial: 3, farming: 2 }, tech: 'iron_guard',    quote: '所将七百余兵，号为陷阵营，每所攻击无不破者！' },
    { id: 'faji',       name: '法正', zi: '孝直', faction: 'liuzhang', city: 'chengdu',  rank: 3, lead: 84, war: 50, int: 94, pol: 82, charm: 72, pers: 'ambitious', motif: 'fan',    skills: { tactics: 4, espionage: 4, rhetoric: 3 }, tech: 'ten_victories', quote: '奇谋定蜀，睚眦必报，一饭必偿。' }
  ];

  // 开局预设主角（经典太阁立志传开局感）
  const PRESETS = [
    {
      id: 'lumeng',
      heroId: 'lumeng',
      tag: '逆袭仕官 · 推荐',
      career: 'officer',
      faction: 'wu',
      city: 'jianye',
      rank: 0,
      gold: 260,
      merit: 20,
      fame: 35,
      stats: { lead: 72, war: 78, int: 56, pol: 54, charm: 68 },
      skills: { martial: 2, cavalry: 1, archery: 1, tactics: 1, farming: 0, commerce: 0, rhetoric: 0, etiquette: 1, espionage: 1, medicine: 0 },
      techs: ['iron_guard', 'iron_charge'],
      subtitle: '建业军营一介什长，自吴下阿蒙起步，勤学苦练晋升大都督！'
    },
    {
      id: 'zhaoyun',
      heroId: 'zhaoyun',
      tag: '枪豪游侠 · 自由',
      career: 'ronin',
      faction: null,
      city: 'beiping',
      rank: 0,
      gold: 340,
      merit: 0,
      fame: 70,
      stats: { lead: 86, war: 94, int: 76, pol: 66, charm: 86 },
      skills: { martial: 3, cavalry: 3, archery: 2, tactics: 2, farming: 1, commerce: 0, rhetoric: 1, etiquette: 2, espionage: 1, medicine: 1 },
      techs: ['snake_spear', 'iron_charge'],
      subtitle: '常山游侠仗枪走九州，单挑名将、择明主而仕，或成无双武圣！'
    },
    {
      id: 'guojia',
      heroId: 'guojia',
      tag: '寒门谋士 · 智战',
      career: 'scholar',
      faction: null,
      city: 'xuchang',
      rank: 0,
      gold: 300,
      merit: 0,
      fame: 65,
      stats: { lead: 76, war: 42, int: 96, pol: 84, charm: 86 },
      skills: { martial: 0, cavalry: 1, archery: 0, tactics: 3, farming: 1, commerce: 2, rhetoric: 3, etiquette: 3, espionage: 3, medicine: 1 },
      techs: ['ten_victories', 'fire_attack'],
      subtitle: '颍川鬼才隐居许昌，凭三寸不烂之舌纵横群雄，运筹帷幄！'
    },
    {
      id: 'mizhu',
      heroId: 'mizhu',
      tag: '九州巨贾 · 跑商',
      career: 'merchant',
      faction: null,
      city: 'xiapi',
      rank: 1,
      gold: 980,
      merit: 0,
      fame: 55,
      stats: { lead: 54, war: 44, int: 78, pol: 86, charm: 85 },
      skills: { martial: 0, cavalry: 1, archery: 0, tactics: 1, farming: 2, commerce: 3, rhetoric: 2, etiquette: 3, espionage: 1, medicine: 1 },
      techs: ['calm_lute', 'rally_drum'],
      subtitle: '徐州豪商起家，贩运十二城特产日进斗金，富可敌国资助群雄！'
    }
  ];

  // 主命任务模板（官府月度评定）
  const MISSIONS = [
    { id: 'buy_grain',  name: '筹措军粮',   minRank: 0, skill: 'commerce',  stat: 'pol',  days: 35, rewardMerit: 75,  rewardGold: 140, desc: '前往市集或他城低价采购粮草上缴官府。' },
    { id: 'reclaim',    name: '开垦屯田',   minRank: 0, skill: 'farming',   stat: 'pol',  days: 30, rewardMerit: 70,  rewardGold: 120, desc: '督率民夫开垦城郊荒田，提升本城农业度。' },
    { id: 'commerce',   name: '振兴商市',   minRank: 0, skill: 'commerce',  stat: 'pol',  days: 30, rewardMerit: 72,  rewardGold: 150, desc: '整顿市集秩序、招徕行商，提升本城商业度。' },
    { id: 'fortify',    name: '修缮城防',   minRank: 0, skill: 'farming',   stat: 'lead', days: 30, rewardMerit: 78,  rewardGold: 130, desc: '加筑城墙箭楼，增强城池防御力。' },
    { id: 'recruit',    name: '征募新兵',   minRank: 1, skill: 'etiquette', stat: 'charm',days: 35, rewardMerit: 88,  rewardGold: 160, desc: '于城内外招兵买马，扩充主公军备。' },
    { id: 'bandits',    name: '剿灭山贼',   minRank: 1, skill: 'martial',   stat: 'war',  days: 40, rewardMerit: 105, rewardGold: 220, desc: '率队清剿城外贼寨，须与贼首单挑决胜。' },
    { id: 'scout_hero', name: '寻访登用',   minRank: 2, skill: 'rhetoric',  stat: 'charm',days: 55, rewardMerit: 135, rewardGold: 260, desc: '拜访在野名士，凭口才与诚意劝其出仕。' },
    { id: 'rumor',      name: '流言离间',   minRank: 2, skill: 'espionage', stat: 'int',  days: 45, rewardMerit: 125, rewardGold: 240, desc: '潜入敌城散布流言，动摇敌方防务与民心。' },
    { id: 'diplomacy',  name: '出使游说',   minRank: 3, skill: 'rhetoric',  stat: 'int',  days: 55, rewardMerit: 155, rewardGold: 300, desc: '奉命出使邻邦诸侯，舌战说服其暂缓兵戈。' }
  ];

  // 酒肆悬赏委托（浪人/商人/武将皆可接取）
  const BOUNTIES = [
    { id: 'b_escort',  name: '护送商队', days: 18, rewardGold: 220, rewardFame: 24, type: 'duel',   difficulty: 58, desc: '沿途山贼出没，护送药材商队平安过境。' },
    { id: 'b_bandit',  name: '讨伐悍匪', days: 20, rewardGold: 320, rewardFame: 38, type: 'duel',   difficulty: 72, desc: '城外黑风寨贼首作乱，提刀将其斩于马下！' },
    { id: 'b_dispute', name: '调解商讼', days: 15, rewardGold: 240, rewardFame: 28, type: 'debate', difficulty: 62, desc: '两大商行因货款争执不下，以理服人平息纷争。' },
    { id: 'b_doctor',  name: '乡野义诊', days: 16, rewardGold: 160, rewardFame: 42, type: 'skill',  skill: 'medicine', desc: '疫气初起，赴乡野施药救人，广积善名。' },
    { id: 'b_letter',  name: '密函急递', days: 25, rewardGold: 260, rewardFame: 26, type: 'deliver', desc: '将一封火漆密函在期限内亲手送抵指定名城酒肆。' }
  ];

  // 历史节点事件
  const HIST_EVENTS = [
    { year: 190, month: 6,  id: 'ev_hulao',    title: '虎牢关大战传闻', body: '关东十八路诸侯会盟讨董，吕布独战天下豪杰，洛阳烽火冲天，各路粮草与兵器价格随之波动！', effect: 'war_boom' },
    { year: 191, month: 3,  id: 'ev_changan',  title: '迁都长安风波',   body: '西凉军挟百官西迁长安，中原群雄各自扩充地盘，商路格局大变。', effect: 'trade_shift' },
    { year: 192, month: 5,  id: 'ev_bumper',   title: '江南丰稔大熟',   body: '今岁风调雨顺，江南稻麦丰收，茶丝产量大增，天下商贾竞相南下。', effect: 'harvest' },
    { year: 193, month: 9,  id: 'ev_scholars', title: '荆襄名士雅集',   body: '水镜先生司马徽于襄阳举办清谈大会，海内俊彦齐聚，此时拜访名士事半功倍！', effect: 'fame_boost' },
    { year: 195, month: 4,  id: 'ev_jiangdong',title: '小霸王横扫江东', body: '孙策借玉玺起兵，锐不可当，江东士族震动，各地豪杰纷纷思动。', effect: 'wu_boost' }
  ];

  return {
    SEASONS,
    SKILLS,
    SKILL_RANKS,
    CAREERS,
    FACTIONS,
    CITIES,
    ROADS,
    GOODS,
    TREASURES,
    TECHNIQUES,
    PERSONALITIES,
    HEROES,
    PRESETS,
    MISSIONS,
    BOUNTIES,
    HIST_EVENTS
  };
})();
