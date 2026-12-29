/* ==========================================================================
   三国立志传 · 风云录 V3.0 — 4大剧本、50位名将、工坊流派、名胜古迹与16段分支剧情 (js/data.js)
   ========================================================================== */

window.SGData = (() => {
  const SEASONS = ['春', '夏', '秋', '冬'];

  // 四大历史剧本年代（仿太阁多剧本开局）
  const SCENARIOS = [
    {
      id: 'sc_184',
      year: 184,
      month: 2,
      name: '184年 · 黄巾起义',
      tag: '乱世伊始 · 群英初露',
      desc: '中平元年，天公将军张角振臂高呼“苍天已死，黄天当立”席卷中原！刘关张桃园结义，曹操孙坚初露锋芒，乱世序幕由此揭开！',
      cityOverrides: {
        beiping:  { faction: 'shu',      governor: 'liubei',    troops: 7600 },
        yecheng:  { faction: 'yellow',   governor: 'zhangjiao', troops: 15200 },
        xuchang:  { faction: 'yellow',   governor: 'zhangjiao', troops: 11800 },
        xiapi:    { faction: 'yellow',   governor: 'zhangjiao', troops: 9800 },
        luoyang:  { faction: 'wei',      governor: 'caocao',    troops: 14500 },
        changan:  { faction: 'dong',     governor: 'dongzhuo',  troops: 11500 },
        shouchun: { faction: 'wu',       governor: 'sunjian',   troops: 9600 },
        jianye:   { faction: 'wu',       governor: 'sunjian',   troops: 12200 },
        xiangyang:{ faction: 'liubiao',  governor: 'liubiao',   troops: 9800 },
        jiangling:{ faction: 'liubiao',  governor: 'huangzhong',troops: 8600 },
        hanzhong: { faction: 'liuzhang', governor: 'machao',    troops: 7600 },
        chengdu:  { faction: 'liuzhang', governor: 'liuzhang',  troops: 11000 }
      },
      heroOverrides: {
        zhangjiao:{ faction: 'yellow', city: 'yecheng',   rank: 8 },
        sunjian:  { faction: 'wu',     city: 'jianye',    rank: 8 },
        sunce:    { faction: 'wu',     city: 'jianye',    rank: 3 },
        caocao:   { faction: 'wei',    city: 'luoyang',   rank: 7 },
        liubei:   { faction: 'shu',    city: 'beiping',   rank: 5 },
        guanyu:   { faction: 'shu',    city: 'beiping',   rank: 4 },
        zhangfei: { faction: 'shu',    city: 'beiping',   rank: 4 },
        yuanshao: { faction: 'wei',    city: 'luoyang',   rank: 6 },
        lubu:     { faction: null,     city: 'changan',   rank: 0 },
        dongzhuo: { faction: 'dong',   city: 'changan',   rank: 7 }
      }
    },
    {
      id: 'sc_190',
      year: 190,
      month: 2,
      name: '190年 · 讨董风云',
      tag: '群雄初起 · 自由度最高',
      desc: '初平元年，董卓挟天子据洛阳长安，关东诸侯各怀大志，卧龙凤雏、赵云郭嘉皆尚在野，最适合白手起家！',
      cityOverrides: {},
      heroOverrides: {}
    },
    {
      id: 'sc_200',
      year: 200,
      month: 3,
      name: '200年 · 官渡之战',
      tag: '袁曹决战 · 中原烽火',
      desc: '建安五年，袁绍尽据河北幽州兵锋极盛，曹操挟天子据许昌洛阳徐州，孙策周瑜稳坐江东，天下大战一触即发！',
      cityOverrides: {
        beiping:  { faction: 'yuan',     governor: 'zhanghe',  troops: 11500 },
        yecheng:  { faction: 'yuan',     governor: 'yuanshao', troops: 16800 },
        luoyang:  { faction: 'wei',      governor: 'xiahoudun',troops: 12000 },
        xuchang:  { faction: 'wei',      governor: 'caocao',   troops: 15600 },
        xiapi:    { faction: 'wei',      governor: 'zhangliao',troops: 10200 },
        changan:  { faction: 'lu',       governor: 'machao',   troops: 10800 },
        shouchun: { faction: 'wu',       governor: 'zhouyu',   troops: 10500 },
        jianye:   { faction: 'wu',       governor: 'sunce',    troops: 14200 },
        xiangyang:{ faction: 'liubiao',  governor: 'liubiao',  troops: 11500 },
        jiangling:{ faction: 'shu',      governor: 'liubei',   troops: 8600 },
        hanzhong: { faction: 'liuzhang', governor: 'faji',     troops: 8200 },
        chengdu:  { faction: 'liuzhang', governor: 'liuzhang', troops: 11800 }
      },
      heroOverrides: {
        guojia:   { faction: 'wei', city: 'xuchang', rank: 5 },
        zhangliao:{ faction: 'wei', city: 'xiapi',   rank: 5 },
        jiaxu:    { faction: 'wei', city: 'xuchang', rank: 5 },
        zhaoyun:  { faction: 'shu', city: 'jiangling', rank: 4 },
        guanyu:   { faction: 'shu', city: 'jiangling', rank: 5 },
        zhangfei: { faction: 'shu', city: 'jiangling', rank: 5 },
        lusu:     { faction: 'wu',  city: 'jianye',  rank: 4 },
        machao:   { faction: 'lu',  city: 'changan', rank: 6 },
        dongzhuo: { faction: null,  city: 'changan', rank: 0 }
      }
    },
    {
      id: 'sc_208',
      year: 208,
      month: 8,
      name: '208年 · 赤壁前夜',
      tag: '铁骑南下 · 卧龙出山',
      desc: '建安十三年，曹操平定北方挥师南下已占七城！刘备三顾茅庐迎出诸葛亮退守江陵，江东周瑜鲁肃厉兵秣马，赤壁大战将启！',
      cityOverrides: {
        beiping:  { faction: 'wei',      governor: 'zhanghe',  troops: 10500 },
        yecheng:  { faction: 'wei',      governor: 'simayi',   troops: 13500 },
        luoyang:  { faction: 'wei',      governor: 'xiahoudun',troops: 12000 },
        xuchang:  { faction: 'wei',      governor: 'caocao',   troops: 17500 },
        xiapi:    { faction: 'wei',      governor: 'zhangliao',troops: 11500 },
        shouchun: { faction: 'wei',      governor: 'xuchu',    troops: 12500 },
        xiangyang:{ faction: 'wei',      governor: 'jiaxu',    troops: 14000 },
        jiangling:{ faction: 'shu',      governor: 'liubei',   troops: 9800 },
        jianye:   { faction: 'wu',       governor: 'zhouyu',   troops: 15000 },
        changan:  { faction: 'lu',       governor: 'machao',   troops: 11200 },
        hanzhong: { faction: 'liuzhang', governor: 'faji',     troops: 8600 },
        chengdu:  { faction: 'liuzhang', governor: 'liuzhang', troops: 12400 }
      },
      heroOverrides: {
        zhugeliang:{ faction: 'shu', city: 'jiangling', rank: 6 },
        zhaoyun:   { faction: 'shu', city: 'jiangling', rank: 5 },
        guanyu:    { faction: 'shu', city: 'jiangling', rank: 6 },
        zhangfei:  { faction: 'shu', city: 'jiangling', rank: 5 },
        huangzhong:{ faction: 'shu', city: 'jiangling', rank: 4 },
        weiyan:    { faction: 'shu', city: 'jiangling', rank: 3 },
        simayi:    { faction: 'wei', city: 'yecheng',   rank: 6 },
        zhanghe:   { faction: 'wei', city: 'beiping',   rank: 5 },
        zhangliao: { faction: 'wei', city: 'xiapi',     rank: 6 },
        jiaxu:     { faction: 'wei', city: 'xiangyang', rank: 6 },
        lusu:      { faction: 'wu',  city: 'jianye',    rank: 5 },
        luxun:     { faction: 'wu',  city: 'jianye',    rank: 4 },
        ganning:   { faction: 'wu',  city: 'jianye',    rank: 5 },
        machao:    { faction: 'lu',  city: 'changan',   rank: 7 },
        yuanshao:  { faction: null,  city: 'yecheng',   rank: 0 },
        dongzhuo:  { faction: null,  city: 'changan',   rank: 0 },
        liubiao:   { faction: null,  city: 'xiangyang', rank: 0 }
      }
    }
  ];

  const SKILLS = [
    { id: 'martial',   name: '武艺', cat: '武', desc: '提升单挑伤害、防御与剿匪效率' },
    { id: 'cavalry',   name: '骑术', cat: '武', desc: '缩短大地图行军天数，强化骑兵突击' },
    { id: 'archery',   name: '弓术', cat: '武', desc: '强化弓兵齐射与远战压制威力' },
    { id: 'tactics',   name: '兵法', cat: '谋', desc: '提升合战计策、部队士气与军团战力' },
    { id: 'farming',   name: '开垦', cat: '政', desc: '提高农田开发、筹措军粮主命成效' },
    { id: 'commerce',  name: '算术', cat: '商', desc: '提升跑商买卖利润、商铺分红与商业振兴' },
    { id: 'rhetoric',  name: '辩才', cat: '谋', desc: '提升舌战攻防、外交游说与登用成功率' },
    { id: 'etiquette', name: '礼法', cat: '政', desc: '提升名将结交增幅、联姻好感与名望获取' },
    { id: 'espionage', name: '谍报', cat: '谋', desc: '提高流言离间、刺探军情与识破伏击能力' },
    { id: 'medicine',  name: '医术', cat: '艺', desc: '加快体力恢复、降低战损并可悬壶济世' }
  ];

  const SKILL_RANKS = ['未入', '初传', '中传', '奥传', '皆传'];

  const CAREERS = {
    officer: {
      id: 'officer',
      name: '仕官武将',
      ranks: [
        { lv: 0, title: '什长',     merit: 0,    salary: 45,   maxTroops: 350,   desc: '军中基层小校，听命奔走' },
        { lv: 1, title: '屯长',     merit: 120,  salary: 90,   maxTroops: 700,   desc: '统领一屯兵马，初露锋芒' },
        { lv: 2, title: '偏将',     merit: 280,  salary: 160,  maxTroops: 1400,  desc: '可随军征战，独当一面' },
        { lv: 3, title: '牙门将',   merit: 520,  salary: 260,  maxTroops: 2200,  desc: '帐前亲信大将，权责渐重' },
        { lv: 4, title: '校尉',     merit: 860,  salary: 380,  maxTroops: 3500,  desc: '统率精锐军团，参与中枢评定' },
        { lv: 5, title: '杂号将军', merit: 1350, salary: 560,  maxTroops: 5200,  desc: '威震一方之将，可举荐名士' },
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
        { lv: 2, title: '坐店掌柜', req: 400,  desc: '财源广进，开设商栈分红' },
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
    wu:       { id: 'wu',       name: '孙吴军', short: '孙', leaderId: 'sunce',      color: '#b06919', tint: '#f7ead6', motto: '江东子弟，何惧天下群雄' },
    yuan:     { id: 'yuan',     name: '袁绍军', short: '袁', leaderId: 'yuanshao',   color: '#34634b', tint: '#d9ede2', motto: '四世三公，门生故吏满天下' },
    dong:     { id: 'dong',     name: '西凉军', short: '董', leaderId: 'dongzhuo',   color: '#593b30', tint: '#ebe0db', motto: '挟天子以震慑关东' },
    lu:       { id: 'lu',       name: '群雄联军', short: '吕', leaderId: 'lubu',     color: '#7e2639', tint: '#f2dce1', motto: '人中吕布，马中赤兔' },
    liubiao:  { id: 'liubiao',  name: '刘表军', short: '表', leaderId: 'liubiao',    color: '#366570', tint: '#d9ebef', motto: '坐镇荆襄，静观中原变局' },
    liuzhang: { id: 'liuzhang', name: '刘璋军', short: '璋', leaderId: 'liuzhang',   color: '#6b652e', tint: '#eeecd7', motto: '天府沃野，保境安民' },
    gongsun:  { id: 'gongsun',  name: '公孙军', short: '公', leaderId: 'gongsunzan', color: '#4d5d6e', tint: '#e1e7ed', motto: '白马义从，威震幽燕' },
    yellow:   { id: 'yellow',   name: '黄巾军', short: '黄', leaderId: 'zhangjiao',  color: '#a87d1a', tint: '#f7efd2', motto: '苍天已死，黄天当立，岁在甲子，天下大吉！' },
    player:   { id: 'player',   name: '义军',   short: '义', leaderId: 'player',     color: '#b5231b', tint: '#fce2df', motto: '布衣起势，再造山河' }
  };

  const CITIES = [
    {
      id: 'beiping', name: '北平', region: '幽州', x: 745, y: 128, faction: 'gongsun', governor: 'gongsunzan',
      scale: 3, agri: 60, comm: 62, def: 78, troops: 7200, food: 9500,
      specialty: ['fur', 'horse'], hotBuy: ['silk', 'tea'],
      desc: '幽燕边塞雄镇，胡马云集，民风彪悍。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'yecheng', name: '邺城', region: '冀州', x: 625, y: 245, faction: 'yuan', governor: 'yuanshao',
      scale: 5, agri: 85, comm: 80, def: 82, troops: 12500, food: 16000,
      specialty: ['armor', 'brocade'], hotBuy: ['wine', 'herb'],
      desc: '河北第一重镇，袁氏基业所在，粮丰甲坚。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'changan', name: '长安', region: '关中', x: 340, y: 345, faction: 'dong', governor: 'jiaxu',
      scale: 5, agri: 74, comm: 78, def: 88, troops: 11000, food: 13000,
      specialty: ['jade', 'horse'], hotBuy: ['silk', 'salt'],
      desc: '西汉故都，四塞之地，丝路商旅驼铃不绝。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'luoyang', name: '洛阳', region: '司隶', x: 515, y: 340, faction: 'dong', governor: 'dongzhuo',
      scale: 5, agri: 70, comm: 86, def: 85, troops: 13000, food: 14500,
      specialty: ['wine', 'jade'], hotBuy: ['fur', 'shu_silk'],
      desc: '千年帝都，虽历战火，依然文人商贾荟萃。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'xuchang', name: '许昌', region: '豫州', x: 595, y: 405, faction: 'wei', governor: 'caocao',
      scale: 4, agri: 82, comm: 78, def: 80, troops: 11800, food: 15000,
      specialty: ['books', 'porcelain'], hotBuy: ['horse', 'sword'],
      desc: '中原要冲，屯田兴盛，曹操广纳天下英才之处。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'xiapi', name: '下邳', region: '徐州', x: 755, y: 392, faction: 'shu', governor: 'liubei',
      scale: 4, agri: 78, comm: 82, def: 72, troops: 7500, food: 10500,
      specialty: ['salt', 'porcelain'], hotBuy: ['fur', 'jade'],
      desc: '徐州富庶大城，漕运发达，商帮林立。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'shouchun', name: '寿春', region: '扬州', x: 702, y: 486, faction: 'lu', governor: 'lubu',
      scale: 4, agri: 75, comm: 76, def: 74, troops: 8600, food: 10000,
      specialty: ['tea', 'salt'], hotBuy: ['armor', 'horse'],
      desc: '淮南水陆枢纽，南北兵家必争之咽喉。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'jianye', name: '建业', region: '江东', x: 830, y: 545, faction: 'wu', governor: 'sunce',
      scale: 5, agri: 80, comm: 90, def: 80, troops: 11200, food: 14800,
      specialty: ['sword', 'silk'], hotBuy: ['fur', 'books'],
      desc: '虎踞龙盘之江东霸府，舟楫蔽江，商贸极盛。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'xiangyang', name: '襄阳', region: '荆州', x: 505, y: 492, faction: 'liubiao', governor: 'liubiao',
      scale: 4, agri: 84, comm: 80, def: 84, troops: 9600, food: 13500,
      specialty: ['herb', 'books'], hotBuy: ['sword', 'armor'],
      desc: '荆襄学术名城，汉水环绕，名士隐逸多居于此。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'jiangling', name: '江陵', region: '南郡', x: 528, y: 598, faction: 'liubiao', governor: 'huangzhong',
      scale: 4, agri: 82, comm: 76, def: 76, troops: 8400, food: 12000,
      specialty: ['lacquer', 'herb'], hotBuy: ['salt', 'wine'],
      desc: '长江中游重镇，水军泊岸，西通巴蜀东下吴会。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'hanzhong', name: '汉中', region: '汉中', x: 295, y: 465, faction: 'liuzhang', governor: 'machao',
      scale: 3, agri: 70, comm: 60, def: 86, troops: 7400, food: 10200,
      specialty: ['herb', 'armor'], hotBuy: ['silk', 'porcelain'],
      desc: '秦巴群山间的咽喉盆地，北控关中南护蜀道。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    },
    {
      id: 'chengdu', name: '成都', region: '益州', x: 205, y: 600, faction: 'liuzhang', governor: 'liuzhang',
      scale: 5, agri: 92, comm: 85, def: 82, troops: 10500, food: 17500,
      specialty: ['shu_silk', 'tea'], hotBuy: ['jade', 'sword'],
      desc: '天府之国，沃野千里，锦官城中织机昼夜不歇。',
      facilities: ['palace', 'tavern', 'market', 'dojo', 'academy', 'residence']
    }
  ];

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

  // 随身消耗丹药（医馆/配偶/自宅炼丹可得，随时服用无需消耗天数）
  const CONSUMABLES = {
    jinchuang: { id: 'jinchuang', name: '秘传金疮药', price: 65,  hp: 48, desc: '即刻恢复 48 点体力，不耗天数。' },
    xingjun:   { id: 'xingjun',   name: '青囊行军散', price: 110, hp: 90, desc: '华佗古方，瞬间恢复 90 点体力！' },
    huandan:   { id: 'huandan',   name: '九转还魂丹', price: 0,   hp: 150, permHp: 5, permStat: 1, shopHidden: true, desc: '医馆炼丹奇药：体力全满，体力上限永久+5，并随机永久提升1点基础五维！' }
  };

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
    { id: 'tr_abacus',       name: '紫檀算筹匣',   type: 'art',    grade: 2, price: 300,  stat: { pol: 4 }, desc: '商贾账房之利器，算无遗策。' },
    { id: 'tr_phoenix_pin',  name: '金丝凤头钗',   type: 'art',    grade: 4, price: 960,  stat: { charm: 8 }, desc: '宫廷巧匠所铸定情信物，赠予红颜极易倾心。' }
  ];

  const TECHNIQUES = {
    // 单挑奥义
    snake_spear:   { id: 'snake_spear',   mode: 'duel',   name: '七探盘蛇', cost: 40, power: 1.75, effect: 'pierce', desc: '枪势连环，无视架招造成重创' },
    seven_entries: { id: 'seven_entries', mode: 'duel',   name: '七进七出', cost: 42, power: 1.88, effect: 'drain',  desc: '长坂神威，破敌防势并回涌大量气血' },
    azure_slash:   { id: 'azure_slash',   mode: 'duel',   name: '青龙偃月', cost: 45, power: 1.95, effect: 'heavy',  desc: '刀气如虹，摧枯拉朽的一击' },
    single_blade:  { id: 'single_blade',  mode: 'duel',   name: '单刀赴会', cost: 42, power: 2.02, effect: 'pierce', desc: '凛然临江、一刀破甲，无视架招造成致命重创' },
    tiger_roar:    { id: 'tiger_roar',    mode: 'duel',   name: '猛虎破军', cost: 38, power: 1.82, effect: 'heavy',  desc: '江东猛虎怒斩千军，刚猛无匹' },
    roar_bridge:   { id: 'roar_bridge',   mode: 'duel',   name: '当阳怒吼', cost: 35, power: 1.45, effect: 'stun',   desc: '声震山岳，削减敌方斗志并造成伤害' },
    musou_dance:   { id: 'musou_dance',   mode: 'duel',   name: '无双乱舞', cost: 50, power: 2.15, effect: 'heavy',  desc: '鬼神莫当之连斩，天下无双' },
    tyrant_strike: { id: 'tyrant_strike', mode: 'duel',   name: '小霸王击', cost: 38, power: 1.68, effect: 'drain',  desc: '霸气贯注，重创对手并提振自身气血' },
    tiger_smash:   { id: 'tiger_smash',   mode: 'duel',   name: '虎痴碎岳', cost: 40, power: 1.85, effect: 'heavy',  desc: '裸衣酣战，力劈千钧' },
    iron_guard:    { id: 'iron_guard',    mode: 'duel',   name: '恶来护体', cost: 30, power: 1.25, effect: 'heal',   desc: '稳守反击，回复气血并反震对手' },
    // 舌战奥义
    ten_victories: { id: 'ten_victories', mode: 'debate', name: '十胜十败', cost: 35, power: 1.85, desc: '条分缕析，一举击溃对方论点' },
    ghost_stratagem:{id: 'ghost_stratagem',mode:'debate', name: '鬼谋连环', cost: 38, power: 2.05, desc: '算无遗策，连环诘问令敌无从招架' },
    grand_rhetoric:{ id: 'grand_rhetoric',mode: 'debate', name: '舌战群儒', cost: 40, power: 2.0,  desc: '引经据典，令对手哑口无言' },
    calm_lute:     { id: 'calm_lute',     mode: 'debate', name: '抚琴定心', cost: 30, power: 1.3,  desc: '稳固心神，大幅回复己方论势' },
    // 合战战法
    fire_attack:   { id: 'fire_attack',   mode: 'battle', name: '连环火计', cost: 35, power: 1.7,  desc: '借风纵火，大破敌军全阵兵力' },
    taiping_art:   { id: 'taiping_art',   mode: 'battle', name: '太平天雷', cost: 36, power: 1.92, desc: '借《太平要术》呼风唤雷，天火雷霆席卷敌方全阵！' },
    white_cloak:   { id: 'white_cloak',   mode: 'battle', name: '白衣奇袭', cost: 32, power: 1.85, desc: '奇兵暗渡突袭敌阵，重创敌全军并令我军再动！' },
    iron_charge:   { id: 'iron_charge',   mode: 'battle', name: '铁骑突击', cost: 30, power: 1.55, desc: '全军突进，重创正前方敌阵' },
    arrow_volley:  { id: 'arrow_volley',  mode: 'battle', name: '百步齐射', cost: 28, power: 1.45, desc: '箭雨覆盖敌全军，不遭反击' },
    rally_drum:    { id: 'rally_drum',    mode: 'battle', name: '击鼓振军', cost: 25, power: 1.2,  desc: '提振全军兵力并重置全军行动' }
  };

  const PERSONALITIES = {
    heroic:    { name: '豪迈', likes: ['wine', 'weapon', 'mount'] },
    wise:      { name: '沉稳', likes: ['book', 'art'] },
    elegant:   { name: '风雅', likes: ['art', 'book', 'wine'] },
    ambitious: { name: '枭雄', likes: ['weapon', 'book', 'mount'] },
    benevolent:{ name: '仁厚', likes: ['book', 'art', 'mount'] }
  };

  // 50位经典三国名将、谋士、奇人与乱世红颜
  const HEROES = [
    { id: 'caocao',     name: '曹操', zi: '孟德', faction: 'wei',      city: 'xuchang',  rank: 8, lead: 97, war: 76, int: 93, pol: 95, charm: 94, pers: 'ambitious', motif: 'crown',  skills: { tactics: 4, rhetoric: 4, etiquette: 3, martial: 2, cavalry: 3 }, tech: 'iron_charge',   quote: '设使天下无有孤，不知当几人称帝，几人称王！' },
    { id: 'liubei',     name: '刘备', zi: '玄德', faction: 'shu',      city: 'xiapi',    rank: 8, lead: 84, war: 78, int: 78, pol: 82, charm: 99, pers: 'benevolent',motif: 'crown',  skills: { etiquette: 4, rhetoric: 3, martial: 2, farming: 3 }, tech: 'rally_drum',    quote: '勿以恶小而为之，勿以善小而不为。' },
    { id: 'sunce',      name: '孙策', zi: '伯符', faction: 'wu',       city: 'jianye',   rank: 8, lead: 92, war: 93, int: 74, pol: 72, charm: 93, pers: 'heroic',    motif: 'crown',  skills: { martial: 4, cavalry: 4, tactics: 3, etiquette: 2 }, tech: 'tyrant_strike', quote: '吾得江东英杰，足以横行天下！' },
    { id: 'sunjian',    name: '孙坚', zi: '文台', faction: 'wu',       city: 'jianye',   rank: 7, lead: 93, war: 92, int: 76, pol: 74, charm: 88, pers: 'heroic',    motif: 'blade',  skills: { martial: 4, cavalry: 3, tactics: 3, archery: 3 }, tech: 'tiger_roar',    quote: '江东猛虎在此，董贼休想安枕！' },
    { id: 'zhangjiao',  name: '张角', zi: '贤良', faction: null,       city: 'yecheng',  rank: 0, lead: 85, war: 52, int: 92, pol: 76, charm: 95, pers: 'ambitious', motif: 'herb',   skills: { medicine: 4, tactics: 4, rhetoric: 4, etiquette: 3 }, tech: 'taiping_art', quote: '苍天已死，黄天当立，岁在甲子，天下大吉！' },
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
    { id: 'xuchu',      name: '许褚', zi: '仲康', faction: 'wei',      city: 'xuchang',  rank: 4, lead: 78, war: 96, int: 36, pol: 32, charm: 65, pers: 'heroic',    motif: 'blade',  skills: { martial: 4, cavalry: 2 }, tech: 'tiger_smash',   quote: '谁敢与虎痴大战三百回合！' },
    { id: 'xiahoudun',  name: '夏侯惇',zi: '元让', faction: 'wei',     city: 'xuchang',  rank: 5, lead: 89, war: 90, int: 68, pol: 72, charm: 82, pers: 'heroic',    motif: 'spear',  skills: { martial: 3, cavalry: 3, farming: 3 }, tech: 'iron_charge',   quote: '拔矢啖睛，何足道哉！' },
    { id: 'xunyu',      name: '荀彧', zi: '文若', faction: 'wei',      city: 'xuchang',  rank: 6, lead: 76, war: 40, int: 95, pol: 98, charm: 94, pers: 'benevolent',motif: 'scroll', skills: { farming: 4, commerce: 4, etiquette: 4, rhetoric: 4 }, tech: 'grand_rhetoric',quote: '王佐之才，当以兴复海内为己任。' },
    { id: 'jiaxu',      name: '贾诩', zi: '文和', faction: 'dong',     city: 'changan',  rank: 6, lead: 86, war: 48, int: 97, pol: 86, charm: 70, pers: 'wise',      motif: 'fan',    skills: { espionage: 4, tactics: 4, rhetoric: 4 }, tech: 'ten_victories', quote: '算无遗策，先谋保全而后图胜。' },
    { id: 'huangzhong', name: '黄忠', zi: '汉升', faction: 'liubiao',  city: 'jiangling',rank: 5, lead: 86, war: 93, int: 66, pol: 58, charm: 80, pers: 'heroic',    motif: 'bow',    skills: { archery: 4, martial: 4, tactics: 2 }, tech: 'arrow_volley',  quote: '宝刀未老，百步穿杨尚不费吹灰之力！' },
    { id: 'machao',     name: '马超', zi: '孟起', faction: 'liuzhang', city: 'hanzhong', rank: 5, lead: 90, war: 97, int: 56, pol: 48, charm: 85, pers: 'heroic',    motif: 'spear',  skills: { cavalry: 4, martial: 4, archery: 2 }, tech: 'snake_spear',   quote: '西凉铁骑踏处，寸草不生！' },
    { id: 'pangtong',   name: '庞统', zi: '士元', faction: null,       city: 'xiangyang',rank: 0, lead: 86, war: 46, int: 97, pol: 88, charm: 76, pers: 'elegant',   motif: 'fan',    skills: { tactics: 4, rhetoric: 4, espionage: 3, commerce: 3 }, tech: 'fire_attack',   quote: '凤雏岂是百里之才？奇计连环可定江山。' },
    { id: 'luxun',      name: '陆逊', zi: '伯言', faction: null,       city: 'jianye',   rank: 0, lead: 95, war: 70, int: 95, pol: 90, charm: 90, pers: 'wise',      motif: 'scroll', skills: { tactics: 4, farming: 3, rhetoric: 3, etiquette: 4 }, tech: 'fire_attack',   quote: '书生拜将，亦可连营纵火破强敌。' },
    { id: 'lusu',       name: '鲁肃', zi: '子敬', faction: null,       city: 'shouchun', rank: 0, lead: 82, war: 58, int: 91, pol: 92, charm: 93, pers: 'benevolent',motif: 'scroll', skills: { commerce: 4, rhetoric: 4, etiquette: 4, farming: 3 }, tech: 'grand_rhetoric',quote: '指囷相赠，所结者乃天下豪杰也。' },
    { id: 'zhanghe',    name: '张郃', zi: '儁乂', faction: 'yuan',     city: 'yecheng',  rank: 4, lead: 89, war: 88, int: 74, pol: 64, charm: 78, pers: 'wise',      motif: 'spear',  skills: { tactics: 3, martial: 3, cavalry: 3 }, tech: 'iron_charge',   quote: '识变用奇，料敌先机，乃名将之本！' },
    { id: 'weiyan',     name: '魏延', zi: '文长', faction: null,       city: 'jiangling',rank: 0, lead: 87, war: 92, int: 70, pol: 52, charm: 66, pers: 'ambitious', motif: 'blade',  skills: { martial: 4, tactics: 3, espionage: 2 }, tech: 'azure_slash',   quote: '若假我精兵五千直出子午谷，长安旬日可下！' },
    { id: 'chengong',   name: '陈宫', zi: '公台', faction: 'lu',       city: 'shouchun', rank: 5, lead: 76, war: 52, int: 91, pol: 82, charm: 78, pers: 'wise',      motif: 'scroll', skills: { tactics: 4, rhetoric: 3, espionage: 3 }, tech: 'ten_victories', quote: '宁为直木折，不作曲柳存！' },
    { id: 'yanliang',   name: '颜良', zi: '勇冠', faction: 'yuan',     city: 'yecheng',  rank: 5, lead: 86, war: 94, int: 46, pol: 40, charm: 70, pers: 'heroic',    motif: 'blade',  skills: { martial: 4, cavalry: 3, tactics: 2 }, tech: 'azure_slash',   quote: '河北上将颜良在此，何人敢当！' },
    { id: 'gaoshun',    name: '高顺', zi: '陷阵', faction: 'lu',       city: 'shouchun', rank: 4, lead: 91, war: 85, int: 68, pol: 64, charm: 76, pers: 'wise',      motif: 'blade',  skills: { tactics: 4, martial: 3, farming: 2 }, tech: 'iron_guard',    quote: '所将七百余兵，号为陷阵营，每所攻击无不破者！' },
    { id: 'faji',       name: '法正', zi: '孝直', faction: 'liuzhang', city: 'chengdu',  rank: 3, lead: 84, war: 50, int: 94, pol: 82, charm: 72, pers: 'ambitious', motif: 'fan',    skills: { tactics: 4, espionage: 4, rhetoric: 3 }, tech: 'ten_victories', quote: '奇谋定蜀，睚眦必报，一饭必偿。' },
    { id: 'mizhu',      name: '糜竺', zi: '子仲', faction: null,       city: 'xiapi',    rank: 0, lead: 58, war: 42, int: 80, pol: 89, charm: 88, pers: 'benevolent',motif: 'coin',   skills: { commerce: 4, etiquette: 4, farming: 3, rhetoric: 3 }, tech: 'calm_lute',     quote: '千金散尽何所惜，唯愿助苍生得安。' },
    { id: 'huatuo',     name: '华佗', zi: '元化', faction: null,       city: 'xuchang',  rank: 0, lead: 42, war: 54, int: 88, pol: 72, charm: 92, pers: 'benevolent',motif: 'herb',   skills: { medicine: 4, etiquette: 3, farming: 2 }, tech: 'iron_guard',    quote: '悬壶济世，不论贵贱，皆一视同仁。' },
    { id: 'simahui',    name: '司马徽',zi: '德操', faction: null,      city: 'xiangyang',rank: 0, lead: 45, war: 35, int: 94, pol: 84, charm: 94, pers: 'elegant',   motif: 'scroll', skills: { etiquette: 4, rhetoric: 4, espionage: 3 }, tech: 'grand_rhetoric',quote: '好好！卧龙凤雏，得一可安天下。' },
    { id: 'zuoci',      name: '左慈', zi: '元放', faction: null,       city: 'luoyang',  rank: 0, lead: 55, war: 62, int: 96, pol: 70, charm: 90, pers: 'elegant',   motif: 'herb',   skills: { espionage: 4, medicine: 4, tactics: 3 }, tech: 'calm_lute',     quote: '红尘王霸皆如幻梦，唯顺天应人者得长久。' },

    // 八位可结缘红颜与女杰 (romance: true)
    { id: 'sunshangxiang', name: '孙尚香', zi: '枭姬', faction: 'wu', city: 'jianye',   rank: 3, lead: 78, war: 86, int: 72, pol: 66, charm: 92, pers: 'heroic',    motif: 'bow',    romance: true, skills: { archery: 4, martial: 3, etiquette: 3 }, tech: 'arrow_volley',  quote: '谁言女子不如男？弯弓跃马亦不让须眉！' },
    { id: 'diaochan',   name: '貂蝉', zi: '闭月', faction: null,       city: 'luoyang',  rank: 0, lead: 40, war: 45, int: 82, pol: 74, charm: 99, pers: 'elegant',   motif: 'flower', romance: true, skills: { etiquette: 4, espionage: 4, rhetoric: 4 }, tech: 'calm_lute',     quote: '乱世浮萍，亦能以巧思扭转乾坤。' },
    { id: 'caiwenji',   name: '蔡文姬',zi: '昭姬', faction: null,      city: 'changan',  rank: 0, lead: 36, war: 30, int: 88, pol: 82, charm: 95, pers: 'elegant',   motif: 'flower', romance: true, skills: { etiquette: 4, rhetoric: 3, medicine: 2 }, tech: 'calm_lute',     quote: '胡笳十八拍，字字皆山河家国。' },
    { id: 'daqiao',     name: '大乔', zi: '婉瑜', faction: null,       city: 'jianye',   rank: 0, lead: 45, war: 36, int: 80, pol: 86, charm: 97, pers: 'benevolent',motif: 'flower', romance: true, skills: { etiquette: 4, medicine: 3, commerce: 3 }, tech: 'calm_lute',     quote: '愿得一心人，乱世之中相伴看江东烟雨。' },
    { id: 'xiaoqiao',   name: '小乔', zi: '流萤', faction: null,       city: 'jianye',   rank: 0, lead: 44, war: 38, int: 82, pol: 80, charm: 97, pers: 'elegant',   motif: 'flower', romance: true, skills: { etiquette: 4, rhetoric: 3, commerce: 3 }, tech: 'calm_lute',     quote: '清风明月本无价，何必终日忧心兵戈？' },
    { id: 'huangyueying',name:'黄月英',zi: '奇巧', faction: null,      city: 'xiangyang',rank: 0, lead: 74, war: 44, int: 95, pol: 92, charm: 84, pers: 'wise',      motif: 'scroll', romance: true, skills: { commerce: 4, tactics: 4, farming: 4 }, tech: 'fire_attack',   quote: '木牛流马、连弩巧械，皆出格物致知之功。' },
    { id: 'mayunlu',    name: '马云禄',zi: '云禄', faction: null,      city: 'hanzhong', rank: 0, lead: 80, war: 89, int: 62, pol: 54, charm: 88, pers: 'heroic',    motif: 'spear',  romance: true, skills: { cavalry: 4, martial: 4, archery: 2 }, tech: 'snake_spear',   quote: '西凉女儿岂会困守闺阁？纵马扬枪方快意！' },
    { id: 'zhenji',     name: '甄姬', zi: '洛神', faction: null,       city: 'yecheng',  rank: 0, lead: 42, war: 34, int: 84, pol: 86, charm: 98, pers: 'elegant',   motif: 'flower', romance: true, skills: { etiquette: 4, commerce: 3, rhetoric: 3 }, tech: 'calm_lute',     quote: '翩若惊鸿，婉若游龙，乱世亦当自持风骨。' }
  ];

  // 开局预设主角（自带专属3章个人列传剧情链！）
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
      subtitle: '专属列传《吴下阿蒙 → 刮目相待》：苦读兵法、白衣渡江，逆袭江东大都督！'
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
      subtitle: '专属列传《常山子龙 → 一身是胆》：盘河结义、长坂七进七出，扬枪震九州！'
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
      subtitle: '专属列传《鬼才奉孝 → 遗计定辽》：十胜十败舌战群雄，鬼谋连环定乾坤！'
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
      subtitle: '专属列传《徐州巨贾 → 财倾天下》：开商栈囤奇货、指囷助群雄，以商立国！'
    }
  ];

  // 主角专属个人列传（三章主线任务，每章完成后触发剧情对话并领丰厚专属奖励！）
  const STORY_ARCS = {
    lumeng: [
      {
        id: 'lm_1', chapter: '第一章 · 劝学苦读',
        intro: '孙策与周瑜笑道：“子明勇冠三军，然仅凭血勇难当大任，当博览兵书！”',
        goalText: '将「兵法」或「算术」修习至【中传(2级)】，或完成 2 次官府主命',
        goal: { type: 'or', items: [{ kind: 'skill', id: 'tactics', val: 2 }, { kind: 'skill', id: 'commerce', val: 2 }, { kind: 'missionsDone', val: 2 }] },
        rewardText: '智谋+10、政务+6、功勋+120、获赠《孙子兵法竹简》',
        reward: { stat: { int: 10, pol: 6 }, merit: 120, treasure: 'tr_art_war', storyText: '数月苦读，鲁肃拍背惊叹：“卿今者才略，非复吴下阿蒙！”你笑道：“士别三日，即更刮目相待！”' }
      },
      {
        id: 'lm_2', chapter: '第二章 · 白衣渡江',
        intro: '荆襄战云密布，你暗思奇策：若以奇兵白衣渡江，必可不战而屈敌之兵！',
        goalText: '官至【偏将(2级)】以上并赢得 1 场攻城合战，或「谍报」达【中传(2级)】',
        goal: { type: 'or', items: [{ kind: 'battleWins', val: 1 }, { kind: 'skill', id: 'espionage', val: 2 }] },
        rewardText: '习得专属战法【白衣奇袭】、功勋+240、赏钱 400 贯',
        reward: { tech: 'white_cloak', merit: 240, gold: 400, fame: 60, storyText: '奇策一成，敌军烽火台尽数被拔，全军上下对你敬若神明！专属战法【白衣奇袭】就此大成！' }
      },
      {
        id: 'lm_3', chapter: '终章 · 江东大都督',
        intro: '周瑜公瑾对你寄予厚望，江东基业与天下大势系于一身！',
        goalText: '晋升【太守(6级)】以上，或收集 6 枚名将印札',
        goal: { type: 'or', items: [{ kind: 'rank', val: 6 }, { kind: 'cards', val: 6 }] },
        rewardText: '统率+8、全属性+3、名望+150、解锁传奇称号【刮目相待】',
        reward: { stat: { lead: 8, war: 3, int: 3, pol: 3, charm: 3 }, fame: 150, badge: '刮目相待', storyText: '自一介寒微什长成长为执掌重兵的柱石名将，天下士林皆以“刮目相待”传颂你的传奇！' }
      }
    ],
    zhaoyun: [
      {
        id: 'zy_1', chapter: '第一章 · 寻访明主',
        intro: '常山游侠纵马出幽燕，胸怀安民济世之志，誓寻仁德明主或江湖知己。',
        goalText: '游历至 3 座不同城池，或与任意 2 位名将亲密度达 45',
        goal: { type: 'or', items: [{ kind: 'visitedCities', val: 3 }, { kind: 'friends45', val: 2 }] },
        rewardText: '获赠【乌孙骏马】、名望+60、全技能经验小涨',
        reward: { treasure: 'tr_horse_steppe', fame: 60, gold: 260, storyText: '行遍九州山河，一路行侠仗义，常山赵子龙之名渐传大江南北！' }
      },
      {
        id: 'zy_2', chapter: '第二章 · 一身是胆',
        intro: '乱军之中唯有手中银枪最可信赖，与天下豪杰交锋方能磨出绝世枪意！',
        goalText: '单挑获胜 3 场，或「武艺」突破至【皆传(4级)】',
        goal: { type: 'or', items: [{ kind: 'duelWins', val: 3 }, { kind: 'skill', id: 'martial', val: 4 }] },
        rewardText: '习得专属单挑奥义【七进七出】、武勇+4、统率+5',
        reward: { tech: 'seven_entries', stat: { war: 4, lead: 5 }, fame: 90, storyText: '枪出如游龙惊凤，千军万马之中如入无人之境！观战诸将齐声高呼：“子龙真一身是胆也！”' }
      },
      {
        id: 'zy_3', chapter: '终章 · 五虎神威',
        intro: '无论入仕辅佐明主还是仗剑称圣，皆当名留青史！',
        goalText: '收集 6 枚名将印札，或赢得 2 场攻城合战',
        goal: { type: 'or', items: [{ kind: 'cards', val: 6 }, { kind: 'battleWins', val: 2 }] },
        rewardText: '获赠神兵【龙胆亮银枪】、名望+180、解锁传奇称号【常胜将军】',
        reward: { treasure: 'tr_dragon_spear', fame: 180, badge: '常胜将军', storyText: '银甲白马，百战未尝一败！你的枪道与忠义，成为乱世最耀眼的丰碑。' }
      }
    ],
    guojia: [
      {
        id: 'gj_1', chapter: '第一章 · 颍川评群雄',
        intro: '天下英雄谁敌手？你端坐酒肆评点袁曹十胜十败，只待知音赏识！',
        goalText: '舌战获胜 2 场，或「辩才」达到【皆传(4级)】',
        goal: { type: 'or', items: [{ kind: 'debateWins', val: 2 }, { kind: 'skill', id: 'rhetoric', val: 4 }] },
        rewardText: '习得专属舌战奥义【鬼谋连环】、智谋+3、钱 300 贯',
        reward: { tech: 'ghost_stratagem', stat: { int: 3, charm: 4 }, gold: 300, storyText: '一席《十胜十败论》震动中原，曹操抚掌大笑：“使孤成大业者，必此人也！”' }
      },
      {
        id: 'gj_2', chapter: '第二章 · 奇谋定乾坤',
        intro: '善用兵者不战而屈人之兵，广结英杰、开设商脉情报网方能料敌先机。',
        goalText: '收集 4 枚名将印札，或拥有 1 处自营商栈',
        goal: { type: 'or', items: [{ kind: 'cards', val: 4 }, { kind: 'shops', val: 1 }] },
        rewardText: '获赠【青囊医方残卷】、体力上限永久+15、名望+100',
        reward: { treasure: 'tr_qingnang', maxHp: 15, fame: 100, storyText: '得神医青囊妙方调养体魄，昔日体弱之忧一扫而空，从此运筹帷幄再无后顾之忧！' }
      },
      {
        id: 'gj_3', chapter: '终章 · 遗计定天下',
        intro: '若奉孝不死，天下当归于奇谋算计之中！',
        goalText: '晋升【卧龙国士】或【校尉(4级)】以上，或赢得 2 场攻城战',
        goal: { type: 'or', items: [{ kind: 'rank', val: 4 }, { kind: 'scholarMax', val: 1 }, { kind: 'battleWins', val: 2 }] },
        rewardText: '全属性+4、名望+180、解锁传奇称号【世之奇士】',
        reward: { stat: { lead: 4, war: 4, int: 4, pol: 4, charm: 4 }, fame: 180, badge: '世之奇士', storyText: '兵贵神速、算无遗策，世人皆叹：“天生郭奉孝，豪杰冠群英！”' }
      }
    ],
    mizhu: [
      {
        id: 'mz_1', chapter: '第一章 · 商路初通',
        intro: '徐州糜氏累世巨富，乱世正是以货通天下、囤积居奇之时！',
        goalText: '累计跑商净利润达到 600 贯，或在任意城池购置 1 间商栈',
        goal: { type: 'or', items: [{ kind: 'tradeProfit', val: 600 }, { kind: 'shops', val: 1 }] },
        rewardText: '获赠【紫檀算筹匣】、商队本金+450 贯、名望+55',
        reward: { treasure: 'tr_abacus', gold: 450, fame: 55, storyText: '南北货栈连成一线，你的商号旗帜所至，各城掌柜无不拱手相迎！' }
      },
      {
        id: 'mz_2', chapter: '第二章 · 商栈遍九州',
        intro: '手握重金者不仅可富甲一方，更能左右诸侯军饷与战局！',
        goalText: '累计商利达 2000 贯，或拥有 2 间以上商栈',
        goal: { type: 'or', items: [{ kind: 'tradeProfit', val: 2000 }, { kind: 'shops', val: 2 }] },
        rewardText: '政务+6、魅力+6、获赠【焦尾古琴】、名望+110',
        reward: { stat: { pol: 6, charm: 6 }, treasure: 'tr_guqin', fame: 110, storyText: '千金散尽结豪杰，大江南北皆传你“指囷相赠”之大义，群雄争相拉拢！' }
      },
      {
        id: 'mz_3', chapter: '终章 · 财倾天下',
        intro: '既已富可敌国，何不更进一步，或成天下第一巨贾，或以财募兵问鼎九州！',
        goalText: '手头现金达 3500 贯，或已自立为雄霸诸侯',
        goal: { type: 'or', items: [{ kind: 'gold', val: 3500 }, { kind: 'isLord', val: 1 }] },
        rewardText: '名望+200、全属性+4、解锁传奇称号【陶朱再世】',
        reward: { stat: { lead: 4, war: 4, int: 4, pol: 4, charm: 4 }, fame: 200, badge: '陶朱再世', storyText: '商道通天，财势震动四海，世人尊你为三国陶朱公！' }
      }
    ],
    custom: [
      {
        id: 'cu_1', chapter: '第一章 · 布衣初露锋芒',
        intro: '乱世风云起，布衣亦可提三尺剑立不世之功！先在江湖或官场打出名号吧。',
        goalText: '名望达到 110，或完成 1 次官府主命 / 酒肆悬赏',
        goal: { type: 'or', items: [{ kind: 'fame', val: 110 }, { kind: 'missionsDone', val: 1 }, { kind: 'bountiesDone', val: 1 }] },
        rewardText: '赏钱 300 贯、获赠【百炼环首刀】与【秘传金疮药×2】',
        reward: { gold: 300, treasure: 'tr_bronze_sword', item: { id: 'jinchuang', qty: 2 }, storyText: '你的名号已开始在州郡茶肆流传，越来越多豪杰愿意与你把酒深交！' }
      },
      {
        id: 'cu_2', chapter: '第二章 · 群英共聚',
        intro: '独木难支大厦，结交天下名将、招募随行副将或缔结良缘方能成大器！',
        goalText: '收集 4 枚名将印札，或招募 1 名随行副将，或缔结良缘',
        goal: { type: 'or', items: [{ kind: 'cards', val: 4 }, { kind: 'companions', val: 1 }, { kind: 'married', val: 1 }] },
        rewardText: '习得合战战法【连环火计】、全属性+3、名望+100',
        reward: { tech: 'fire_attack', stat: { lead: 3, war: 3, int: 3, pol: 3, charm: 3 }, fame: 100, storyText: '得良将佳人相伴，你的名字已传入各大诸侯耳中，乱世舞台正为你敞开！' }
      },
      {
        id: 'cu_3', chapter: '终章 · 乱世青史留名',
        intro: '是辅佐明主一统山河，还是揭竿自立开创帝业，皆由你一念决断！',
        goalText: '赢得 2 场攻城合战，或集齐 8 枚名将印札，或拥有 3500 贯资产',
        goal: { type: 'or', items: [{ kind: 'battleWins', val: 2 }, { kind: 'cards', val: 8 }, { kind: 'gold', val: 3500 }] },
        rewardText: '获赠【汗血赤兔】、名望+200、解锁传奇称号【风云传奇】',
        reward: { treasure: 'tr_chitu', fame: 200, badge: '风云传奇', storyText: '从无名布衣一路步入乱世风云之巅，一部属于你的三国立志传奇就此写就！' }
      }
    ]
  };

  // 互动式历史与江湖分支剧情事件（弹窗多选，真实改变世界/好感/物品/触发战斗！）
  const BRANCHING_EVENTS = [
    {
      id: 'bev_hulao',
      minYear: 190, minMonth: 4, maxYear: 192,
      title: '虎牢关烽火 · 群雄讨董',
      speakerId: 'lubu',
      scene: '中原官道 · 战鼓震天',
      body: '十八路诸侯会盟酸枣，猛将吕布手执方天画戟立于虎牢关前，无人敢撄其锋！沿途商旅惊惶，军械奇缺，你决定如何趁势而为？',
      choices: [
        { label: '策马赴阵前观摩切磋', sub: '与关前先锋单挑（胜得大量武艺经验与名望+50）', effect: 'hulao_duel' },
        { label: '趁战乱低价囤积札甲', sub: '花费 200 贯立刻得 4 副精铁札甲（转卖大赚）', effect: 'hulao_trade' },
        { label: '修书向曹操刘备献破敌策', sub: '曹操、刘备亲密各+18，智谋+2，名望+30', effect: 'hulao_plan' }
      ]
    },
    {
      id: 'bev_lianhuan',
      minYear: 190, minMonth: 9, maxYear: 193,
      title: '长安暗流 · 美人连环计',
      speakerId: 'diaochan',
      scene: '西京月夜 · 凤仪亭传闻',
      body: '司徒王允暗中联络忠义之士，欲借佳人貂蝉施展连环计离间董卓与吕布。一名密使悄然寻到你，恳请暗中相助！',
      choices: [
        { label: '暗助貂蝉传递密信', sub: '貂蝉亲密+30，获赠【金丝凤头钗】，洛阳董军大乱', effect: 'lianhuan_help' },
        { label: '趁乱潜入藏书阁搜求典籍', sub: '得【太史公书抄本】，谍报经验+50', effect: 'lianhuan_loot' },
        { label: '不涉宫闱凶险，专注自身', sub: '回复全部体力，沉稳保身（钱+120贯）', effect: 'lianhuan_safe' }
      ]
    },
    {
      id: 'bev_shuijing',
      minYear: 191, minMonth: 5, maxYear: 215,
      title: '水镜庄清谈 · 卧龙凤雏',
      speakerId: 'simahui',
      scene: '荆襄竹林 · 雅集清谈',
      body: '水镜先生司马徽于襄阳举办名士雅集，诸葛亮、庞统、徐庶等海内俊彦悉数到场。先生抚须含笑：“不知足下对三分天下有何高见？”',
      choices: [
        { label: '登坛舌战群儒！', sub: '与水镜门下名士展开舌战（胜得诸葛亮/庞统亲密+22、辩才大涨）', effect: 'shuijing_debate' },
        { label: '虚心请益治军之道', sub: '兵法经验+70，诸葛亮/司马徽亲密+14', effect: 'shuijing_study' },
        { label: '做东备佳酿款待众名士', sub: '花 150 贯，襄阳名士全员亲密+18，名望+45', effect: 'shuijing_feast' }
      ]
    },
    {
      id: 'bev_huatuo',
      minYear: 190, minMonth: 7, maxYear: 220,
      title: '神医华佗 · 青囊试方',
      speakerId: 'huatuo',
      scene: '城郊草庐 · 药香氤氲',
      body: '途经山野草庐，竟见神医华佗正在救治数名重伤兵士，却因人手不足难以采齐药草。华佗见你气宇轩昂，拱手相邀。',
      choices: [
        { label: '留步三日助神医采药煎方', sub: '体力上限永久+15！医术经验+75，华佗亲密+25', effect: 'huatuo_assist' },
        { label: '重金求购秘传丹药', sub: '花 120 贯换取【青囊行军散×2】与【秘传金疮药×2】', effect: 'huatuo_buy' },
        { label: '赠予盘缠辞别前行', sub: '花 60 贯，名望+35，华佗亲密+15', effect: 'huatuo_gift' }
      ]
    },
    {
      id: 'bev_guandu',
      minYear: 192, minMonth: 3, maxYear: 205,
      title: '乌巢密报 · 袁曹惊变',
      speakerId: 'caocao',
      scene: '黄河北岸 · 深夜密探',
      body: '一名负伤斥候倒毙于荒庙前，你从其怀中搜出一卷标明【乌巢粮仓布防】的火漆密图！一纸密图足以改写中原胜负。',
      choices: [
        { label: '快马密呈曹操大营', sub: '曹操/郭嘉/荀彧亲密+20，获重赏 420 贯，曹军兵势大振', effect: 'guandu_wei' },
        { label: '星夜示警袁绍严防', sub: '袁绍/张郃/颜良亲密+20，获重赏 420 贯，袁军稳固防线', effect: 'guandu_yuan' },
        { label: '趁夜率义士奇袭截粮！', sub: '豪夺军资 680 贯、单挑守仓将领，名震江湖！', effect: 'guandu_raid' }
      ]
    },
    {
      id: 'bev_chitu',
      minYear: 191, minMonth: 1, maxYear: 215,
      title: '西域宝马暗市 · 的卢现世',
      speakerId: 'sunce',
      scene: '城西马市 · 群豪竞价',
      body: '西域马贩牵来一匹额带白斑、神骏非凡的名驹【的卢】！四周豪强争相抬价，马贩却说：“识货者凭真本事或重金得之！”',
      choices: [
        { label: '豪掷 750 贯买下的卢！', sub: '远低于市价（原1200贯），立刻收入行囊！', effect: 'chitu_buy' },
        { label: '以三寸不烂之舌压价智取', sub: '舌战西域马商，胜则仅 380 贯买下的卢！', effect: 'chitu_debate' },
        { label: '与在场豪强比武夺马', sub: '单挑马市护卫，胜则赢得 350 贯赌注与名望+40', effect: 'chitu_duel' }
      ]
    },
    {
      id: 'bev_chibi',
      minYear: 194, minMonth: 2, maxYear: 220,
      title: '长江烽火 · 借风纵火策',
      speakerId: 'zhouyu',
      scene: '江畔水寨 · 铁索连舟',
      body: '北军水师铁索连环遮天蔽日，江东水寨气氛凝重。周瑜与诸葛亮隔岸遥望江面，正商议火攻破敌大计！',
      choices: [
        { label: '献上连环火船改良之策', sub: '习得战法【连环火计】，周瑜/诸葛亮亲密+22，名望+60', effect: 'chibi_fire' },
        { label: '暗中向北军兜售防火铁盾', sub: '大发战争财 +580 贯，曹操亲密+15', effect: 'chibi_profit' },
        { label: '随甘宁百骑夜袭探营', sub: '单挑敌寨校尉，胜得武勇+3、甘宁亲密+25', effect: 'chibi_raid' }
      ]
    },
    {
      id: 'bev_zuoci',
      minYear: 191, minMonth: 11, maxYear: 220,
      title: '方外奇人 · 左慈点化',
      speakerId: 'zuoci',
      scene: '云雾山亭 · 仙风道骨',
      body: '忽见青衣道人左慈盘坐石亭，手托一盘热气腾腾的松江鲈鱼，微笑唤你入座：“贫道观君眉宇间紫气隐现，愿赠君一场机缘。”',
      choices: [
        { label: '求授强身健体之术', sub: '武勇+4、体力全满且上限+10', effect: 'zuoci_war' },
        { label: '求问天下兴亡天机', sub: '智谋+4、政治+3、兵法经验+60', effect: 'zuoci_int' },
        { label: '求赐招财纳福之法', sub: '天降偏财 500 贯，算术经验+60', effect: 'zuoci_gold' }
      ]
    },
    {
      id: 'bev_taoyuan',
      minYear: 184, minMonth: 2, maxYear: 192,
      title: '桃园春色 · 三雄结义',
      speakerId: 'liubei',
      scene: '涿郡桃林 · 落英缤纷',
      body: '春日桃林下，三位气宇轩昂的豪杰正摆案焚香、誓同生死。长耳汉子刘备见你路过，朗声相邀：“天下将乱，义士何不共饮此杯！”',
      choices: [
        { label: '欣然把酒共话扶汉之志', sub: '刘备/关羽/张飞亲密各+22，名望+40', effect: 'taoyuan_drink' },
        { label: '慷慨解囊 200 贯资助义军', sub: '刘关张亲密+30，获赠【百炼环首刀】与名望+55', effect: 'taoyuan_fund' },
        { label: '与黑面大汉张飞切磋助兴！', sub: '单挑张飞（胜得武勇+3、赏钱 300 贯、张飞亲密+25）', effect: 'taoyuan_duel' }
      ]
    },
    {
      id: 'bev_qiandao',
      minYear: 184, minMonth: 8, maxYear: 192,
      title: '七星宝刀 · 刺董风云',
      speakerId: 'caocao',
      scene: '洛阳相府 · 暗藏杀机',
      body: '曹操怀揣王允所赠七星宝刀入相府行刺未遂，借“献刀”脱身而出，西凉铁骑正满城搜捕！你在暗巷正撞见疾驰而来的曹操！',
      choices: [
        { label: '暗中掩护曹操出城逃生', sub: '曹操亲密+28，获谢银 360 贯、名望+45', effect: 'qiandao_help' },
        { label: '挺身舌战稳住追兵谋士', sub: '舌战李儒（胜得智谋+3、谍报+65、名望+55）', effect: 'qiandao_debate' },
        { label: '将踪迹暗报西凉府换赏', sub: '董卓/贾诩亲密+22，得重赏 460 贯', effect: 'qiandao_sell' }
      ]
    },
    {
      id: 'bev_sangu',
      minYear: 193, minMonth: 1, maxYear: 218,
      title: '雪夜隆中 · 三顾茅庐',
      speakerId: 'zhugeliang',
      scene: '隆中草庐 · 瑞雪初霁',
      body: '隆冬大雪，卧龙岗草庐炊烟袅袅。刘备率关张冒雪伫立门阶之外，屋内隐隐传出高卧吟诗之声，千古名篇《隆中对》呼之欲出！',
      choices: [
        { label: '同立雪阶聆听《隆中对》', sub: '诸葛亮/刘备亲密+24，智谋+3，兵法经验+65', effect: 'sangu_listen' },
        { label: '与茅庐高士对弈论道', sub: '舌战试炼（胜得【孙子兵法竹简】与名望+50）', effect: 'sangu_debate' },
        { label: '造访后院向黄月英请教机巧', sub: '黄月英亲密+30，算术与开垦经验各+55', effect: 'sangu_yueying' }
      ]
    },
    {
      id: 'bev_changban',
      minYear: 194, minMonth: 5, maxYear: 220,
      title: '长坂雷鸣 · 孤胆救主',
      speakerId: 'zhaoyun',
      scene: '当阳长坂 · 烟尘蔽日',
      body: '长坂坡上杀声震天，一员白袍银枪虎将怀抱幼主在曹军重围中往来冲杀，身后当阳桥上黑甲猛将横矛怒喝，惊退万军！',
      choices: [
        { label: '策马杀入重围助赵云断后！', sub: '单挑曹营虎将（胜得武勇+4、习得【七进七出】、赵云亲密+28）', effect: 'changban_fight' },
        { label: '助张飞于林中系枝扬尘疑兵', sub: '张飞亲密+25，兵法经验+70，名望+50', effect: 'changban_bridge' },
        { label: '护送受困百姓商队安全渡江', sub: '名望+65，得商民感恩赠银 480 贯', effect: 'changban_escort' }
      ]
    },
    {
      id: 'bev_ganlu',
      minYear: 192, minMonth: 4, maxYear: 220,
      title: '甘露寺招亲 · 江东佳话',
      speakerId: 'sunshangxiang',
      scene: '北固山巅 · 甘露华筵',
      body: '江东吴国太于甘露寺大宴群英，名曰招亲实则试探天下豪杰气度。郡主孙尚香佩剑英姿飒爽，大乔小乔亦在帘后品评宾客！',
      choices: [
        { label: '登席赋诗演礼折服吴国太', sub: '孙尚香/大乔/小乔亲密各+22，魅力+3，名望+45', effect: 'ganlu_charm' },
        { label: '与孙尚香场外较量武艺箭法', sub: '单挑孙尚香（胜得孙尚香亲密+32、弓术经验+75）', effect: 'ganlu_duel' },
        { label: '借盛会暗通江东荆襄商路', sub: '净赚商利 520 贯，鲁肃亲密+22，算术经验+60', effect: 'ganlu_trade' }
      ]
    },
    {
      id: 'bev_dandao',
      minYear: 195, minMonth: 6, maxYear: 220,
      title: '单刀赴会 · 孤舟临江',
      speakerId: 'guanyu',
      scene: '陆口江亭 · 刀斧暗伏',
      body: '江面轻舟一叶，美髯公关羽仅携青龙刀单刀赴江东鸿门宴！亭外伏兵蠢动，亭内鲁肃正色索讨荆州，千钧一发之际！',
      choices: [
        { label: '佩剑随关羽凛然共赴危宴', sub: '关羽亲密+28，习得单挑绝技【单刀赴会】，名望+65', effect: 'dandao_guan' },
        { label: '助鲁肃以大义论据据理力争', sub: '舌战荆州使者（胜得鲁肃/周瑜亲密+25、赏钱 450 贯）', effect: 'dandao_lusu' },
        { label: '借宴席居中调停广结南北英豪', sub: '本城名将全员亲密+15，礼法经验+70，名望+40', effect: 'dandao_peace' }
      ]
    },
    {
      id: 'bev_nanman',
      minYear: 193, minMonth: 8, maxYear: 220,
      title: '七擒孟获 · 南蛮奇遇',
      speakerId: 'huangyueying',
      scene: '西南边市 · 象鼓声声',
      body: '南疆蛮王遣使携珍稀象牙、云梦奇药北来互市，却因傲慢无礼与边关守将起了争执。你见状上前周旋，欲化干戈为玉帛！',
      choices: [
        { label: '以德服人、舌战折服蛮使！', sub: '舌战南蛮大将（胜得统率+3、名望+75、赏钱 500 贯）', effect: 'nanman_debate' },
        { label: '低价收买南疆秘药与奇珍', sub: '花 180 贯得【九转还魂丹×1】与云梦药材×4', effect: 'nanman_herb' },
        { label: '赠以铁器农具教化南中', sub: '花 100 贯，魅力+4、开垦经验+75、名望+55', effect: 'nanman_teach' }
      ]
    },
    {
      id: 'bev_taiping',
      minYear: 184, minMonth: 5, maxYear: 220,
      title: '南华秘卷 · 太平要术',
      speakerId: 'zhangjiao',
      scene: '太行深谷 · 碧霞仙雾',
      body: '入山寻幽之际，云雾间现一鹤发老仙自称“南华老仙”，手持三卷竹简笑道：“天道兴衰自有定数，此《太平要术》有缘者得之。”',
      choices: [
        { label: '潜心参悟呼风唤雷奇术', sub: '习得合战奇术【太平天雷】！智谋+3、名望+50', effect: 'taiping_thunder' },
        { label: '求取青囊符水济世医方', sub: '医术经验+75，获【青囊行军散×2】且体力上限+10', effect: 'taiping_heal' },
        { label: '谢绝仙术，立誓以人道定乱世', sub: '五维基础全+2，名望+45，心志大坚', effect: 'taiping_mortal' }
      ]
    }
  ];

  // 八大神州名胜古迹（仿太阁「名胜札」探索收集，每枚附带永久被动加成！）
  const LANDMARKS = [
    {
      id: 'lm_longzhong', name: '隆中草庐', cityId: 'xiangyang', x: 462, y: 462,
      perkLabel: '舌战初始才气 +15 · 智谋 +2',
      perkKey: 'debateSpirit',
      desc: '卧龙先生高卧躬耕之所，翠竹环绕、清泉绕石，登临其间顿觉胸襟豁然开朗。',
      story: '你于草庐石碑前静思天下三分之势，恍闻松涛阵阵如孔明抚琴，灵台一片清明！'
    },
    {
      id: 'lm_chibi', name: '赤壁古矶', cityId: 'jiangling', x: 588, y: 616,
      perkLabel: '合战初始军势 +15 · 统率 +2',
      perkKey: 'battlePts',
      desc: '乱石穿空、惊涛拍岸，江岸赤壁巍然耸立，正乃决胜长江水战之千古奇观。',
      story: '临江凭栏远眺，滚滚江水东逝，胸中顿生排兵布阵、火烧连营之雄略！'
    },
    {
      id: 'lm_hulao', name: '虎牢雄关', cityId: 'luoyang', x: 556, y: 316,
      perkLabel: '单挑初始斗志 +15 · 武勇 +2',
      perkKey: 'duelSpirit',
      desc: '一夫当关万夫莫开之天下险隘，残壁之上犹存群雄鏖战时的戟痕箭孔。',
      story: '抚摸关墙上深逾寸许的画戟旧痕，你心中战意激荡，单挑临阵气势倍增！'
    },
    {
      id: 'lm_jianmen', name: '剑门天险', cityId: 'hanzhong', x: 245, y: 522,
      perkLabel: '体力上限永久 +15 · 城防体悟',
      perkKey: 'maxHp',
      desc: '蜀道难于上青天，两壁峭立如剑劈斧削，栈道凌空盘绕于云海苍松之间。',
      story: '徒步攀越七十二盘云栈，筋骨历经险峰锤炼，气血愈发绵长浑厚！'
    },
    {
      id: 'lm_tongque', name: '铜雀高台', cityId: 'yecheng', x: 672, y: 218,
      perkLabel: '清谈拜访亲密 +25% · 魅力 +2',
      perkKey: 'talkBonus',
      desc: '临漳筑高台、雕梁画栋，建安文士常登台赋诗纵酒，风流冠绝一时。',
      story: '登台挥毫题诗一首，满座名士击节叹赏，从此结交海内豪杰事半功倍！'
    },
    {
      id: 'lm_taishan', name: '泰山封禅台', cityId: 'xiapi', x: 798, y: 342,
      perkLabel: '各项名望获取 +20% · 礼法通达',
      perkKey: 'fameBonus',
      desc: '五岳独尊、历代帝王封禅告天之圣峰，云海日出壮阔苍茫。',
      story: '立于玉皇顶观沧海日出，心中胸怀九州黎庶，声望自此如日中天！'
    },
    {
      id: 'lm_baidi', name: '白帝托孤城', cityId: 'chengdu', x: 312, y: 604,
      perkLabel: '跑商售货利润 +6% · 政务 +2',
      perkKey: 'tradeBonus',
      desc: '雄踞夔门瞿塘峡口，朝辞彩云之间，乃巴蜀通往荆楚水路商运第一咽喉。',
      story: '俯瞰三峡千帆竞渡、百货流通，你洞悉南北水陆商脉奥妙，货殖利润大增！'
    },
    {
      id: 'lm_jianchi', name: '姑苏剑池', cityId: 'jianye', x: 874, y: 576,
      perkLabel: '大地图行军提速 +12% · 锻造品质提升',
      perkKey: 'travelForge',
      desc: '传闻吴王阖闾藏干将莫邪等三千名剑于幽谷碧潭之下，寒泉冽冽隐有龙吟。',
      story: '引剑池寒泉淬刃洗锋，既悟江湖轻身疾行之法，亦得百炼铸兵之真诀！'
    }
  ];

  // 四大太阁风「自宅工坊」副职业系统（个人宅邸可择一立业！）
  const WORKSHOPS = {
    forge: {
      id: 'forge',
      name: '神兵锻冶屋',
      tag: '打铁铸兵 · 暴利珍宝',
      cost: 350,
      desc: '效仿太阁锻冶屋！耗铁料与盘缠亲自打造 2~5 品专属定制神兵，可自用装备、赠礼名将或高价售卖！',
      actionLabel: '开炉铸兵（140贯 · 4日）',
      perkText: '武艺与政务越高、且拥【姑苏剑池印札】时，极易锻出 5 品传世神锋！'
    },
    dojo_sect: {
      id: 'dojo_sect',
      name: '自创流派道场',
      tag: '开宗立派 · 踢馆扬名',
      cost: 350,
      desc: '效仿太阁剑豪流派！创立专属武学流派、广收门下弟子收束脩，更能巡游九州「踢馆」挑战十二城武馆宗师！',
      actionLabel: '招徒稽古（4日 · 增弟子与月俸）',
      perkText: '每月每名弟子奉上 8 贯束脩，征服各城武馆扬名九州！'
    },
    teahouse: {
      id: 'teahouse',
      name: '风雅琴茶轩',
      tag: '制器烹茶 · 名士雅集',
      cost: 350,
      desc: '效仿太阁茶人玩法！亲手烧制秘色茶器，并可举办【茶会雅集】一次宴请最多 3 位本城名将暴涨亲密！',
      actionLabel: '举办茶会雅集（100贯 · 邀3人）',
      perkText: '极速集齐名将印札、攻略红颜与请教绝世奥义的不二法门！'
    },
    clinic: {
      id: 'clinic',
      name: '青囊悬壶医馆',
      tag: '炼丹制药 · 济世扬名',
      cost: 350,
      desc: '效仿太阁医师玩法！自采药草批量炼制金疮药、行军散，更有几率炼成永久增属性的【九转还魂丹】，并可悬壶义诊！',
      actionLabel: '开炉炼丹（80贯 · 3日）',
      perkText: '医术越高越易出产珍稀【九转还魂丹】（永久+5上限与+1基础五维）！'
    }
  };

  // 十四大立志传奇成就图鉴
  const ACHIEVEMENTS = [
    { id: 'unify',       name: '千古一统', desc: '所领势力统一神州全部 12 座名城' },
    { id: 'lord',        name: '乱世诸侯', desc: '揭竿自立或以财起兵，开创属于自己的势力' },
    { id: 'tycoon',      name: '富甲九州', desc: '晋升【天下巨贾】或拥有 3 间以上自营商栈' },
    { id: 'duelist',     name: '无双武魁', desc: '赢得春季英雄演武大会冠军，或单挑连胜 8 场' },
    { id: 'debater',     name: '舌战群儒', desc: '赢得秋季名士清谈大会冠军，或舌战连胜 8 场' },
    { id: 'collector',   name: '名将伯乐', desc: '收集 10 枚以上三国名将印札' },
    { id: 'romance',     name: '佳偶天成', desc: '与乱世红颜缔结良缘，共筑乱世爱巢' },
    { id: 'brotherhood', name: '桃园结义', desc: '与 2 位以上名将义结金兰并携手出征' },
    { id: 'master',      name: '艺压当世', desc: '至少 3 项太阁技艺修炼至【皆传】境界' },
    { id: 'legend',      name: '列传圆满', desc: '完成主角全部三章个人列传主线' },
    { id: 'sect_master', name: '开宗立派', desc: '创立自创流派道场，并踢馆征服至少 3 座名城武馆' },
    { id: 'master_smith',name: '鬼斧神工', desc: '于自宅工坊锻造出 4 品以上神兵，或炼成九转还魂丹' },
    { id: 'traveler',    name: '名胜遍九州', desc: '游历四方收集至少 5 枚神州名胜古迹印札' },
    { id: 'gambler',     name: '骰场风云', desc: '在醉月酒肆骰宝中累计净赢 400 贯或压中一次豹子' }
  ];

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

  const BOUNTIES = [
    { id: 'b_escort',  name: '护送商队', days: 18, rewardGold: 220, rewardFame: 24, type: 'duel',   difficulty: 58, desc: '沿途山贼出没，护送药材商队平安过境。' },
    { id: 'b_bandit',  name: '讨伐悍匪', days: 20, rewardGold: 320, rewardFame: 38, type: 'duel',   difficulty: 72, desc: '城外黑风寨贼首作乱，提刀将其斩于马下！' },
    { id: 'b_dispute', name: '调解商讼', days: 15, rewardGold: 240, rewardFame: 28, type: 'debate', difficulty: 62, desc: '两大商行因货款争执不下，以理服人平息纷争。' },
    { id: 'b_doctor',  name: '乡野义诊', days: 16, rewardGold: 160, rewardFame: 42, type: 'skill',  skill: 'medicine', desc: '疫气初起，赴乡野施药救人，广积善名。' },
    { id: 'b_letter',  name: '密函急递', days: 25, rewardGold: 260, rewardFame: 26, type: 'deliver', desc: '将一封火漆密函在期限内亲手送抵指定名城酒肆。' }
  ];

  const HIST_EVENTS = [
    { year: 184, month: 4,  id: 'ev_yellow',   title: '黄巾席卷八州',   body: '太平道三十六方同时起事，朝廷颁诏准许各地招募义军平乱，商路紧俏、英雄辈出！', effect: 'war_boom' },
    { year: 190, month: 6,  id: 'ev_hulao',    title: '虎牢关大战传闻', body: '关东诸侯会盟讨董，吕布独战天下豪杰，洛阳烽火冲天，各路粮草与兵器价格大涨！', effect: 'war_boom' },
    { year: 191, month: 3,  id: 'ev_changan',  title: '迁都长安风波',   body: '西凉军挟百官西迁长安，中原群雄各自扩充地盘，商路格局大变。', effect: 'trade_shift' },
    { year: 192, month: 5,  id: 'ev_bumper',   title: '江南丰稔大熟',   body: '今岁风调雨顺，江南稻麦丰收，茶丝产量大增，天下商贾竞相南下。', effect: 'harvest' },
    { year: 193, month: 9,  id: 'ev_scholars', title: '荆襄名士雅集',   body: '水镜先生司马徽于襄阳举办清谈大会，海内俊彦齐聚，此时拜访名士事半功倍！', effect: 'fame_boost' },
    { year: 195, month: 4,  id: 'ev_jiangdong',title: '小霸王横扫江东', body: '孙策借玉玺起兵，锐不可当，江东士族震动，各地豪杰纷纷思动。', effect: 'wu_boost' }
  ];

  return {
    SEASONS,
    SCENARIOS,
    SKILLS,
    SKILL_RANKS,
    CAREERS,
    FACTIONS,
    CITIES,
    ROADS,
    GOODS,
    CONSUMABLES,
    TREASURES,
    TECHNIQUES,
    PERSONALITIES,
    HEROES,
    PRESETS,
    STORY_ARCS,
    BRANCHING_EVENTS,
    LANDMARKS,
    WORKSHOPS,
    ACHIEVEMENTS,
    MISSIONS,
    BOUNTIES,
    HIST_EVENTS
  };
})();
