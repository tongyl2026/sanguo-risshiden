/* ==========================================================================
   三国立志传 · 风云录 V3.0 — 核心模拟引擎（4剧本、工坊流派、名胜古迹、骰宝、外交与16段分支剧情）
   ========================================================================== */

window.SGEngine = (() => {
  const SAVE_PREFIX = 'sg_risshiden_v1_';
  let state = null;
  const listeners = new Set();

  function emit() { listeners.forEach(fn => fn(state)); }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function rand(lo, hi) { return Math.floor(Math.random() * (hi - lo + 1)) + lo; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function formatDate(s = state) {
    return `${s.year}年${s.month}月${s.day}日`;
  }

  function getSeason(s = state) {
    return SGData.SEASONS[Math.floor((s.month - 1) / 3)];
  }

  function getAbsMonth(s = state) {
    return s.year * 12 + s.month;
  }

  function addLog(text, major = false) {
    if (!state) return;
    state.logs.unshift({
      date: `${state.year}.${state.month}.${state.day}`,
      text,
      major
    });
    if (state.logs.length > 80) state.logs.length = 80;
  }

  function getTreasureById(tid, s = state) {
    if (!tid) return null;
    return SGData.TREASURES.find(x => x.id === tid) || (s && s.customTreasures && s.customTreasures[tid]) || null;
  }

  function hasLandmark(id, s = state) {
    return !!(s && s.player && Array.isArray(s.player.landmarks) && s.player.landmarks.includes(id));
  }

  function addFame(amount) {
    if (!state || !amount) return 0;
    const real = Math.round(amount * (hasLandmark('lm_taishan') ? 1.2 : 1.0));
    state.player.fame += real;
    return real;
  }

  function getCombatInitBonuses() {
    return {
      duelSpirit: hasLandmark('lm_hulao') ? 45 : 30,
      debateSpirit: hasLandmark('lm_longzhong') ? 45 : 30,
      battlePts: hasLandmark('lm_chibi') ? 55 : 40
    };
  }

  // 兼容旧版存档：补全 V2.0 与 V3.0 新增字段
  function ensureV2Fields(s) {
    if (!s || !s.player) return s;
    const p = s.player;
    if (!s.scenarioId) s.scenarioId = 'sc_190';
    if (!Array.isArray(s.triggeredBranchEvents)) s.triggeredBranchEvents = [];
    if (s.pendingStoryEvent === undefined) s.pendingStoryEvent = null;
    if (!s.tournamentDoneYear) s.tournamentDoneYear = { duel: 0, debate: 0 };
    if (!s.customTreasures) s.customTreasures = {};
    if (!s.alliances) s.alliances = {};
    if (!s.factions.yellow) s.factions.yellow = deepClone(SGData.FACTIONS.yellow);

    if (!p.arcKey) p.arcKey = p.heroId && SGData.STORY_ARCS[p.heroId] ? p.heroId : 'custom';
    if (typeof p.arcStep !== 'number') p.arcStep = 0;
    if (!Array.isArray(p.companions)) p.companions = [];
    if (p.spouseId === undefined) p.spouseId = null;
    if (!Array.isArray(p.shops)) p.shops = [];
    if (!p.items) p.items = { jinchuang: 1, xingjun: 0, huandan: 0 };
    if (typeof p.items.huandan !== 'number') p.items.huandan = 0;
    if (!Array.isArray(p.visitedCities)) p.visitedCities = [p.city];
    if (typeof p.missionsDone !== 'number') p.missionsDone = 0;
    if (typeof p.bountiesDone !== 'number') p.bountiesDone = 0;
    if (!p.tournamentWins) p.tournamentWins = { duel: 0, debate: 0 };
    if (!Array.isArray(p.achievements)) p.achievements = [];
    if (!Array.isArray(p.badges)) p.badges = [];

    // V3.0 新增：名胜印札、自宅工坊、骰宝统计、锻造序号
    if (!Array.isArray(p.landmarks)) p.landmarks = [];
    if (p.workshop === undefined) p.workshop = null;
    if (!p.gambleStats) p.gambleStats = { wins: 0, losses: 0, netProfit: 0, streak: 0, hitBaozi: false };
    if (typeof p.craftSeq !== 'number') p.craftSeq = 1;
    if (typeof p.highestCraftGrade !== 'number') p.highestCraftGrade = 0;
    if (typeof p.madeHuandan !== 'boolean') p.madeHuandan = false;

    // 补充 V2.0/V3.0 新增名将到旧存档
    SGData.HEROES.forEach(h => {
      if (h.id !== p.heroId && !s.heroes[h.id]) {
        const clone = deepClone(h);
        clone.affinity = 12;
        clone.sworn = false;
        clone.cardCollected = false;
        clone.talkedMonth = -1;
        s.heroes[h.id] = clone;
      } else if (s.heroes[h.id] && h.romance) {
        s.heroes[h.id].romance = true;
      }
    });
    return s;
  }

  function buildInitialWorld(scenarioId = 'sc_190') {
    const sc = SGData.SCENARIOS.find(x => x.id === scenarioId) || SGData.SCENARIOS[1] || SGData.SCENARIOS[0];
    const cities = {};
    SGData.CITIES.forEach(c => {
      cities[c.id] = deepClone(c);
      if (sc.cityOverrides && sc.cityOverrides[c.id]) {
        Object.assign(cities[c.id], sc.cityOverrides[c.id]);
      }
      cities[c.id].prices = {};
      cities[c.id].stock = {};
      cities[c.id].treasures = [];
    });

    const heroes = {};
    SGData.HEROES.forEach(h => {
      heroes[h.id] = deepClone(h);
      if (sc.heroOverrides && sc.heroOverrides[h.id]) {
        Object.assign(heroes[h.id], sc.heroOverrides[h.id]);
      }
      heroes[h.id].affinity = 12;
      heroes[h.id].sworn = false;
      heroes[h.id].cardCollected = false;
      heroes[h.id].talkedMonth = -1;
    });

    const factions = deepClone(SGData.FACTIONS);
    if (scenarioId === 'sc_184') {
      factions.wu.leaderId = 'sunjian';
    } else if (scenarioId === 'sc_200' || scenarioId === 'sc_208') {
      factions.lu.name = '西凉马氏';
      factions.lu.short = '马';
      factions.lu.leaderId = 'machao';
    }
    return { sc, cities, heroes, factions };
  }

  function refreshMarkets(s) {
    const seasonIdx = Math.floor((s.month - 1) / 3);
    Object.values(s.cities).forEach(city => {
      SGData.GOODS.forEach(g => {
        let mult = 0.92 + Math.random() * 0.18;
        if (city.specialty.includes(g.id)) mult = 0.58 + Math.random() * 0.14;
        else if (city.hotBuy.includes(g.id)) mult = 1.42 + Math.random() * 0.28;
        if (seasonIdx === 3 && (g.id === 'fur' || g.id === 'wine')) mult *= 1.15;
        if (seasonIdx === 1 && (g.id === 'tea' || g.id === 'silk')) mult *= 0.92;
        if (s.globalFlags.warBoom && (g.id === 'armor' || g.id === 'horse' || g.id === 'sword')) mult *= 1.16;
        city.prices[g.id] = Math.max(30, Math.round(g.basePrice * mult));
        city.stock[g.id] = city.specialty.includes(g.id) ? rand(18, 32) : rand(4, 12);
      });
      const pool = SGData.TREASURES.filter(t => t.grade <= (city.scale >= 5 ? 5 : 4));
      const chosen = [];
      const copy = [...pool];
      for (let i = 0; i < 3 && copy.length; i++) {
        const idx = rand(0, copy.length - 1);
        chosen.push(copy.splice(idx, 1)[0].id);
      }
      city.treasures = chosen;
    });
  }

  function refreshBounties(s) {
    const list = [];
    const pool = [...SGData.BOUNTIES];
    for (let i = 0; i < 3 && pool.length; i++) {
      const b = deepClone(pool.splice(rand(0, pool.length - 1), 1)[0]);
      if (b.type === 'deliver') {
        const others = Object.values(s.cities).filter(c => c.id !== s.player.city);
        const target = pick(others);
        b.targetCity = target.id;
        b.desc = `将火漆密函在${b.days}日内亲手送抵【${target.name}】酒肆。`;
      }
      list.push(b);
    }
    s.cityBounties = list;
  }

  function createBaseState(playerConfig, scenarioId = 'sc_190') {
    const { sc, cities, heroes, factions } = buildInitialWorld(scenarioId);
    if (playerConfig.heroId && heroes[playerConfig.heroId]) {
      delete heroes[playerConfig.heroId];
    }

    // 依据剧本自动校准主角初始城池与势力（确保 184/200/208 剧本下合理落地）
    let startCity = playerConfig.city;
    let startFaction = playerConfig.faction;
    if (startFaction) {
      const ownCities = Object.values(cities).filter(c => c.faction === startFaction);
      if (ownCities.length === 0) {
        startFaction = null;
        playerConfig.career = 'ronin';
      } else if (!ownCities.some(c => c.id === startCity)) {
        startCity = ownCities[0].id;
      }
    }

    const skillXp = {};
    SGData.SKILLS.forEach(sk => { skillXp[sk.id] = 0; });

    const s = {
      version: 3,
      scenarioId: sc.id,
      year: sc.year,
      month: sc.month,
      day: 1,
      totalDays: 0,
      cities,
      heroes,
      factions,
      customTreasures: {},
      alliances: {},
      player: {
        id: 'player',
        heroId: playerConfig.heroId || null,
        arcKey: playerConfig.heroId && SGData.STORY_ARCS[playerConfig.heroId] ? playerConfig.heroId : 'custom',
        arcStep: 0,
        name: playerConfig.name,
        zi: playerConfig.zi || '无双',
        motif: playerConfig.motif || 'spear',
        career: playerConfig.career,
        faction: startFaction,
        city: startCity,
        rank: startFaction ? (playerConfig.rank || 0) : (playerConfig.rank || 0),
        hp: 100,
        maxHp: 100,
        gold: playerConfig.gold,
        merit: playerConfig.merit || 0,
        fame: playerConfig.fame || 30,
        tradeProfit: 0,
        duelWins: 0,
        debateWins: 0,
        battleWins: 0,
        missionsDone: 0,
        bountiesDone: 0,
        tournamentWins: { duel: 0, debate: 0 },
        troops: startFaction ? 350 : 0,
        stats: deepClone(playerConfig.stats),
        skills: deepClone(playerConfig.skills),
        skillXp,
        techs: [...(playerConfig.techs || ['iron_guard'])],
        cargo: {},
        treasures: ['tr_fine_wine'],
        items: { jinchuang: 1, xingjun: 0, huandan: 0 },
        equipped: { weapon: null, mount: null, book: null, art: null },
        cards: [],
        landmarks: [],
        workshop: null,
        gambleStats: { wins: 0, losses: 0, netProfit: 0, streak: 0, hitBaozi: false },
        craftSeq: 1,
        highestCraftGrade: 0,
        madeHuandan: false,
        companions: [],
        spouseId: null,
        shops: [],
        visitedCities: [startCity],
        mission: null,
        bounty: null,
        councilPending: !!startFaction,
        milestones: [],
        achievements: [],
        badges: []
      },
      globalFlags: { warBoom: sc.id !== 'sc_190' },
      triggeredEvents: [],
      triggeredBranchEvents: [],
      pendingStoryEvent: null,
      tournamentDoneYear: { duel: 0, debate: 0 },
      cityBounties: [],
      logs: []
    };

    refreshMarkets(s);
    refreshBounties(s);
    state = s;
    addLog(`【${sc.name}】${s.player.name}（字${s.player.zi}）于【${s.cities[s.player.city].name}】启程，谱写三国立志传奇！`, true);
    const arc = getCurrentArcChapter();
    if (arc) {
      addLog(`个人列传开启：${arc.chapter} — ${arc.goalText}`, false);
    }
    autoSave();
    emit();
    return state;
  }

  function newGameFromPreset(presetId, scenarioId = 'sc_190') {
    const p = SGData.PRESETS.find(x => x.id === presetId) || SGData.PRESETS[0];
    const h = SGData.HEROES.find(x => x.id === p.heroId);
    return createBaseState({
      heroId: p.heroId,
      name: h.name,
      zi: h.zi,
      motif: h.motif,
      career: p.career,
      faction: p.faction,
      city: p.city,
      rank: p.rank,
      gold: p.gold,
      merit: p.merit,
      fame: p.fame,
      stats: p.stats,
      skills: p.skills,
      techs: p.techs
    }, scenarioId);
  }

  function newGameCustom({ name, zi, origin, stats, scenarioId = 'sc_190' }) {
    const cleanName = (name || '').trim().slice(0, 4) || '林云';
    const cleanZi = (zi || '').trim().slice(0, 3) || '子昂';
    const baseSkills = { martial: 1, cavalry: 1, archery: 1, tactics: 1, farming: 1, commerce: 1, rhetoric: 1, etiquette: 1, espionage: 0, medicine: 0 };
    let career = 'ronin', faction = null, city = 'luoyang', gold = 380, rank = 0, techs = ['snake_spear', 'rally_drum'];

    if (origin === 'wei_officer') {
      career = 'officer'; faction = 'wei'; city = 'xuchang'; gold = 280;
      baseSkills.martial = 2; baseSkills.tactics = 2;
      techs = ['iron_guard', 'iron_charge'];
    } else if (origin === 'shu_officer') {
      career = 'officer'; faction = 'shu'; city = 'xiapi'; gold = 260;
      baseSkills.martial = 2; baseSkills.etiquette = 2;
      techs = ['azure_slash', 'rally_drum'];
    } else if (origin === 'merchant') {
      career = 'merchant'; faction = null; city = 'jianye'; gold = 920; rank = 1;
      baseSkills.commerce = 3; baseSkills.rhetoric = 2;
      techs = ['calm_lute', 'rally_drum'];
    } else if (origin === 'scholar') {
      career = 'scholar'; faction = null; city = 'xiangyang'; gold = 360;
      baseSkills.rhetoric = 3; baseSkills.tactics = 2;
      techs = ['ten_victories', 'fire_attack'];
    } else {
      career = 'ronin'; faction = null; city = 'luoyang'; gold = 400;
      baseSkills.martial = 2; baseSkills.cavalry = 2;
    }

    return createBaseState({
      heroId: null,
      name: cleanName,
      zi: cleanZi,
      motif: origin === 'scholar' ? 'fan' : origin === 'merchant' ? 'coin' : 'spear',
      career,
      faction,
      city,
      rank,
      gold,
      merit: faction ? 20 : 0,
      fame: 45,
      stats,
      skills: baseSkills,
      techs
    }, scenarioId);
  }

  function getEffectiveStats(p = state.player) {
    const out = { ...p.stats };
    Object.values(p.equipped).forEach(tid => {
      if (!tid) return;
      const tr = getTreasureById(tid);
      if (!tr || !tr.stat) return;
      Object.entries(tr.stat).forEach(([k, v]) => { out[k] = Math.min(100, (out[k] || 50) + v); });
    });
    // 配偶同心加成
    if (p.spouseId && state?.heroes[p.spouseId]) {
      out.charm = Math.min(100, out.charm + 3);
      out.lead = Math.min(100, out.lead + 2);
    }
    return out;
  }

  function getRankInfo(p = state.player) {
    const c = SGData.CAREERS[p.career];
    return c.ranks[clamp(p.rank, 0, c.ranks.length - 1)];
  }

  function getMaxCargo(p = state.player) {
    const merchBonus = p.career === 'merchant' ? (p.rank + 1) * 10 : 0;
    const shopBonus = (p.shops?.length || 0) * 6;
    return 14 + (p.skills.commerce || 0) * 6 + merchBonus + shopBonus;
  }

  function getUsedCargo(p = state.player) {
    return Object.values(p.cargo).reduce((sum, item) => sum + item.qty, 0);
  }

  function getNeighbors(cityId) {
    const res = [];
    SGData.ROADS.forEach(([a, b, days]) => {
      if (a === cityId) res.push({ id: b, days });
      else if (b === cityId) res.push({ id: a, days });
    });
    return res;
  }

  function getTravelSpeedBonus() {
    const p = state.player;
    let bonus = (p.skills.cavalry || 0) * 0.1;
    if (p.equipped.mount === 'tr_chitu') bonus += 0.35;
    else if (p.equipped.mount === 'tr_dilu') bonus += 0.22;
    else if (p.equipped.mount) bonus += 0.12;
    if (hasLandmark('lm_jianchi')) bonus += 0.12;
    return Math.min(0.62, bonus);
  }

  function findPath(fromId, toId) {
    if (fromId === toId) return { path: [fromId], days: 0 };
    const dist = {};
    const prev = {};
    const visited = new Set();
    Object.keys(state.cities).forEach(id => { dist[id] = Infinity; });
    dist[fromId] = 0;

    while (true) {
      let cur = null, best = Infinity;
      for (const id of Object.keys(dist)) {
        if (!visited.has(id) && dist[id] < best) { best = dist[id]; cur = id; }
      }
      if (!cur || cur === toId) break;
      visited.add(cur);
      getNeighbors(cur).forEach(nb => {
        const d = dist[cur] + nb.days;
        if (d < dist[nb.id]) { dist[nb.id] = d; prev[nb.id] = cur; }
      });
    }

    if (dist[toId] === Infinity) return null;
    const path = [];
    let cur = toId;
    while (cur) { path.unshift(cur); cur = prev[cur]; }
    const speedBonus = getTravelSpeedBonus();
    const realDays = Math.max(1, Math.round(dist[toId] * (1 - speedBonus)));
    return { path, days: realDays };
  }

  /* ========================================================================
     V2.0 主角个人列传目标检查与领奖
     ======================================================================== */
  function evalGoalAtom(atom) {
    const p = state.player;
    switch (atom.kind) {
      case 'skill':         return (p.skills[atom.id] || 0) >= atom.val;
      case 'missionsDone':  return (p.missionsDone || 0) >= atom.val;
      case 'bountiesDone':  return (p.bountiesDone || 0) >= atom.val;
      case 'battleWins':    return p.battleWins >= atom.val;
      case 'duelWins':      return p.duelWins >= atom.val;
      case 'debateWins':    return p.debateWins >= atom.val;
      case 'rank':          return p.career === 'officer' && p.rank >= atom.val;
      case 'scholarMax':    return p.career === 'scholar' && p.rank >= 3;
      case 'cards':         return p.cards.length >= atom.val;
      case 'visitedCities': return (p.visitedCities?.length || 1) >= atom.val;
      case 'friends45':     return Object.values(state.heroes).filter(h => h.affinity >= 45).length >= atom.val;
      case 'tradeProfit':   return p.tradeProfit >= atom.val;
      case 'shops':         return (p.shops?.length || 0) >= atom.val;
      case 'gold':          return p.gold >= atom.val;
      case 'fame':          return p.fame >= atom.val;
      case 'isLord':        return p.faction === 'player' && p.rank === 8;
      case 'companions':    return (p.companions?.length || 0) >= atom.val;
      case 'married':       return !!p.spouseId;
      default:              return false;
    }
  }

  function getCurrentArcChapter() {
    if (!state) return null;
    const p = state.player;
    const chapters = SGData.STORY_ARCS[p.arcKey] || SGData.STORY_ARCS.custom;
    if (p.arcStep >= chapters.length) return null;
    const ch = chapters[p.arcStep];
    const ready = ch.goal.type === 'or'
      ? ch.goal.items.some(evalGoalAtom)
      : ch.goal.items.every(evalGoalAtom);
    return { ...ch, stepIdx: p.arcStep, totalSteps: chapters.length, ready };
  }

  function claimArcChapter() {
    const ch = getCurrentArcChapter();
    if (!ch || !ch.ready) return { ok: false, msg: '本章列传条件尚未达成' };
    const p = state.player;
    const rw = ch.reward || {};
    if (rw.stat) {
      Object.entries(rw.stat).forEach(([k, v]) => { p.stats[k] = Math.min(100, (p.stats[k] || 50) + v); });
    }
    if (rw.merit) p.merit += rw.merit;
    if (rw.gold) p.gold += rw.gold;
    if (rw.fame) addFame(rw.fame);
    if (rw.maxHp) { p.maxHp += rw.maxHp; p.hp = p.maxHp; }
    if (rw.treasure) p.treasures.push(rw.treasure);
    if (rw.tech && !p.techs.includes(rw.tech)) p.techs.push(rw.tech);
    if (rw.item) p.items[rw.item.id] = (p.items[rw.item.id] || 0) + rw.item.qty;
    if (rw.badge && !p.badges.includes(rw.badge)) p.badges.push(rw.badge);

    p.arcStep += 1;
    addLog(`【列传达成 · ${ch.chapter}】${rw.storyText}`, true);
    checkCareerPromotion();
    checkAchievements();
    SGAudio.fanfare();
    autoSave();
    emit();
    return { ok: true, chapter: ch.chapter, storyText: rw.storyText, rewardText: ch.rewardText };
  }

  /* ========================================================================
     V2.0 互动式历史分支剧情事件检测与抉择执行
     ======================================================================== */
  function maybeQueueBranchEvent() {
    if (state.pendingStoryEvent) return;
    const elig = SGData.BRANCHING_EVENTS.filter(ev =>
      !state.triggeredBranchEvents.includes(ev.id) &&
      (state.year > ev.minYear || (state.year === ev.minYear && state.month >= ev.minMonth)) &&
      state.year <= ev.maxYear
    );
    if (!elig.length) return;
    // 每月 65% 触发一个未触发的时代大事件，让剧情节奏紧凑过瘾
    if (Math.random() < 0.68) {
      const ev = elig[0];
      state.triggeredBranchEvents.push(ev.id);
      state.pendingStoryEvent = ev.id;
    }
  }

  function triggerRandomStoryEvent() {
    const unseen = SGData.BRANCHING_EVENTS.filter(ev => !state.triggeredBranchEvents.includes(ev.id));
    if (!unseen.length) return null;
    const eraMatch = unseen.filter(ev => state.year >= ev.minYear && state.year <= ev.maxYear);
    const ev = eraMatch.length ? eraMatch[0] : unseen[0];
    state.triggeredBranchEvents.push(ev.id);
    state.pendingStoryEvent = ev.id;
    autoSave();
    emit();
    return ev;
  }

  function boostHero(heroId, delta) {
    if (state?.player && heroId === state.player.heroId && delta > 0) {
      addFame(Math.max(5, Math.round(delta / 2)));
      return;
    }
    const h = state.heroes[heroId];
    if (!h) return;
    h.affinity = clamp(h.affinity + delta, 0, 100);
    checkHeroCardUnlock(h);
  }

  function resolveBranchingChoice(effectId) {
    const p = state.player;
    state.pendingStoryEvent = null;
    let msg = '';
    let launch = null;

    switch (effectId) {
      case 'hulao_duel':
        launch = {
          type: 'duel', enemyName: '虎牢关先锋·华雄', enemyWar: 82, enemySkill: 3,
          onWin: () => { p.duelWins += 1; addFame(55); p.gold += 240; gainSkillXp('martial', 70); addLog('虎牢关前力斩先锋，威震关东诸侯！（名望+55，钱+240）', true); },
          onLose: () => { p.hp = Math.max(15, p.hp - 20); gainSkillXp('martial', 35); addLog('虎牢关交锋虽败犹荣，武艺精进！', false); }
        };
        break;
      case 'hulao_trade':
        if (p.gold < 200) { msg = '盘缠不足 200 贯，只得改以口才套得商情（算术经验+40）。'; gainSkillXp('commerce', 40); }
        else {
          p.gold -= 200;
          const prev = p.cargo.armor || { qty: 0, avgCost: 0 };
          const nextQty = prev.qty + 4;
          p.cargo.armor = { qty: nextQty, avgCost: Math.round((prev.qty * prev.avgCost + 200) / nextQty) };
          msg = '趁乱仅以 200 贯吃下 4 副【精铁札甲】，速去热销城池暴利转卖吧！';
          SGAudio.coin();
        }
        break;
      case 'hulao_plan':
        boostHero('caocao', 18); boostHero('liubei', 18);
        p.stats.int = Math.min(100, p.stats.int + 2); addFame(30);
        msg = '奇谋书信深获曹操、刘备赞赏！（二人亲密+18、智谋+2、名望+30）';
        break;

      case 'lianhuan_help':
        boostHero('diaochan', 30); boostHero('lubu', 15);
        p.treasures.push('tr_phoenix_pin'); addFame(45);
        if (state.cities.luoyang) state.cities.luoyang.troops = Math.max(4500, state.cities.luoyang.troops - 2200);
        msg = '连环计暗渡成功！貂蝉感激涕零（亲密+30），赠你【金丝凤头钗】，西凉军内乱损兵！';
        break;
      case 'lianhuan_loot':
        p.treasures.push('tr_shiji'); gainSkillXp('espionage', 55);
        msg = '趁乱潜入宫阙抢救出孤本【太史公书抄本】，谍报经验+55！';
        break;
      case 'lianhuan_safe':
        p.hp = p.maxHp; p.gold += 120;
        msg = '冷眼静观长安变局，顺手料理些许杂务，体力全满、得钱 120 贯。';
        break;

      case 'shuijing_debate':
        launch = {
          type: 'debate', enemyName: '水镜门下名士', enemyInt: 78, enemySkill: 3, topic: '三分天下大势',
          onWin: () => { p.debateWins += 1; boostHero('zhugeliang', 22); boostHero('pangtong', 22); boostHero('simahui', 20); gainSkillXp('rhetoric', 75); addFame(60); addLog('水镜庄舌战折服众彦，卧龙凤雏皆引为知己！', true); },
          onLose: () => { boostHero('simahui', 10); gainSkillXp('rhetoric', 35); addLog('水镜庄论道受益良多，辩才精进！', false); }
        };
        break;
      case 'shuijing_study':
        gainSkillXp('tactics', 75); boostHero('zhugeliang', 14); boostHero('simahui', 14);
        msg = '虚心请益用兵之道，兵法经验+75，诸葛亮与司马徽好感大增！';
        break;
      case 'shuijing_feast':
        if (p.gold >= 150) p.gold -= 150;
        ['zhugeliang', 'pangtong', 'simahui', 'huangyueying', 'liubiao'].forEach(id => boostHero(id, 18));
        addFame(45);
        msg = '高朋满座、杯酒言欢！荆襄众名士皆对你赞不绝口（亲密+18，名望+45）！';
        break;

      case 'huatuo_assist':
        p.maxHp += 15; p.hp = p.maxHp; gainSkillXp('medicine', 75); boostHero('huatuo', 25);
        advanceDays(3);
        msg = '得华佗指点五禽戏与药理，体力上限永久+15！医术大进，华佗亲密+25！';
        break;
      case 'huatuo_buy':
        if (p.gold >= 120) {
          p.gold -= 120;
          p.items.xingjun = (p.items.xingjun || 0) + 2;
          p.items.jinchuang = (p.items.jinchuang || 0) + 2;
          msg = '购得【青囊行军散×2】与【秘传金疮药×2】，随时可于行囊中使用！';
        } else {
          p.items.jinchuang = (p.items.jinchuang || 0) + 1;
          msg = '钱财略紧，华佗仁心免费相赠【秘传金疮药×1】！';
        }
        break;
      case 'huatuo_gift':
        p.gold = Math.max(0, p.gold - 60); addFame(35); boostHero('huatuo', 15);
        msg = '慷慨解囊助神医济世，名望+35，华佗亲密+15！';
        break;

      case 'guandu_wei':
        ['caocao', 'guojia', 'xunyu'].forEach(id => boostHero(id, 20));
        p.gold += 420; addFame(40);
        if (state.cities.xuchang) state.cities.xuchang.troops = Math.min(28000, state.cities.xuchang.troops + 2200);
        msg = '曹操大喜过望，奇袭乌巢大捷！赏你 420 贯，曹营重臣亲密+20！';
        break;
      case 'guandu_yuan':
        ['yuanshao', 'zhanghe', 'yanliang'].forEach(id => boostHero(id, 20));
        p.gold += 420; addFame(40);
        if (state.cities.yecheng) state.cities.yecheng.troops = Math.min(28000, state.cities.yecheng.troops + 2200);
        msg = '袁绍闻警增防乌巢，击退偷袭！赏你 420 贯，河北诸将亲密+20！';
        break;
      case 'guandu_raid':
        launch = {
          type: 'duel', enemyName: '乌巢守将·淳于琼', enemyWar: 74, enemySkill: 2,
          onWin: () => { p.gold += 680; addFame(50); p.duelWins += 1; addLog('趁夜奇袭乌巢粮仓，豪夺 680 贯军资扬长而去！', true); },
          onLose: () => { p.hp = Math.max(15, p.hp - 25); addLog('夜袭遇阻，只得悄然撤退。', false); }
        };
        break;

      case 'chitu_buy':
        if (p.gold < 750) { msg = '资金不足 750 贯，惜与神驹失之交臂！'; }
        else { p.gold -= 750; p.treasures.push('tr_dilu'); msg = '以 750 贯捡漏买下绝世名马【的卢】！快去人物行囊装备吧！'; SGAudio.fanfare(); }
        break;
      case 'chitu_debate':
        launch = {
          type: 'debate', enemyName: '西域精明马商', enemyInt: 74, enemySkill: 2, topic: '宝马估价',
          onWin: () => {
            p.debateWins += 1;
            if (p.gold >= 380) { p.gold -= 380; p.treasures.push('tr_dilu'); addLog('舌战压服西域马商，仅花 380 贯喜提【的卢名马】！', true); }
            else { p.gold += 260; addLog('舌战折服马商，获赠 260 贯谢仪！', true); }
          },
          onLose: () => { addLog('马商寸步不让，未能压价成功。', false); }
        };
        break;
      case 'chitu_duel':
        launch = {
          type: 'duel', enemyName: '马市豪强护卫', enemyWar: 76, enemySkill: 2,
          onWin: () => { p.duelWins += 1; p.gold += 350; addFame(40); addLog('马市比武夺魁，赢得 350 贯彩头与名望+40！', true); },
          onLose: () => { p.hp = Math.max(15, p.hp - 20); addLog('马市比武惜败。', false); }
        };
        break;

      case 'chibi_fire':
        if (!p.techs.includes('fire_attack')) p.techs.push('fire_attack');
        boostHero('zhouyu', 22); boostHero('zhugeliang', 22); addFame(60);
        msg = '妙策惊艳大帐！习得合战战法【连环火计】，周瑜与诸葛亮亲密+22！';
        SGAudio.fanfare();
        break;
      case 'chibi_profit':
        p.gold += 580; boostHero('caocao', 15);
        msg = '大发战时商财，净赚 580 贯！曹操亦赏识你的商才（亲密+15）。';
        SGAudio.coin();
        break;
      case 'chibi_raid':
        launch = {
          type: 'duel', enemyName: '北军水寨校尉', enemyWar: 78, enemySkill: 2,
          onWin: () => { p.duelWins += 1; p.stats.war = Math.min(100, p.stats.war + 3); boostHero('ganning', 25); addFame(45); addLog('随甘宁百骑劫营大胜，武勇+3，甘宁结为挚友！', true); },
          onLose: () => { p.hp = Math.max(15, p.hp - 20); addLog('夜袭水寨遭围，奋力突围而返。', false); }
        };
        break;

      case 'zuoci_war':
        p.stats.war = Math.min(100, p.stats.war + 4); p.maxHp += 10; p.hp = p.maxHp;
        msg = '服下仙人丹露，顿觉气血充盈：武勇+4、体力上限+10！';
        SGAudio.fanfare();
        break;
      case 'zuoci_int':
        p.stats.int = Math.min(100, p.stats.int + 4); p.stats.pol = Math.min(100, p.stats.pol + 3); gainSkillXp('tactics', 65);
        msg = '醍醐灌顶！智谋+4、政务+3、兵法经验+65！';
        SGAudio.fanfare();
        break;
      case 'zuoci_gold':
        p.gold += 500; gainSkillXp('commerce', 65);
        msg = '左慈拂袖一笑，道出南北奇货玄机，获利 500 贯、算术经验+65！';
        SGAudio.coin();
        break;

      // V3.0 新增 8 段经典三国分支剧情抉择
      case 'taoyuan_drink':
        ['liubei', 'guanyu', 'zhangfei'].forEach(id => boostHero(id, 22));
        addFame(40);
        msg = '桃林之下把酒言欢，刘关张皆引你为志同道合之友！（三人亲密+22、名望+40）';
        SGAudio.fanfare();
        break;
      case 'taoyuan_fund':
        if (p.gold < 200) {
          ['liubei', 'guanyu', 'zhangfei'].forEach(id => boostHero(id, 14));
          msg = '囊中尚不足 200 贯，刘备笑言心意已领，反邀你畅饮（三人亲密+14）！';
        } else {
          p.gold -= 200;
          ['liubei', 'guanyu', 'zhangfei'].forEach(id => boostHero(id, 30));
          p.treasures.push('tr_bronze_sword');
          addFame(55);
          msg = '散财助义军！刘关张大为感佩（亲密+30），关羽解佩相赠【百炼环首刀】！';
          SGAudio.fanfare();
        }
        break;
      case 'taoyuan_duel':
        launch = {
          type: 'duel', enemyName: '燕人·张飞', enemyWar: 84, enemySkill: 3,
          onWin: () => { p.duelWins += 1; p.stats.war = Math.min(100, p.stats.war + 3); p.gold += 300; boostHero('zhangfei', 25); addLog('桃园切磋竟胜张翼德！武勇+3，张飞哈哈大笑赠礼 300 贯！', true); },
          onLose: () => { boostHero('zhangfei', 14); gainSkillXp('martial', 45); addLog('与张飞酣战数十合虽败犹荣，张飞赞你乃真汉子（亲密+14）！', false); }
        };
        break;

      case 'qiandao_help':
        boostHero('caocao', 28); p.gold += 360; addFame(45);
        msg = '你以暗道相引助曹操化险为夷！曹操抱拳重谢 360 贯（亲密+28、名望+45）！';
        SGAudio.fanfare();
        break;
      case 'qiandao_debate':
        launch = {
          type: 'debate', enemyName: '西凉谋主·李儒', enemyInt: 80, enemySkill: 3, topic: '相府献刀案',
          onWin: () => { p.debateWins += 1; p.stats.int = Math.min(100, p.stats.int + 3); gainSkillXp('espionage', 65); addFame(55); addLog('舌战李儒成功误导西凉追兵，智谋+3、谍报经验+65！', true); },
          onLose: () => { gainSkillXp('rhetoric', 35); addLog('李儒老谋深算，你急中生智脱身而出。', false); }
        };
        break;
      case 'qiandao_sell':
        boostHero('dongzhuo', 22); boostHero('jiaxu', 22); p.gold += 460;
        msg = '西凉府赏你黄金 460 贯，董卓与贾诩皆刮目相看（亲密+22）！';
        SGAudio.coin();
        break;

      case 'sangu_listen':
        boostHero('zhugeliang', 24); boostHero('liubei', 24);
        p.stats.int = Math.min(100, p.stats.int + 3); gainSkillXp('tactics', 65);
        msg = '雪夜聆听千古《隆中对》，豁然开朗！智谋+3、兵法+65、诸葛亮与刘备亲密+24！';
        SGAudio.fanfare();
        break;
      case 'sangu_debate':
        launch = {
          type: 'debate', enemyName: '卧龙岗高士', enemyInt: 82, enemySkill: 3, topic: '隆中对策',
          onWin: () => { p.debateWins += 1; p.treasures.push('tr_art_war'); addFame(50); addLog('草庐对弈论道大胜，获赠孤本【孙子兵法竹简】与名望+50！', true); },
          onLose: () => { gainSkillXp('rhetoric', 45); addLog('虽略逊一筹，仍得卧龙门下高士点拨（辩才+45）。', false); }
        };
        break;
      case 'sangu_yueying':
        boostHero('huangyueying', 30); gainSkillXp('commerce', 55); gainSkillXp('farming', 55);
        msg = '黄月英展露木牛流马精巧图谱！黄月英亲密+30，算术与开垦经验各+55！';
        SGAudio.fanfare();
        break;

      case 'changban_fight':
        launch = {
          type: 'duel', enemyName: '曹营猛将·夏侯恩', enemyWar: 80, enemySkill: 3,
          onWin: () => {
            p.duelWins += 1; p.stats.war = Math.min(100, p.stats.war + 4);
            if (!p.techs.includes('seven_entries')) p.techs.push('seven_entries');
            boostHero('zhaoyun', 28); addFame(60);
            addLog('长坂坡杀出重围！武勇+4、习得绝技【七进七出】，赵云引为生死之交！', true);
          },
          onLose: () => { p.hp = Math.max(15, p.hp - 20); boostHero('zhaoyun', 12); addLog('曹军铁骑如潮，你拼力突围而出。', false); }
        };
        break;
      case 'changban_bridge':
        boostHero('zhangfei', 25); gainSkillXp('tactics', 70); addFame(50);
        msg = '树梢系枝扬起漫天尘土，疑兵之计惊退强敌！兵法+70、张飞亲密+25！';
        SGAudio.fanfare();
        break;
      case 'changban_escort':
        p.gold += 480; addFame(65);
        msg = '护送数百百姓商队平安渡江，获感恩谢银 480 贯、仁名远播（名望+65）！';
        SGAudio.coin();
        break;

      case 'ganlu_charm':
        ['sunshangxiang', 'daqiao', 'xiaoqiao'].forEach(id => boostHero(id, 22));
        p.stats.charm = Math.min(100, p.stats.charm + 3); addFame(45);
        msg = '甘露华筵诗礼惊艳满座，吴国太赞不绝口！江东红颜亲密+22、魅力+3！';
        SGAudio.fanfare();
        break;
      case 'ganlu_duel':
        launch = {
          type: 'duel', enemyName: '江东枭姬·孙尚香', enemyWar: 83, enemySkill: 3,
          onWin: () => { p.duelWins += 1; boostHero('sunshangxiang', 32); gainSkillXp('archery', 75); addLog('与孙尚香较技胜出，郡主美目流彩（亲密+32、弓术+75）！', true); },
          onLose: () => { boostHero('sunshangxiang', 16); gainSkillXp('archery', 40); addLog('孙尚香剑法迅捷，笑称下次再战（亲密+16）。', false); }
        };
        break;
      case 'ganlu_trade':
        p.gold += 520; p.tradeProfit += 520; boostHero('lusu', 22); gainSkillXp('commerce', 60);
        msg = '促成江东荆襄大宗商路，净赚佣利 520 贯、鲁肃亲密+22！';
        SGAudio.coin();
        break;

      case 'dandao_guan':
        boostHero('guanyu', 28);
        if (!p.techs.includes('single_blade')) p.techs.push('single_blade');
        addFame(65);
        msg = '随关羽昂首出江亭，江东伏兵无敢近者！习得单挑绝技【单刀赴会】，关羽亲密+28！';
        SGAudio.fanfare();
        break;
      case 'dandao_lusu':
        launch = {
          type: 'debate', enemyName: '荆州幕僚', enemyInt: 81, enemySkill: 3, topic: '荆州归属',
          onWin: () => { p.debateWins += 1; boostHero('lusu', 25); boostHero('zhouyu', 25); p.gold += 450; addLog('江亭据理力争赢得满堂喝彩！鲁肃周瑜亲密+25，赏钱 450 贯！', true); },
          onLose: () => { boostHero('lusu', 10); gainSkillXp('rhetoric', 40); addLog('双方各执一词，宴席不欢而散。', false); }
        };
        break;
      case 'dandao_peace':
        Object.values(state.heroes).filter(h => h.city === p.city).forEach(h => boostHero(h.id, 15));
        gainSkillXp('etiquette', 70); addFame(40);
        msg = '居中折冲化解剑拔弩张之势！本城名将全员亲密+15、礼法+70！';
        SGAudio.fanfare();
        break;

      case 'nanman_debate':
        launch = {
          type: 'debate', enemyName: '南蛮王·孟获', enemyInt: 76, enemySkill: 2, topic: '南中教化与互市',
          onWin: () => { p.debateWins += 1; p.stats.lead = Math.min(100, p.stats.lead + 3); addFame(75); p.gold += 500; addLog('以德服人折服蛮王孟获！统率+3、名望+75、赏钱 500 贯！', true); },
          onLose: () => { gainSkillXp('rhetoric', 38); addLog('蛮使性情倔强，未能一次说服。', false); }
        };
        break;
      case 'nanman_herb':
        if (p.gold < 180) {
          p.items.jinchuang = (p.items.jinchuang || 0) + 1;
          msg = '盘缠不足 180 贯，蛮商改赠你一瓶【秘传金疮药】。';
        } else {
          p.gold -= 180;
          p.items.huandan = (p.items.huandan || 0) + 1;
          const prev = p.cargo.herb || { qty: 0, avgCost: 0 };
          const nextQ = prev.qty + 4;
          p.cargo.herb = { qty: nextQ, avgCost: Math.round((prev.qty * prev.avgCost + 180) / nextQ) };
          msg = '换得南疆秘药【九转还魂丹×1】与【云梦药材×4】！';
          SGAudio.fanfare();
        }
        break;
      case 'nanman_teach':
        if (p.gold >= 100) p.gold -= 100;
        p.stats.charm = Math.min(100, p.stats.charm + 4); gainSkillXp('farming', 75); addFame(55);
        msg = '赠以铁犁农具教化南中！魅力+4、开垦经验+75、仁德传遍西南！';
        SGAudio.fanfare();
        break;

      case 'taiping_thunder':
        if (!p.techs.includes('taiping_art')) p.techs.push('taiping_art');
        p.stats.int = Math.min(100, p.stats.int + 3); addFame(50);
        msg = '顿悟《太平要术》玄机！习得合战奇术【太平天雷】，智谋+3！';
        SGAudio.fanfare();
        break;
      case 'taiping_heal':
        gainSkillXp('medicine', 75);
        p.items.xingjun = (p.items.xingjun || 0) + 2;
        p.maxHp += 10; p.hp = p.maxHp;
        msg = '得南华济世医方！体力上限永久+10，获【青囊行军散×2】，医术大进！';
        SGAudio.fanfare();
        break;
      case 'taiping_mortal':
        ['lead', 'war', 'int', 'pol', 'charm'].forEach(k => { p.stats[k] = Math.min(100, p.stats[k] + 2); });
        addFame(45);
        msg = '南华老仙抚掌大笑：“不迷鬼神而敬苍生，真英雄也！”全属性+2、名望+45！';
        SGAudio.fanfare();
        break;
    }

    if (msg) addLog(`【奇遇抉择】${msg}`, true);
    checkCareerPromotion();
    checkAchievements();
    autoSave();
    emit();
    return { ok: true, msg, launch };
  }

  /* ========================================================================
     V2.0 随行副将 / 结缘联姻 / 商栈投资 / 消耗品 / 年度演武清谈大会
     ======================================================================== */
  function toggleCompanion(heroId) {
    const p = state.player;
    const h = state.heroes[heroId];
    if (!h) return { ok: false, msg: '人物不存在' };
    const idx = p.companions.indexOf(heroId);
    if (idx !== -1) {
      p.companions.splice(idx, 1);
      addLog(`【${h.name}】暂别同行，留驻【${state.cities[p.city].name}】。`, false);
      SGAudio.click();
      autoSave(); emit();
      return { ok: true, msg: `已请${h.name}暂歇离队。` };
    }
    if (h.affinity < 75 && !h.sworn && p.spouseId !== heroId) {
      return { ok: false, msg: '需亲密度达到 75（或结拜/联姻）方可邀请作为随行副将！' };
    }
    if (p.companions.length >= 2) {
      return { ok: false, msg: '最多同时率领 2 位随行副将，请先辞退一位！' };
    }
    p.companions.push(heroId);
    h.city = p.city;
    addLog(`【名将相随】${h.name}（字${h.zi}）正式成为你的随行副将！合战时将亲自率部出阵！`, true);
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, msg: `${h.name}抱拳道：“愿随君左右，共赴沙场！”` };
  }

  function proposeMarriage(heroId) {
    const p = state.player;
    const h = state.heroes[heroId];
    if (!h || !h.romance) return { ok: false, msg: '对方不可结缘' };
    if (p.spouseId) return { ok: false, msg: '你已有结发伴侣，不可负心！' };
    if (h.affinity < 85) return { ok: false, msg: '需亲密度达到 85 方可提亲定情！' };
    p.spouseId = heroId;
    h.affinity = 100;
    h.city = p.city;
    checkHeroCardUnlock(h);
    addFame(60);
    addLog(`【佳偶天成】你与【${h.name}】喜结连理！从此宅邸休养仅需2日，且常赠灵药助你修行！`, true);
    checkCareerPromotion();
    checkAchievements();
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, msg: `${h.name}含羞颔首：“愿执子之手，共度乱世春秋。”（魅力+3，统率+2！）` };
  }

  function buyShop(cityId = state.player.city) {
    const p = state.player;
    const city = state.cities[cityId];
    if (!city) return { ok: false, msg: '城池无效' };
    if (p.shops.includes(cityId)) return { ok: false, msg: '此城已有你的商栈！' };
    if (p.shops.length >= 4) return { ok: false, msg: '最多在 4 座名城开设分号商栈！' };
    const cost = (p.skills.commerce || 0) >= 3 ? 500 : 600;
    if (p.gold < cost) return { ok: false, msg: `购置商栈需 ${cost} 贯本金！` };
    p.gold -= cost;
    p.shops.push(cityId);
    addFame(30);
    addLog(`【商栈开业】于【${city.name}】购置旺铺！每月坐享分红，且本城跑商享买九折/卖加成！`, true);
    checkCareerPromotion();
    checkAchievements();
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, msg: `${city.name}商栈隆重开业！载货上限+6，每月自动分红！` };
  }

  function buyConsumable(itemId) {
    const p = state.player;
    const it = SGData.CONSUMABLES[itemId];
    if (!it || it.shopHidden) return { ok: false, msg: '此秘药不可市集购得，仅可于青囊医馆炼制或奇遇获得！' };
    if (p.gold < it.price) return { ok: false, msg: `钱财不足 ${it.price} 贯！` };
    p.gold -= it.price;
    p.items[itemId] = (p.items[itemId] || 0) + 1;
    SGAudio.coin();
    autoSave(); emit();
    return { ok: true, msg: `购得【${it.name}】×1` };
  }

  function useConsumable(itemId) {
    const p = state.player;
    const it = SGData.CONSUMABLES[itemId];
    if (!it || !(p.items[itemId] > 0)) return { ok: false, msg: '存货不足' };
    if (!it.permHp && p.hp >= p.maxHp) return { ok: false, msg: '当前体力已满，无需服药！' };
    p.items[itemId] -= 1;
    let extra = '';
    if (it.permHp) {
      p.maxHp += it.permHp;
      p.hp = p.maxHp;
      const statKeys = ['lead', 'war', 'int', 'pol', 'charm'];
      const statNames = { lead: '统率', war: '武勇', int: '智谋', pol: '政务', charm: '魅力' };
      const upgradable = statKeys.filter(k => (p.stats[k] || 60) < 100);
      if (upgradable.length) {
        const chosen = pick(upgradable);
        p.stats[chosen] = Math.min(100, (p.stats[chosen] || 60) + (it.permStat || 1));
        extra = `体力上限永久+${it.permHp}，基础${statNames[chosen]}+${it.permStat || 1}！`;
      } else {
        const fg = addFame(30);
        extra = `体力上限永久+${it.permHp}，五维已臻化境，名望+${fg}！`;
      }
      addLog(`【仙丹奇效】服下【${it.name}】，${extra}`, true);
      SGAudio.fanfare();
    } else {
      p.hp = clamp(p.hp + it.hp, 0, p.maxHp);
      SGAudio.debateHit();
    }
    autoSave(); emit();
    return { ok: true, msg: extra ? `服下【${it.name}】！${extra}` : `服下【${it.name}】，瞬间恢复体力至 ${p.hp}/${p.maxHp}！` };
  }

  /* ========================================================================
     V3.0 名胜古迹游历 / 自宅工坊（锻冶/流派踢馆/茶室/医馆）/ 酒肆骰宝 / 诸侯外交
     ======================================================================== */
  function exploreLandmark(landmarkId) {
    const p = state.player;
    const lm = SGData.LANDMARKS.find(x => x.id === landmarkId);
    if (!lm) return { ok: false, msg: '名胜不存在' };
    if (p.city !== lm.cityId) return { ok: false, msg: `需先抵达【${state.cities[lm.cityId]?.name || ''}】方可游历此名胜！` };
    if (p.landmarks.includes(landmarkId)) return { ok: false, msg: '此名胜印札已收入囊中！' };
    if (p.hp < 12) return { ok: false, msg: '体力不足 12，请先休整或服药！' };

    p.hp = Math.max(1, p.hp - 12);
    p.landmarks.push(landmarkId);
    const fameGain = addFame(35);

    if (lm.perkKey === 'debateSpirit') p.stats.int = Math.min(100, p.stats.int + 2);
    else if (lm.perkKey === 'battlePts') p.stats.lead = Math.min(100, p.stats.lead + 2);
    else if (lm.perkKey === 'duelSpirit') p.stats.war = Math.min(100, p.stats.war + 2);
    else if (lm.perkKey === 'maxHp') { p.maxHp += 15; p.hp = clamp(p.hp + 15, 0, p.maxHp); }
    else if (lm.perkKey === 'talkBonus') p.stats.charm = Math.min(100, p.stats.charm + 2);
    else if (lm.perkKey === 'tradeBonus') p.stats.pol = Math.min(100, p.stats.pol + 2);
    else if (lm.perkKey === 'fameBonus') gainSkillXp('etiquette', 50);
    else if (lm.perkKey === 'travelForge') gainSkillXp('cavalry', 50);

    addLog(`【名胜印札 · ${lm.name}】${lm.story}（名望+${fameGain}，永久被动：${lm.perkLabel}）`, true);
    advanceDays(2);
    checkAchievements();
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, landmark: lm, msg: `获赠【${lm.name}印札】！永久解锁：${lm.perkLabel}` };
  }

  function buildWorkshop(type, customName = '') {
    const p = state.player;
    const def = SGData.WORKSHOPS[type];
    if (!def) return { ok: false, msg: '工坊类型无效' };
    if (p.workshop && p.workshop.type === type) return { ok: false, msg: `宅邸早已兴建【${def.name}】！` };
    const cost = p.workshop ? 200 : def.cost;
    if (p.gold < cost) return { ok: false, msg: `兴建工坊需 ${cost} 贯本金！` };
    p.gold -= cost;
    const prevDojos = p.workshop?.conqueredDojos || [];
    const defaultName = type === 'dojo_sect' ? `${p.name}氏无双流` : `${p.name}氏${def.name}`;
    const cleanName = (customName || '').trim().slice(0, 10) || defaultName;
    p.workshop = {
      type,
      name: cleanName,
      level: 1,
      crafted: 0,
      disciples: type === 'dojo_sect' ? 4 : 0,
      sectFame: 0,
      conqueredDojos: prevDojos
    };
    addFame(25);
    addLog(`【自宅立业】于个人宅邸建成【${cleanName}】（${def.name}），开启太阁百业求道之路！`, true);
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, msg: `【${cleanName}】隆重落成！` };
  }

  function forgeWeapon() {
    const p = state.player;
    if (!p.workshop || p.workshop.type !== 'forge') return { ok: false, msg: '需先建成【神兵锻冶屋】！' };
    if (p.gold < 140) return { ok: false, msg: '购置精铁与炭火需 140 贯！' };
    if (p.hp < 20) return { ok: false, msg: '体力不足 20，请先休养或服药！' };
    p.gold -= 140;
    p.hp = Math.max(1, p.hp - 20);

    const eff = getEffectiveStats();
    const roll = rand(1, 100) + (p.skills.martial || 0) * 8 + Math.round(eff.pol * 0.25) + (hasLandmark('lm_jianchi') ? 16 : 0) + Math.min(20, p.workshop.crafted * 4);
    let grade = 2, prefixPool = ['精钢', '百炼', '寒铁', '镇军'], warBonus = rand(4, 6), extraStat = {}, price = 290;
    if (roll >= 122) {
      grade = 5; prefixPool = ['真龙', '太阿', '干将', '破军', '天问'];
      warBonus = rand(12, 15); extraStat = { lead: rand(2, 4) }; price = 1880;
    } else if (roll >= 96) {
      grade = 4; prefixPool = ['赤焰', '青冥', '霜雪', '惊鸿', '玄铁'];
      warBonus = rand(8, 11); extraStat = { charm: rand(1, 3) }; price = 1080;
    } else if (roll >= 68) {
      grade = 3; prefixPool = ['斩风', '流云', '虎啸', '青锋'];
      warBonus = rand(6, 8); price = 560;
    }
    const baseWeapon = pick(['环首刀', '长枪', '宝剑', '画戟', '战斧']);
    const id = `craft_${p.craftSeq++}`;
    const item = {
      id,
      name: `${pick(prefixPool)}·${baseWeapon}`,
      type: 'weapon',
      grade,
      price,
      stat: { war: warBonus, ...extraStat },
      crafted: true,
      desc: `${p.workshop.name}亲手锻铸的 ${grade} 品名兵，锋芒逼人！`
    };
    state.customTreasures[id] = item;
    p.treasures.push(id);
    p.workshop.crafted += 1;
    p.highestCraftGrade = Math.max(p.highestCraftGrade || 0, grade);
    gainSkillXp('martial', 25);
    gainSkillXp('commerce', 15);
    addLog(`【神兵出炉】铸成 ${grade} 品名兵【${item.name}】（武勇+${warBonus}，市估 ${price} 贯）！`, grade >= 4);
    advanceDays(4);
    checkAchievements();
    if (grade >= 4) SGAudio.fanfare(); else SGAudio.clash();
    autoSave(); emit();
    return { ok: true, item, msg: `锻造成功！获 ${grade} 品【${item.name}】（武勇+${warBonus}，估值 ${price} 贯）！` };
  }

  function trainSectDisciples() {
    const p = state.player;
    if (!p.workshop || p.workshop.type !== 'dojo_sect') return { ok: false, msg: '需先创立【自创流派道场】！' };
    if (p.hp < 15) return { ok: false, msg: '体力不足 15！' };
    p.hp = Math.max(1, p.hp - 15);
    const added = rand(2, 4);
    p.workshop.disciples = Math.min(40, (p.workshop.disciples || 0) + added);
    p.workshop.sectFame = (p.workshop.sectFame || 0) + 18;
    gainSkillXp('martial', 38);
    addFame(15);
    addLog(`【道场稽古】于【${p.workshop.name}】演武授徒，新收门人 ${added} 名（现共 ${p.workshop.disciples} 名）！`, false);
    advanceDays(4);
    SGAudio.clash();
    autoSave(); emit();
    return { ok: true, msg: `门人增至 ${p.workshop.disciples} 名，武艺经验+38，每月束脩 ${p.workshop.disciples * 8} 贯！` };
  }

  function getCityDojoMaster(cityId) {
    const city = state.cities[cityId];
    if (!city) return null;
    const titles = {
      beiping: '幽燕铁枪师', yecheng: '河北大刀客', changan: '关中重戟手', luoyang: '帝都剑馆主',
      xuchang: '豫州武教头', xiapi: '徐州双刃侠', shouchun: '淮南枪棒师', jianye: '吴越剑道宗师',
      xiangyang: '荆襄棍法名宿', jiangling: '江汉水寨武师', hanzhong: '秦巴刀客', chengdu: '蜀中剑圣传人'
    };
    return {
      cityId,
      cityName: city.name,
      name: `${city.name}·${titles[cityId] || '武馆宗师'}`,
      war: 64 + city.scale * 5,
      skill: city.scale >= 5 ? 3 : 2,
      rewardGold: 180 + city.scale * 45
    };
  }

  function recordDojoVictory(cityId) {
    const p = state.player;
    const master = getCityDojoMaster(cityId);
    if (!master || !p.workshop) return;
    if (!p.workshop.conqueredDojos.includes(cityId)) {
      p.workshop.conqueredDojos.push(cityId);
    }
    p.gold += master.rewardGold;
    p.duelWins += 1;
    p.workshop.disciples = Math.min(40, (p.workshop.disciples || 0) + 5);
    p.workshop.sectFame = (p.workshop.sectFame || 0) + 35;
    addFame(45);
    gainSkillXp('martial', 60);
    addLog(`【踢馆扬威】以【${p.workshop.name}】绝学力克${master.name}！收徒+5，获赏 ${master.rewardGold} 贯！`, true);
    checkCareerPromotion();
    checkAchievements();
    SGAudio.fanfare();
    autoSave(); emit();
  }

  function craftTeaware() {
    const p = state.player;
    if (!p.workshop || p.workshop.type !== 'teahouse') return { ok: false, msg: '需先建成【风雅琴茶轩】！' };
    if (p.gold < 90) return { ok: false, msg: '备料烧窑需 90 贯！' };
    if (p.hp < 14) return { ok: false, msg: '体力不足 14！' };
    p.gold -= 90;
    p.hp = Math.max(1, p.hp - 14);
    const high = Math.random() < (0.32 + (p.skills.etiquette || 0) * 0.14);
    const grade = high ? 4 : 3;
    const id = `craft_${p.craftSeq++}`;
    const item = {
      id,
      name: high ? pick(['曜变天目茶盏', '秘色青瓷莲花炉', '古韵紫砂梅影壶']) : pick(['素雅建窑茶碗', '竹影白瓷茶壶', '松风青瓷盏']),
      type: 'art',
      grade,
      price: high ? 920 : 480,
      stat: { charm: high ? 8 : 5, pol: high ? 4 : 2 },
      crafted: true,
      desc: `${p.workshop.name}秘制 ${grade} 品雅器，名士红颜皆爱不释手！`
    };
    state.customTreasures[id] = item;
    p.treasures.push(id);
    p.workshop.crafted += 1;
    p.highestCraftGrade = Math.max(p.highestCraftGrade || 0, grade);
    gainSkillXp('etiquette', 34);
    addLog(`【巧手制器】烧成 ${grade} 品雅器【${item.name}】（魅力+${item.stat.charm}，估价 ${item.price} 贯）！`, high);
    advanceDays(3);
    checkAchievements();
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, item, msg: `烧制成功！获 ${grade} 品【${item.name}】！` };
  }

  function hostTeaParty() {
    const p = state.player;
    if (!p.workshop || p.workshop.type !== 'teahouse') return { ok: false, msg: '需先建成【风雅琴茶轩】！' };
    if (p.gold < 100) return { ok: false, msg: '举办茶会雅集需 100 贯茶点费！' };
    if (p.hp < 16) return { ok: false, msg: '体力不足 16！' };
    const locals = Object.values(state.heroes)
      .filter(h => h.city === p.city)
      .sort((a, b) => a.affinity - b.affinity);
    if (!locals.length) return { ok: false, msg: '本城目前暂无名将驻留，换座城池再办雅集吧！' };

    p.gold -= 100;
    p.hp = Math.max(1, p.hp - 16);
    const guests = locals.slice(0, 3);
    const gainBase = 18 + (p.skills.etiquette || 0) * 2;
    const names = [];
    guests.forEach(h => {
      const g = gainBase + rand(0, 5);
      h.affinity = clamp(h.affinity + g, 0, 100);
      checkHeroCardUnlock(h);
      names.push(`${h.name}(+${g})`);
    });
    gainSkillXp('etiquette', 45);
    addFame(25);
    addLog(`【茶会雅集】于【${p.workshop.name}】烹茶待客，宾客尽欢：${names.join('、')}！`, true);
    advanceDays(2);
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, msg: `雅集圆满！${names.join('、')} 亲密暴涨！` };
  }

  function compoundElixir() {
    const p = state.player;
    if (!p.workshop || p.workshop.type !== 'clinic') return { ok: false, msg: '需先建成【青囊悬壶医馆】！' };
    if (p.gold < 80) return { ok: false, msg: '采购药材需 80 贯！' };
    if (p.hp < 15) return { ok: false, msg: '体力不足 15！' };
    p.gold -= 80;
    p.hp = Math.max(1, p.hp - 15);
    p.items.jinchuang = (p.items.jinchuang || 0) + 2;
    p.items.xingjun = (p.items.xingjun || 0) + 1;
    const rareChance = 0.24 + (p.skills.medicine || 0) * 0.14;
    const gotRare = Math.random() < rareChance;
    if (gotRare) {
      p.items.huandan = (p.items.huandan || 0) + 1;
      p.madeHuandan = true;
    }
    p.workshop.crafted += 1;
    gainSkillXp('medicine', 44);
    addLog(`【青囊炼丹】炼成金疮药×2、行军散×1${gotRare ? '，竟意外凝出仙丹【九转还魂丹×1】！' : '。'}`, gotRare);
    advanceDays(3);
    checkAchievements();
    if (gotRare) SGAudio.fanfare(); else SGAudio.debateHit();
    autoSave(); emit();
    return { ok: true, gotRare, msg: gotRare ? '炼丹大成！获金疮药×2、行军散×1 与珍稀【九转还魂丹×1】！' : '炼丹成功！获秘传金疮药×2、青囊行军散×1！' };
  }

  function runClinicCharity() {
    const p = state.player;
    if (!p.workshop || p.workshop.type !== 'clinic') return { ok: false, msg: '需先建成【青囊悬壶医馆】！' };
    if (p.hp < 18) return { ok: false, msg: '体力不足 18！' };
    p.hp = Math.max(1, p.hp - 18);
    const earned = 120 + (p.skills.medicine || 0) * 30;
    p.gold += earned;
    const f = addFame(42);
    const city = state.cities[p.city];
    if (city) city.agri = Math.min(100, city.agri + 2);
    gainSkillXp('medicine', 48);
    addLog(`【悬壶济世】于【${city.name}】施医赠药活人甚众！获诊金 ${earned} 贯、名望+${f}！`, true);
    advanceDays(3);
    SGAudio.coin();
    autoSave(); emit();
    return { ok: true, msg: `义诊圆满！获诊金 ${earned} 贯、名望+${f}，本城农业+2！` };
  }

  // 酒肆骰宝小游戏（3颗骰子押大小或豹子）
  function playDiceGame(bet, pickType) {
    const p = state.player;
    const wager = Number(bet);
    if (!wager || wager <= 0) return { ok: false, msg: '下注金额无效' };
    if (p.gold < wager) return { ok: false, msg: `囊中不足 ${wager} 贯！` };
    if (!['small', 'big', 'baozi'].includes(pickType)) return { ok: false, msg: '押注类型无效' };

    const dice = [rand(1, 6), rand(1, 6), rand(1, 6)];
    const sum = dice[0] + dice[1] + dice[2];
    const isBaozi = dice[0] === dice[1] && dice[1] === dice[2];
    let won = false;
    let delta = -wager;

    if (pickType === 'baozi') {
      if (isBaozi) {
        won = true;
        delta = wager * 8;
        p.gambleStats.hitBaozi = true;
      }
    } else if (!isBaozi) {
      if ((pickType === 'small' && sum <= 10) || (pickType === 'big' && sum >= 11)) {
        won = true;
        delta = wager;
      }
    }

    p.gold += delta;
    p.gambleStats.netProfit = (p.gambleStats.netProfit || 0) + delta;
    if (won) {
      p.gambleStats.wins = (p.gambleStats.wins || 0) + 1;
      p.gambleStats.streak = (p.gambleStats.streak || 0) + 1;
      if (pickType === 'baozi') SGAudio.fanfare(); else SGAudio.coin();
    } else {
      p.gambleStats.losses = (p.gambleStats.losses || 0) + 1;
      p.gambleStats.streak = 0;
      SGAudio.fail();
    }

    const resLabel = isBaozi ? `豹子 ${dice[0]}-${dice[1]}-${dice[2]}！` : `${sum} 点（${sum <= 10 ? '小' : '大'}）`;
    const msg = won
      ? `开盅：${resLabel} 恭喜赢取 +${delta} 贯！`
      : `开盅：${resLabel} 惜败 ${wager} 贯。`;
    if (won && delta >= 200) addLog(`【酒肆骰宝】押中${resLabel}大赢 ${delta} 贯！`, true);
    checkAchievements();
    autoSave(); emit();
    return { ok: true, dice, sum, isBaozi, won, delta, msg };
  }

  // 高阶官职（太守/诸侯）：治城内政 & 诸侯外交（同盟 / 劝降）
  function isAlliedWith(facA, facB) {
    if (!state || !state.alliances || !facA || !facB) return false;
    const pFac = state.player.faction;
    if (!pFac) return false;
    const nowM = getAbsMonth();
    if (facA === pFac && (state.alliances[facB] || 0) >= nowM) return true;
    if (facB === pFac && (state.alliances[facA] || 0) >= nowM) return true;
    return false;
  }

  function developOwnCity() {
    const p = state.player;
    const city = state.cities[p.city];
    if (!p.faction || city.faction !== p.faction || (p.rank < 6 && p.faction !== 'player')) {
      return { ok: false, msg: '需任【太守】以上或自立诸侯方可亲政建设本城！' };
    }
    if (p.gold < 200) return { ok: false, msg: '兴修城建需拨款 200 贯！' };
    if (p.hp < 15) return { ok: false, msg: '体力不足 15！' };
    p.gold -= 200;
    p.hp = Math.max(1, p.hp - 15);
    city.agri = Math.min(100, city.agri + 6);
    city.comm = Math.min(100, city.comm + 6);
    city.def = Math.min(100, city.def + 5);
    city.troops = Math.min(28000, city.troops + 900);
    p.merit += 65;
    addFame(20);
    gainSkillXp('farming', 30);
    addLog(`【太守施政】亲自督建【${city.name}】，农商城防大兴，增兵 900！`, true);
    advanceDays(3);
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, msg: `【${city.name}】农商+6、城防+5、驻军+900！` };
  }

  function formAlliance(targetFactionId) {
    const p = state.player;
    const fac = state.factions[targetFactionId];
    if (!p.faction || !fac || targetFactionId === p.faction) return { ok: false, msg: '目标势力无效' };
    state.alliances[targetFactionId] = getAbsMonth() + 12;
    Object.values(state.heroes).filter(h => h.faction === targetFactionId).forEach(h => boostHero(h.id, 10));
    p.merit += 100;
    addFame(35);
    addLog(`【合纵连横】与【${fac.name}】缔结十二个月攻守同盟，两军互不犯境！`, true);
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, msg: `成功与【${fac.name}】结盟 12 个月！` };
  }

  function persuadeSurrender(targetFactionId) {
    const p = state.player;
    const fac = state.factions[targetFactionId];
    if (!p.faction || !fac || targetFactionId === p.faction) return { ok: false, msg: '势力无效' };
    const ownCities = Object.values(state.cities).filter(c => c.faction === p.faction);
    if (ownCities.length < 3) return { ok: false, msg: '需我方坐拥至少 3 座城池方可遣使劝降！' };
    const tCities = Object.values(state.cities).filter(c => c.faction === targetFactionId);
    if (tCities.length !== 1) return { ok: false, msg: '仅当对方仅剩 1 座孤城时方可劝降！' };
    const tc = tCities[0];
    tc.faction = p.faction;
    tc.governor = assignCityGovernor(tc, p.faction);
    Object.values(state.heroes).filter(h => h.faction === targetFactionId).forEach(h => { h.faction = p.faction; });
    if (state.alliances) delete state.alliances[targetFactionId];
    p.merit += 320;
    addFame(120);
    addLog(`【不战屈兵】成功劝降【${fac.name}】，【${tc.name}】举城归附，旗下群英尽入帐下！`, true);
    checkCareerPromotion();
    checkAchievements();
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, msg: `【${fac.name}】纳土归降，【${tc.name}】归入版图！` };
  }

  // 年度盛会（4月春季英雄演武大会 / 10月秋季名士清谈大会）
  function getActiveTournament() {
    if (!state) return null;
    const pName = state.player.name;
    if (state.month === 4 && state.tournamentDoneYear.duel !== state.year) {
      const duelFinal = pName === '赵云'
        ? { name: '吕布', war: 95, skill: 4, tech: 'musou_dance' }
        : { name: '赵云', war: 93, skill: 4, tech: 'snake_spear' };
      return {
        type: 'duel',
        name: `${state.year}年 · 春季英雄演武大会`,
        desc: '三连战淘汰赛！连克三员虎将即可荣膺【天下武魁】，赢取 800 贯、120 名望与 4-5 品神兵！',
        rounds: [
          { name: pName === '颜良' ? '文丑' : '颜良', war: 82, skill: 3, tech: 'azure_slash' },
          { name: pName === '太史慈' ? '甘宁' : '太史慈', war: 88, skill: 3, tech: 'tyrant_strike' },
          duelFinal
        ]
      };
    }
    if (state.month === 10 && state.tournamentDoneYear.debate !== state.year) {
      return {
        type: 'debate',
        name: `${state.year}年 · 秋季名士清谈大会`,
        desc: '三连战舌战盛会！连破三代名儒即可荣膺【九州名辩】，赢取 800 贯、120 名望与绝世典籍！',
        rounds: [
          { name: pName === '鲁肃' ? '陈宫' : '鲁肃', int: 82, skill: 3 },
          { name: pName === '荀彧' ? '庞统' : '荀彧', int: 88, skill: 3 },
          { name: pName === '诸葛亮' ? '司马懿' : '诸葛亮', int: 95, skill: 4 }
        ]
      };
    }
    return null;
  }

  function finishTournament(type, won) {
    const p = state.player;
    state.tournamentDoneYear[type] = state.year;
    if (won) {
      p.gold += 800;
      addFame(120);
      p.tournamentWins[type] = (p.tournamentWins[type] || 0) + 1;
      const prizePool = SGData.TREASURES.filter(t => t.grade >= 4 && (type === 'duel' ? ['weapon', 'mount'].includes(t.type) : ['book', 'art'].includes(t.type)));
      const prize = pick(prizePool);
      if (prize) p.treasures.push(prize.id);
      const title = type === 'duel' ? '天下武魁' : '九州名辩';
      if (!p.badges.includes(title)) p.badges.push(title);
      addLog(`【盛会夺魁】连胜三阵荣登【${title}】！获赏 800 贯、名望+120，并赐名宝【${prize?.name || '传世珍宝'}】！`, true);
      checkCareerPromotion();
      checkAchievements();
      SGAudio.fanfare();
      return { prize: prize?.name || '珍宝' };
    } else {
      addFame(20);
      addLog(`参加年度盛会虽止步半途，亦大开眼界（名望+20）。`, false);
    }
    autoSave(); emit();
    return {};
  }

  function checkAchievements(notices = []) {
    const p = state.player;
    const allHeroes = Object.values(state.heroes);
    const unlock = (id) => {
      if (!p.achievements.includes(id)) {
        p.achievements.push(id);
        const a = SGData.ACHIEVEMENTS.find(x => x.id === id);
        if (a) {
          addLog(`【成就解锁】达成传奇成就《${a.name}》！`, true);
          notices.push(`成就解锁：${a.name}`);
        }
      }
    };
    const playerCities = Object.values(state.cities).filter(c => c.faction === (p.faction || 'player'));
    if (p.faction && playerCities.length === Object.keys(state.cities).length) unlock('unify');
    if (p.faction === 'player' && p.rank === 8) unlock('lord');
    if ((p.career === 'merchant' && p.rank >= 4) || p.shops.length >= 3) unlock('tycoon');
    if ((p.tournamentWins?.duel || 0) >= 1 || p.duelWins >= 8) unlock('duelist');
    if ((p.tournamentWins?.debate || 0) >= 1 || p.debateWins >= 8) unlock('debater');
    if (p.cards.length >= 10) unlock('collector');
    if (p.spouseId) unlock('romance');
    if (allHeroes.filter(h => h.sworn).length >= 2) unlock('brotherhood');
    if (Object.values(p.skills).filter(v => v >= 4).length >= 3) unlock('master');
    const arcLen = (SGData.STORY_ARCS[p.arcKey] || SGData.STORY_ARCS.custom).length;
    if (p.arcStep >= arcLen) unlock('legend');
    // V3.0 新增四大成就
    if (p.workshop && p.workshop.type === 'dojo_sect' && (p.workshop.conqueredDojos?.length || 0) >= 3) unlock('sect_master');
    if ((p.highestCraftGrade || 0) >= 4 || p.madeHuandan) unlock('master_smith');
    if ((p.landmarks?.length || 0) >= 5) unlock('traveler');
    if ((p.gambleStats?.netProfit || 0) >= 400 || p.gambleStats?.hitBaozi) unlock('gambler');
  }

  /* ========================================================================
     时间推进 & 月度结算 & 动态天下AI
     ======================================================================== */
  function advanceDays(days) {
    const notices = [];
    for (let i = 0; i < days; i++) {
      state.day += 1;
      state.totalDays += 1;

      if (state.player.mission && state.player.mission.progress < 100) {
        state.player.mission.daysLeft = Math.max(0, state.player.mission.daysLeft - 1);
        if (state.player.mission.daysLeft <= 0) {
          const m = state.player.mission;
          state.player.merit = Math.max(0, state.player.merit - 35);
          addLog(`主命【${m.name}】逾期未成，受主公斥责，功勋-35。`, true);
          notices.push(`主命【${m.name}】已逾期失败`);
          state.player.mission = null;
        }
      }
      if (state.player.bounty) {
        state.player.bounty.daysLeft -= 1;
        if (state.player.bounty.daysLeft <= 0) {
          addLog(`酒肆委托【${state.player.bounty.name}】逾期作废，名望-10。`, false);
          state.player.fame = Math.max(0, state.player.fame - 10);
          state.player.bounty = null;
        }
      }

      if (state.day > 30) {
        state.day = 1;
        state.month += 1;
        if (state.month > 12) {
          state.month = 1;
          state.year += 1;
        }
        onNewMonth(notices);
      }
    }
    checkCareerPromotion(notices);
    checkAchievements(notices);
    autoSave();
    emit();
    return notices;
  }

  function onNewMonth(notices) {
    const p = state.player;
    if (p.career === 'officer' && p.faction) {
      const r = getRankInfo();
      p.gold += r.salary;
      p.councilPending = true;
      addLog(`岁移新月，领得【${r.title}】月俸 ${r.salary} 贯。`, false);
    }

    // 商栈月度分红
    if (p.shops && p.shops.length) {
      let totalDiv = 0;
      p.shops.forEach(cid => {
        const c = state.cities[cid];
        if (c) totalDiv += Math.round(55 + c.comm * 1.15 + (p.skills.commerce || 0) * 18);
      });
      p.gold += totalDiv;
      p.tradeProfit += totalDiv;
      addLog(`名下 ${p.shops.length} 处商栈送来本月红利共 ${totalDiv} 贯！`, false);
    }

    // 自创流派道场月度弟子束脩
    if (p.workshop && p.workshop.type === 'dojo_sect' && p.workshop.disciples > 0) {
      const tuition = p.workshop.disciples * 8;
      p.gold += tuition;
      addLog(`【${p.workshop.name}】${p.workshop.disciples} 名门下弟子奉上本月束脩 ${tuition} 贯！`, false);
    }

    // 清理到期同盟
    if (state.alliances) {
      const nowM = getAbsMonth();
      Object.keys(state.alliances).forEach(fid => {
        if (state.alliances[fid] < nowM) {
          delete state.alliances[fid];
          addLog(`与【${state.factions[fid]?.name || fid}】的攻守同盟已届满期满。`, false);
        }
      });
    }

    p.hp = clamp(p.hp + 8 + (p.skills.medicine || 0) * 3, 0, p.maxHp);
    refreshMarkets(state);
    refreshBounties(state);

    Object.values(state.cities).forEach(c => {
      c.troops = Math.min(28000, c.troops + Math.round(180 + c.agri * 3));
      c.food = Math.min(35000, c.food + Math.round(220 + c.agri * 4));
    });

    // 盛会播报
    if (state.month === 4) {
      addLog(`【年度盛会】${state.year}年春季英雄演武大会开幕！可前往任意城池【武馆】报名夺魁！`, true);
      notices.push('春季英雄演武大会开幕！');
    } else if (state.month === 10) {
      addLog(`【年度盛会】${state.year}年秋季名士清谈大会开幕！可前往任意城池【书院】舌战夺魁！`, true);
      notices.push('秋季名士清谈大会开幕！');
    }

    // 历史快讯
    SGData.HIST_EVENTS.forEach(ev => {
      if (state.year === ev.year && state.month === ev.month && !state.triggeredEvents.includes(ev.id)) {
        state.triggeredEvents.push(ev.id);
        addLog(`【天下大势】${ev.title}：${ev.body}`, true);
        if (ev.effect === 'war_boom') state.globalFlags.warBoom = true;
        if (ev.effect === 'wu_boost' && state.cities.jianye) state.cities.jianye.troops = Math.min(28000, state.cities.jianye.troops + 2200);
        if (ev.effect === 'fame_boost') addFame(15);
      }
    });

    // 触发互动式分支剧情事件！
    maybeQueueBranchEvent();

    // AI 诸侯动态攻伐
    if (Math.random() < 0.56) simulateAIFactionWar(notices);

    // 在野名士游历（不含随行副将、配偶及当前登用任务目标）
    if (Math.random() < 0.45) {
      const targetHero = p.mission?.targetHero;
      const ronins = Object.values(state.heroes).filter(h => !h.faction && !p.companions.includes(h.id) && p.spouseId !== h.id && h.id !== targetHero);
      if (ronins.length) {
        const wanderer = pick(ronins);
        const nb = getNeighbors(wanderer.city);
        if (nb.length) wanderer.city = pick(nb).id;
      }
    }
  }

  function assignCityGovernor(city, factionId) {
    if (factionId === 'player') return 'player';
    const localFacHero = Object.values(state.heroes).find(h => h.faction === factionId && h.city === city.id);
    if (localFacHero) return localFacHero.id;
    const anyFacHero = Object.values(state.heroes).find(h => h.faction === factionId);
    if (anyFacHero) {
      anyFacHero.city = city.id;
      return anyFacHero.id;
    }
    return state.factions[factionId]?.leaderId || null;
  }

  function simulateAIFactionWar(notices) {
    const cityList = Object.values(state.cities);
    const candidates = cityList.filter(c => c.faction !== 'player' && c.troops >= 7500);
    if (!candidates.length) return;
    const atkCity = pick(candidates);
    const neighbors = getNeighbors(atkCity.id)
      .map(n => state.cities[n.id])
      .filter(n => n.faction !== atkCity.faction && !isAlliedWith(atkCity.faction, n.faction));
    if (!neighbors.length) return;

    const defCity = pick(neighbors);
    if (defCity.faction === 'player' && defCity.id === state.player.city) {
      addLog(`【边报】${state.factions[atkCity.faction].name}自${atkCity.name}窥伺我方${defCity.name}，幸得城防稳固退去。`, false);
      return;
    }

    const atkPower = atkCity.troops * (0.85 + Math.random() * 0.4);
    const defPower = defCity.troops * (0.95 + defCity.def / 260) * (0.85 + Math.random() * 0.35);
    const atkFac = state.factions[atkCity.faction];
    const defFac = state.factions[defCity.faction];

    if (atkPower > defPower * 1.08) {
      const oldFaction = defCity.faction;
      defCity.faction = atkCity.faction;
      defCity.governor = assignCityGovernor(defCity, atkCity.faction);
      const transfer = Math.round(atkCity.troops * 0.42);
      atkCity.troops = Math.max(3000, atkCity.troops - transfer - rand(600, 1400));
      defCity.troops = Math.max(3200, transfer);
      defCity.def = Math.max(40, defCity.def - 12);
      addLog(`【战报】${atkFac.name}挥师攻克${defFac.name}重镇【${defCity.name}】！天下格局再起波澜。`, true);
      notices.push(`${atkFac.name}攻克${defCity.name}`);

      const remaining = Object.values(state.cities).filter(c => c.faction === oldFaction);
      if (remaining.length === 0) {
        Object.values(state.heroes).forEach(h => { if (h.faction === oldFaction) h.faction = null; });
        if (state.alliances) delete state.alliances[oldFaction];
        if (state.player.faction === oldFaction) {
          state.player.faction = null;
          state.player.career = 'ronin';
          state.player.rank = 0;
          state.player.mission = null;
          state.alliances = {};
          addLog(`${defFac.name}基业倾覆，你被迫流落江湖，成为在野游侠！`, true);
          notices.push(`${defFac.name}灭亡，你沦为浪人`);
        } else {
          addLog(`【天下震动】${defFac.name}尽失城池，势力覆灭！`, true);
        }
      }
    } else {
      atkCity.troops = Math.max(3500, atkCity.troops - rand(700, 1500));
      defCity.troops = Math.max(3500, defCity.troops - rand(500, 1200));
      addLog(`【战报】${atkFac.name}兴兵攻打【${defCity.name}】，遭${defFac.name}顽强击退。`, false);
    }
  }

  function checkCareerPromotion(notices = []) {
    const p = state.player;
    const careerObj = SGData.CAREERS[p.career];
    if (!careerObj) return false;
    let promoted = false;

    if (p.career === 'officer') {
      while (p.rank < 7 && p.merit >= careerObj.ranks[p.rank + 1].merit) {
        p.rank += 1;
        promoted = true;
        const r = careerObj.ranks[p.rank];
        addFame(30);
        p.troops = Math.max(p.troops, Math.round(r.maxTroops * 0.55));
        addLog(`【升官晋爵】功勋卓著，主公破格提拔你为【${r.title}】！月俸升至 ${r.salary} 贯。`, true);
        notices.push(`恭喜升迁：${r.title}！`);
        SGAudio.fanfare();
      }
    } else if (p.career === 'merchant') {
      const score = Math.round(p.tradeProfit / 3 + p.gold / 5 + p.fame + p.shops.length * 140);
      while (p.rank < careerObj.ranks.length - 1 && score >= careerObj.ranks[p.rank + 1].req) {
        p.rank += 1; promoted = true;
        const r = careerObj.ranks[p.rank]; addFame(35);
        addLog(`【商界扬名】商誉远播，九州同行共尊你为【${r.title}】！载货上限大增。`, true);
        notices.push(`商途晋升：${r.title}！`);
        SGAudio.fanfare();
      }
    } else if (p.career === 'ronin') {
      const score = p.fame + p.duelWins * 65 + p.cards.length * 40;
      while (p.rank < careerObj.ranks.length - 1 && score >= careerObj.ranks[p.rank + 1].req) {
        p.rank += 1; promoted = true;
        const r = careerObj.ranks[p.rank];
        addLog(`【江湖威名】剑气纵横九州，武林群豪敬称你为【${r.title}】！`, true);
        notices.push(`武道晋升：${r.title}！`);
        SGAudio.fanfare();
      }
    } else if (p.career === 'scholar') {
      const score = p.fame + p.debateWins * 70 + p.cards.length * 55;
      while (p.rank < careerObj.ranks.length - 1 && score >= careerObj.ranks[p.rank + 1].req) {
        p.rank += 1; promoted = true;
        const r = careerObj.ranks[p.rank];
        addLog(`【士林清望】海内清议交口称誉，你荣登【${r.title}】之列！`, true);
        notices.push(`名望晋升：${r.title}！`);
        SGAudio.fanfare();
      }
    }
    return promoted;
  }

  function gainSkillXp(skillId, amount) {
    const p = state.player;
    const curLv = p.skills[skillId] || 0;
    const statMap = { martial: 'war', cavalry: 'lead', archery: 'war', tactics: 'int', farming: 'pol', commerce: 'pol', rhetoric: 'int', etiquette: 'charm', espionage: 'int', medicine: 'int' };
    if (curLv >= 4) {
      const st = statMap[skillId];
      if (st && p.stats[st] < 100) p.stats[st] = Math.min(100, p.stats[st] + 1);
      return { leveledUp: false, lv: 4 };
    }
    p.skillXp[skillId] = (p.skillXp[skillId] || 0) + amount;
    const need = (curLv + 1) * 100;
    let leveledUp = false;
    if (p.skillXp[skillId] >= need) {
      p.skillXp[skillId] -= need;
      p.skills[skillId] = curLv + 1;
      leveledUp = true;
      const sk = SGData.SKILLS.find(x => x.id === skillId);
      const st = statMap[skillId];
      if (st) p.stats[st] = Math.min(100, p.stats[st] + 3);
      addLog(`【技艺精进】「${sk.name}」突破至【${SGData.SKILL_RANKS[p.skills[skillId]]}】，基础能力+3！`, true);
      SGAudio.fanfare();
    }
    return { leveledUp, lv: p.skills[skillId] };
  }

  function travelTo(targetCityId) {
    const p = state.player;
    const route = findPath(p.city, targetCityId);
    if (!route || route.days === 0) return { ok: false, msg: '已在当前城池' };
    const hpCost = Math.min(32, route.days * 3);
    if (p.hp < 8) return { ok: false, msg: '体力不支，请先服药或在宅邸休整！' };

    p.hp = Math.max(1, p.hp - hpCost);
    p.city = targetCityId;
    if (!p.visitedCities.includes(targetCityId)) p.visitedCities.push(targetCityId);
    // 随行副将与配偶一同随行
    p.companions.forEach(cid => { if (state.heroes[cid]) state.heroes[cid].city = targetCityId; });
    if (p.spouseId && state.heroes[p.spouseId]) state.heroes[p.spouseId].city = targetCityId;

    const dest = state.cities[targetCityId];
    refreshBounties(state);
    const notices = advanceDays(route.days);
    addLog(`跋涉 ${route.days} 日，抵达【${dest.name}】（${dest.region}）。`, false);

    if (p.bounty && p.bounty.type === 'deliver' && p.bounty.targetCity === targetCityId) {
      const b = p.bounty;
      p.gold += b.rewardGold; const fg = addFame(b.rewardFame); p.bountiesDone += 1;
      p.bounty = null;
      addLog(`将密函送抵【${dest.name}】，完成悬赏！获赏 ${b.rewardGold} 贯、名望+${fg}。`, true);
      notices.push(`悬赏完成：+${b.rewardGold}贯！`);
      checkCareerPromotion(notices);
      checkAchievements(notices);
      autoSave();
      SGAudio.coin();
    }

    // 优先展示已排队的历史分支剧情，否则 28% 触发普通江湖奇遇
    let event = null;
    if (!state.pendingStoryEvent && Math.random() < 0.28) {
      const hasStrongGuard = p.companions.some(cid => (state.heroes[cid]?.war || 0) >= 85);
      const roll = Math.random();
      if (roll < (hasStrongGuard ? 0.22 : 0.35)) {
        event = {
          type: 'bandit_ambush',
          title: '山道遇匪',
          desc: `行至${dest.region}官道荒岭处，一伙绿林悍匪横刀拦路，厉声索要买路财！`,
          toll: Math.min(p.gold, rand(40, 110)),
          enemyWar: clamp(50 + Math.floor(state.totalDays / 45) * 4, 50, 82)
        };
      } else if (roll < 0.62) {
        const g = pick(SGData.GOODS);
        const cheap = Math.round(g.basePrice * 0.45);
        event = {
          type: 'peddler',
          title: '偶遇胡商残队',
          desc: `道旁遇一队急于脱手的西域行商，愿以每件仅 ${cheap} 贯的半价出售【${g.name}】（共3件）。`,
          good: g, price: cheap, qty: 3
        };
      } else if (roll < 0.82) {
        event = {
          type: 'refugee',
          title: '荒村流民求助',
          desc: `途经战乱荒村，数户饥民跪求施舍些许盘缠购粮度日。`,
          cost: 50
        };
      } else {
        const localHeroes = Object.values(state.heroes).filter(h => h.city === targetCityId);
        const h = localHeroes.length ? pick(localHeroes) : pick(Object.values(state.heroes));
        event = {
          type: 'hero_meet',
          title: '道旁邂逅名士',
          desc: `入城前于凉亭避雨，竟偶遇【${h.name}（字${h.zi}）】！二人对饮闲谈，颇为投缘。`,
          heroId: h.id
        };
      }
    }

    emit();
    return { ok: true, days: route.days, notices, event };
  }

  function getGoodPrices(cityId, goodId) {
    const p = state.player;
    const city = state.cities[cityId];
    const base = city.prices[goodId];
    const hasShop = (p.shops || []).includes(city.id);
    const compCommBonus = (p.companions || []).some(cid => (state.heroes[cid]?.skills?.commerce || 0) >= 3) ? 0.06 : 0;
    const baidiBonus = hasLandmark('lm_baidi') ? 0.06 : 0;
    const buyPrice = Math.round(base * (hasShop ? 0.9 : 1.0));
    const sellPrice = Math.round(base * (1 + (p.skills.commerce || 0) * 0.04 + (hasShop ? 0.08 : 0) + compCommBonus + baidiBonus));
    return { buyPrice, sellPrice };
  }

  function buyGood(goodId, qty) {
    const p = state.player;
    const city = state.cities[p.city];
    const { buyPrice: price } = getGoodPrices(city.id, goodId);
    const avail = city.stock[goodId] || 0;
    const capLeft = getMaxCargo() - getUsedCargo();
    const realQty = Math.min(qty, avail, capLeft, Math.floor(p.gold / price));
    if (realQty <= 0) return { ok: false, msg: '钱财不足、库存已空或货车已满！' };

    p.gold -= price * realQty;
    city.stock[goodId] -= realQty;
    const prev = p.cargo[goodId] || { qty: 0, avgCost: 0 };
    const totalQty = prev.qty + realQty;
    const avgCost = Math.round((prev.qty * prev.avgCost + realQty * price) / totalQty);
    p.cargo[goodId] = { qty: totalQty, avgCost };
    SGAudio.coin();
    autoSave(); emit();
    return { ok: true, qty: realQty, total: price * realQty };
  }

  function sellGood(goodId, qty) {
    const p = state.player;
    const city = state.cities[p.city];
    const item = p.cargo[goodId];
    if (!item || item.qty <= 0) return { ok: false, msg: '行囊中并无此货。' };
    const realQty = Math.min(qty, item.qty);
    const { sellPrice } = getGoodPrices(city.id, goodId);
    const revenue = sellPrice * realQty;
    const profit = (sellPrice - item.avgCost) * realQty;

    p.gold += revenue;
    item.qty -= realQty;
    if (item.qty <= 0) delete p.cargo[goodId];
    city.stock[goodId] = (city.stock[goodId] || 0) + realQty;

    if (profit > 0) {
      p.tradeProfit += profit;
      gainSkillXp('commerce', Math.min(35, Math.ceil(profit / 18)));
      checkCareerPromotion();
      checkAchievements();
    }
    SGAudio.coin();
    autoSave(); emit();
    return { ok: true, qty: realQty, revenue, profit };
  }

  function buyTreasure(treasureId) {
    const p = state.player;
    const tr = getTreasureById(treasureId);
    if (!tr) return { ok: false, msg: '宝物不存在' };
    if (p.gold < tr.price) return { ok: false, msg: '钱财不足！' };
    p.gold -= tr.price;
    p.treasures.push(tr.id);
    addLog(`于市集珍宝阁购得【${tr.name}】（花费 ${tr.price} 贯）。`, false);
    SGAudio.coin();
    autoSave(); emit();
    return { ok: true };
  }

  function sellTreasure(treasureId) {
    const p = state.player;
    const idx = p.treasures.indexOf(treasureId);
    if (idx === -1) return { ok: false, msg: '行囊中无此珍宝' };
    const tr = getTreasureById(treasureId);
    if (!tr) return { ok: false, msg: '珍宝信息无效' };
    p.treasures.splice(idx, 1);
    if (p.equipped[tr.type] === tr.id && !p.treasures.includes(tr.id)) p.equipped[tr.type] = null;
    if (tr.crafted && !p.treasures.includes(tr.id) && state.customTreasures) delete state.customTreasures[tr.id];
    const rate = tr.crafted ? 0.72 : 0.6;
    const sellVal = Math.max(80, Math.round(tr.price * rate));
    p.gold += sellVal;
    p.tradeProfit += Math.round(sellVal * 0.45);
    addLog(`于珍宝阁售出【${tr.name}】，得款 ${sellVal} 贯！`, false);
    checkCareerPromotion();
    SGAudio.coin();
    autoSave(); emit();
    return { ok: true, sellVal, msg: `售出【${tr.name}】，入账 ${sellVal} 贯！` };
  }

  function equipTreasure(treasureId) {
    const p = state.player;
    const tr = getTreasureById(treasureId);
    if (!tr || !['weapon', 'mount', 'book', 'art'].includes(tr.type)) return { ok: false, msg: '此物仅可用于赠礼。' };
    p.equipped[tr.type] = p.equipped[tr.type] === tr.id ? null : tr.id;
    SGAudio.click();
    autoSave(); emit();
    return { ok: true };
  }

  function getAvailableMissions() {
    const p = state.player;
    const enemies = Object.values(state.cities).filter(c => c.faction !== p.faction);
    const ronins = Object.values(state.heroes).filter(h => !h.faction);
    const pool = SGData.MISSIONS.filter(m => {
      if (m.minRank > p.rank) return false;
      if ((m.id === 'rumor' || m.id === 'diplomacy') && !enemies.length) return false;
      if (m.id === 'scout_hero' && !ronins.length) return false;
      return true;
    });
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3).map(m => {
      const obj = deepClone(m);
      obj.daysLeft = m.days; obj.progress = 0; obj.cityId = p.city;
      if (m.id === 'rumor' || m.id === 'diplomacy') {
        const tc = pick(enemies);
        obj.targetCity = tc.id; obj.targetName = tc.name;
        obj.desc = m.id === 'rumor'
          ? `前往敌城【${tc.name}】官府散布流言，动摇其城防。`
          : `出使【${tc.name}】，舌战游说该城主事者。`;
      } else if (m.id === 'scout_hero') {
        const th = pick(ronins);
        obj.targetHero = th.id; obj.targetCity = th.city;
        obj.desc = `前往【${state.cities[th.city].name}】拜访在野名士【${th.name}】，将其登用入帐！`;
      }
      return obj;
    });
  }

  function acceptMission(missionObj) {
    state.player.mission = deepClone(missionObj);
    state.player.councilPending = false;
    addLog(`于评定席领受主命：【${missionObj.name}】（限期 ${missionObj.daysLeft} 日）。`, true);
    SGAudio.drum();
    autoSave(); emit();
  }

  function workOnMission(method = 'normal') {
    const p = state.player;
    const m = p.mission;
    if (!m) return { ok: false, msg: '当前无主命' };
    if (p.hp < 15) return { ok: false, msg: '体力不足，请先服药或休整！' };

    const eff = getEffectiveStats();
    const skLv = p.skills[m.skill] || 0;
    const stVal = eff[m.stat] || 60;
    let gain = Math.round(25 + stVal * 0.25 + skLv * 11 + rand(-4, 9));
    let days = 4;

    if (method === 'gold') {
      if (p.gold < 120) return { ok: false, msg: '私囊钱财不足 120 贯！' };
      p.gold -= 120; gain = Math.round(gain * 1.55); days = 3;
    } else if (method === 'perfect') {
      gain = Math.round(gain * 1.6); days = 3;
    }

    p.hp = Math.max(1, p.hp - 15);
    m.progress = Math.min(100, m.progress + gain);
    gainSkillXp(m.skill, 28);

    const city = state.cities[p.city];
    if (m.id === 'reclaim') city.agri = Math.min(100, city.agri + 3);
    if (m.id === 'commerce') city.comm = Math.min(100, city.comm + 3);
    if (m.id === 'fortify') city.def = Math.min(100, city.def + 3);
    if (m.id === 'recruit') city.troops = Math.min(28000, city.troops + 450);
    if (m.id === 'buy_grain') city.food = Math.min(35000, city.food + 700);

    advanceDays(days);
    SGAudio.click();
    return { ok: true, gain, progress: m.progress, days };
  }

  function submitMission() {
    const p = state.player;
    const m = p.mission;
    if (!m || m.progress < 100) return { ok: false, msg: '主命尚未完成！' };
    const bonusMult = m.daysLeft >= 10 ? 1.25 : 1.0;
    const meritGain = Math.round(m.rewardMerit * bonusMult);
    const goldGain = Math.round(m.rewardGold * bonusMult);
    p.merit += meritGain; p.gold += goldGain; addFame(18);
    p.missionsDone = (p.missionsDone || 0) + 1;
    p.mission = null;
    addLog(`圆满缴令【${m.name}】！获功勋 +${meritGain}、赏钱 ${goldGain} 贯${bonusMult > 1 ? '（提前竣工嘉奖！）' : ''}。`, true);
    const notices = [];
    checkCareerPromotion(notices);
    checkAchievements(notices);
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, meritGain, goldGain, notices };
  }

  function joinFaction(factionId) {
    const p = state.player;
    const fac = state.factions[factionId];
    if (!fac) return { ok: false, msg: '无此势力' };
    const eff = getEffectiveStats();
    const powerScore = (eff.lead + eff.war + eff.int + eff.pol + eff.charm) / 5 + p.fame * 0.25;
    let startRank = 0;
    if (powerScore >= 115 || (p.career === 'scholar' && p.rank >= 3)) startRank = 3;
    else if (powerScore >= 95 || p.fame >= 220) startRank = 2;
    else if (powerScore >= 80 || p.fame >= 120) startRank = 1;

    p.faction = factionId; p.career = 'officer'; p.rank = startRank;
    p.merit = SGData.CAREERS.officer.ranks[startRank].merit;
    p.troops = Math.round(SGData.CAREERS.officer.ranks[startRank].maxTroops * 0.65);
    p.councilPending = true;
    state.alliances = {};
    const r = getRankInfo();
    addLog(`入仕【${fac.name}】，主公见你气度非凡，特授【${r.title}】一职！`, true);
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true, title: r.title };
  }

  function resignFaction(newCareer = 'ronin') {
    const p = state.player;
    const oldFac = p.faction ? state.factions[p.faction].name : '';
    p.faction = null; p.career = newCareer; p.rank = 0; p.mission = null; p.troops = 0;
    state.alliances = {};
    addLog(`挂印辞别${oldFac}，转入【${SGData.CAREERS[newCareer].name}】之路，重获自由之身。`, true);
    checkCareerPromotion();
    SGAudio.click();
    autoSave(); emit();
  }

  function switchFreeCareer(newCareer) {
    const p = state.player;
    if (p.faction) return { ok: false, msg: '需先辞官下野方可转职。' };
    p.career = newCareer; p.rank = 0;
    checkCareerPromotion();
    addLog(`人生转向，立志潜修【${SGData.CAREERS[newCareer].name}】之道！`, true);
    autoSave(); emit();
    return { ok: true };
  }

  function declareIndependence() {
    const p = state.player;
    const city = state.cities[p.city];
    const canRebel = (p.career === 'officer' && p.rank >= 6 && city.faction === p.faction) ||
                     (!p.faction && p.gold >= 3200 && p.fame >= 260);
    if (!canRebel) return { ok: false, msg: '需晋升【太守】以上，或拥有 3200 贯资金与 260 名望方可揭竿起兵！' };

    const oldCityFac = city.faction;
    if (!p.faction) p.gold -= 3200;
    state.factions.player.name = `${p.name}军`;
    state.factions.player.short = p.name.slice(0, 1);
    state.alliances = {};
    p.faction = 'player'; p.career = 'officer'; p.rank = 8; p.mission = null; p.troops = 6500;
    city.faction = 'player'; city.governor = 'player'; city.troops = Math.max(city.troops, 7800);
    // 随行副将一同归附玩家势力
    p.companions.forEach(cid => { if (state.heroes[cid]) state.heroes[cid].faction = 'player'; });
    addLog(`【揭竿而起】你于【${city.name}】竖起「${state.factions.player.name}」大旗，自立为雄霸诸侯，问鼎九州！`, true);
    if (oldCityFac && oldCityFac !== 'player') {
      const left = Object.values(state.cities).filter(c => c.faction === oldCityFac);
      if (left.length === 0) {
        Object.values(state.heroes).forEach(h => { if (h.faction === oldCityFac) h.faction = null; });
        addLog(`【旧主倾覆】${state.factions[oldCityFac]?.name || oldCityFac}尽失城池，旧部悉数流散在野！`, true);
      }
    }
    checkAchievements();
    SGAudio.fanfare();
    autoSave(); emit();
    return { ok: true };
  }

  function interactHero(heroId, action, payload = null) {
    const p = state.player;
    const h = state.heroes[heroId];
    if (!h) return { ok: false, msg: '人物不在' };

    if (action === 'talk') {
      if (p.hp < 8) return { ok: false, msg: '体力不足，请先休整' };
      p.hp -= 8;
      const eff = getEffectiveStats();
      const baseGain = 7 + eff.charm * 0.08 + (p.skills.etiquette || 0) * 3 + rand(0, 4);
      const gain = Math.round(baseGain * (hasLandmark('lm_tongque') ? 1.25 : 1.0));
      h.affinity = clamp(h.affinity + gain, 0, 100);
      gainSkillXp('etiquette', 14);
      advanceDays(1);
      const cardMsg = checkHeroCardUnlock(h);
      SGAudio.click();
      return { ok: true, msg: `与${h.name}煮茶清谈，相谈甚欢（亲密+${gain}）。${cardMsg}` };
    }

    if (action === 'gift') {
      const trIdx = p.treasures.indexOf(payload);
      if (trIdx === -1) return { ok: false, msg: '行囊中无此珍宝' };
      const tr = getTreasureById(payload);
      if (!tr) return { ok: false, msg: '珍宝信息无效' };
      p.treasures.splice(trIdx, 1);
      if (p.equipped[tr.type] === tr.id && !p.treasures.includes(tr.id)) p.equipped[tr.type] = null;
      if (tr.crafted && !p.treasures.includes(tr.id) && state.customTreasures) delete state.customTreasures[tr.id];

      const pers = SGData.PERSONALITIES[h.pers];
      const liked = (pers && pers.likes.includes(tr.type)) || (h.romance && tr.id === 'tr_phoenix_pin');
      const bonusMult = (h.romance && tr.id === 'tr_phoenix_pin') ? 2.0 : (liked ? 1.55 : 0.9);
      const gain = Math.round((tr.grade * 7 + 8) * bonusMult);
      h.affinity = clamp(h.affinity + gain, 0, 100);
      const cardMsg = checkHeroCardUnlock(h);
      addLog(`赠予${h.name}【${tr.name}】，${liked ? '正合其心意，大喜过望' : '对方含笑收下'}（亲密+${gain}）。`, false);
      SGAudio.coin();
      autoSave(); emit();
      return { ok: true, msg: `${h.name}${liked ? '展颜欢喜：“此物深得吾心！”' : '拱手道谢：“多谢厚赠。”'}（亲密+${gain}）${cardMsg}` };
    }

    if (action === 'learn') {
      if (h.affinity < 50) return { ok: false, msg: '需亲密度达到 50 以上方可请教！' };
      if (p.hp < 18) return { ok: false, msg: '体力不足 18' };
      p.hp -= 18;
      if (h.tech && !p.techs.includes(h.tech) && h.affinity >= 65) {
        p.techs.push(h.tech);
        const t = SGData.TECHNIQUES[h.tech];
        advanceDays(3);
        addLog(`得【${h.name}】倾囊相授，习得独门秘技【${t.name}】！`, true);
        SGAudio.fanfare();
        return { ok: true, msg: `${h.name}亲自点拨三日，你豁然贯通，习得秘技【${t.name}】！` };
      }
      const entries = Object.entries(h.skills || {}).sort((a, b) => b[1] - a[1]);
      if (!entries.length) return { ok: false, msg: '对方暂无可授技艺' };
      const bestSkill = entries[0][0];
      const res = gainSkillXp(bestSkill, 58);
      advanceDays(2);
      const sk = SGData.SKILLS.find(x => x.id === bestSkill);
      SGAudio.debateHit();
      return { ok: true, msg: `向${h.name}虚心求教「${sk.name}」，受益匪浅！${res.leveledUp ? `技能晋升至【${SGData.SKILL_RANKS[res.lv]}】！` : '（经验+58）'}` };
    }

    if (action === 'swear') {
      if (h.affinity < 90) return { ok: false, msg: '需亲密度达到 90 方可义结金兰！' };
      if (h.sworn) return { ok: false, msg: '二人早已义结金兰！' };
      h.sworn = true; addFame(45);
      addLog(`与【${h.name}（字${h.zi}）】焚香结拜，义结金兰，声传九州！`, true);
      checkCareerPromotion();
      checkAchievements();
      SGAudio.fanfare();
      autoSave(); emit();
      return { ok: true, msg: `你与${h.name}对天盟誓，结为生死之交！（名望大增，现可邀请同行出征！）` };
    }

    if (action === 'recruit') {
      if (h.faction) return { ok: false, msg: '对方已有主公，非在野之身。' };
      if (!p.faction) return { ok: false, msg: '需先仕官或自立，方可举荐登用！' };
      const eff = getEffectiveStats();
      const chance = clamp(32 + h.affinity * 0.65 + (eff.charm - 60) * 0.5 + (p.skills.rhetoric || 0) * 8, 15, 98);
      advanceDays(2);
      if (Math.random() * 100 < chance) {
        h.faction = p.faction; h.rank = 3;
        p.merit += 95; addFame(30);
        if (p.mission && p.mission.id === 'scout_hero' && p.mission.targetHero === h.id) p.mission.progress = 100;
        addLog(`成功劝说【${h.name}】出山，归入${state.factions[p.faction].name}麾下！（功勋+95）`, true);
        SGAudio.fanfare();
        checkCareerPromotion();
        autoSave(); emit();
        return { ok: true, recruited: true, msg: `${h.name}拱手拜服：“愿随公效犬马之劳！”（成功登用，功勋+95）` };
      } else {
        SGAudio.fail();
        return { ok: false, msg: `${h.name}婉拒道：“尚欲观望时局，容后再议。”（提高亲密度或辩才后再试）` };
      }
    }
    return { ok: false, msg: '未知操作' };
  }

  function checkHeroCardUnlock(h) {
    if (h.affinity >= 80 && !h.cardCollected) {
      h.cardCollected = true;
      if (!state.player.cards.includes(h.id)) state.player.cards.push(h.id);
      addFame(25);
      addLog(`【名将印札】与${h.name}成为莫逆之交，获赠【${h.name}印札】！`, true);
      checkAchievements();
      SGAudio.fanfare();
      return ` ★ 获得【${h.name}印札】！`;
    }
    return '';
  }

  function restAtHome() {
    const p = state.player;
    const hasSpouse = p.spouseId && state.heroes[p.spouseId];
    const days = hasSpouse ? 2 : 3;
    p.hp = p.maxHp;
    let extraMsg = '';
    if (hasSpouse && Math.random() < 0.55) {
      const sp = state.heroes[p.spouseId];
      if (Math.random() < 0.5) {
        p.items.jinchuang = (p.items.jinchuang || 0) + 1;
        extraMsg = `${sp.name}亲手熬制了一瓶【秘传金疮药】放入你的行囊！`;
      } else {
        const sk = Object.keys(sp.skills || {})[0] || 'etiquette';
        gainSkillXp(sk, 30);
        const skName = SGData.SKILLS.find(x => x.id === sk)?.name || '礼法';
        extraMsg = `与${sp.name}灯下论艺，你的「${skName}」经验+30！`;
      }
      addLog(`【宅邸温情】${extraMsg}`, false);
    } else {
      addLog(`于宅邸安眠休养 ${days} 日，精力尽复。`, false);
    }
    advanceDays(days);
    SGAudio.click();
    return { ok: true, days, extraMsg };
  }

  function drinkAtTavern() {
    const p = state.player;
    if (p.gold < 25) return { ok: false, msg: '囊中不足 25 贯！' };
    p.gold -= 25;
    p.hp = clamp(p.hp + 38, 0, p.maxHp);
    const curCity = state.cities[p.city];
    const bestSale = curCity.specialty.map(gid => {
      const g = SGData.GOODS.find(x => x.id === gid);
      const buyP = curCity.prices[gid];
      let bestCity = null, bestDiff = 0;
      Object.values(state.cities).forEach(oc => {
        if (oc.id === curCity.id) return;
        const diff = oc.prices[gid] - buyP;
        if (diff > bestDiff) { bestDiff = diff; bestCity = oc; }
      });
      return { g, bestCity, bestDiff };
    }).sort((a, b) => b.bestDiff - a.bestDiff)[0];

    advanceDays(1);
    SGAudio.coin();
    const tip = bestSale && bestSale.bestCity
      ? `酒客密语：“听闻【${curCity.name}】的【${bestSale.g.name}】运往【${bestSale.bestCity.name}】，每件可净赚约 ${bestSale.bestDiff} 贯！”`
      : '酒肆中众客议论纷纷，皆叹乱世之中唯实力与人脉最重。';
    return { ok: true, tip };
  }

  function treatTavern() {
    const p = state.player;
    if (p.gold < 90) return { ok: false, msg: '做东宴请需 90 贯！' };
    p.gold -= 90;
    const locals = Object.values(state.heroes).filter(h => h.city === p.city);
    locals.forEach(h => {
      h.affinity = clamp(h.affinity + 8, 0, 100);
      checkHeroCardUnlock(h);
    });
    addFame(12);
    advanceDays(1);
    SGAudio.coin();
    return { ok: true, count: locals.length };
  }

  function trainSkillInstant(skillId, cost = 50, xp = 45, days = 4) {
    const p = state.player;
    if (p.gold < cost) return { ok: false, msg: `束脩不足 ${cost} 贯！` };
    if (p.hp < 18) return { ok: false, msg: '体力不足，请先休养或服药！' };
    p.gold -= cost;
    p.hp -= 18;
    const res = gainSkillXp(skillId, xp);
    advanceDays(days);
    SGAudio.click();
    return { ok: true, ...res, xp };
  }

  function captureCity(targetCityId) {
    const p = state.player;
    const city = state.cities[targetCityId];
    if (!city) return;
    const oldFac = city.faction;
    const winFac = p.faction || 'player';
    city.faction = winFac;
    city.governor = (winFac === 'player' || p.rank >= 6) ? 'player' : assignCityGovernor(city, winFac);
    city.troops = Math.max(4500, Math.round(p.troops * 0.85 + 2500));
    city.def = Math.max(50, city.def - 10);
    if (state.alliances && oldFac) delete state.alliances[oldFac];
    p.battleWins += 1; p.merit += 260; addFame(80); p.gold += 450;
    // 同行副将亲密大涨
    p.companions.forEach(cid => boostHero(cid, 12));
    addLog(`【破城大捷】你亲率大军攻克【${city.name}】，威震三军！功勋+260，赏钱450贯。`, true);

    const left = Object.values(state.cities).filter(c => c.faction === oldFac);
    if (left.length === 0) {
      Object.values(state.heroes).forEach(h => { if (h.faction === oldFac) h.faction = null; });
      addLog(`【覆灭强敌】${state.factions[oldFac].name}土崩瓦解，旗下武将悉数归隐在野！`, true);
    }
    checkCareerPromotion();
    checkAchievements();
    SGAudio.fanfare();
    autoSave(); emit();
  }

  // 存档管理
  function autoSave() {
    if (!state) return;
    try { localStorage.setItem(SAVE_PREFIX + 'auto', JSON.stringify(state)); } catch {}
  }

  function saveSlot(slot) {
    if (!state) return false;
    try { localStorage.setItem(SAVE_PREFIX + 'slot_' + slot, JSON.stringify(state)); return true; } catch { return false; }
  }

  function loadSlot(slotKey) {
    try {
      const raw = localStorage.getItem(SAVE_PREFIX + slotKey);
      if (!raw) return false;
      state = ensureV2Fields(JSON.parse(raw));
      emit();
      return true;
    } catch { return false; }
  }

  function getSaveSummaries() {
    const keys = ['auto', 'slot_1', 'slot_2', 'slot_3'];
    return keys.map(k => {
      try {
        const raw = localStorage.getItem(SAVE_PREFIX + k);
        if (!raw) return { key: k, empty: true };
        const d = JSON.parse(raw);
        const cityName = d.cities[d.player.city]?.name || '';
        const cObj = SGData.CAREERS[d.player.career];
        const title = cObj?.ranks[d.player.rank]?.title || '';
        return {
          key: k, empty: false,
          name: d.player.name, zi: d.player.zi,
          date: `${d.year}年${d.month}月${d.day}日`,
          city: cityName, title, gold: d.player.gold
        };
      } catch {
        return { key: k, empty: true };
      }
    });
  }

  function exportSaveString() {
    return state ? btoa(unescape(encodeURIComponent(JSON.stringify(state)))) : '';
  }

  function importSaveString(str) {
    try {
      const parsed = JSON.parse(decodeURIComponent(escape(atob(str.trim()))));
      if (!parsed.player || !parsed.cities) return false;
      state = ensureV2Fields(parsed);
      autoSave(); emit();
      return true;
    } catch { return false; }
  }

  return {
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    getState() { return state; },
    clearState() { state = null; emit(); },
    newGameFromPreset,
    newGameCustom,
    formatDate,
    getSeason,
    getAbsMonth,
    addLog,
    getTreasureById,
    hasLandmark,
    addFame,
    getCombatInitBonuses,
    getEffectiveStats,
    getRankInfo,
    getMaxCargo,
    getUsedCargo,
    getNeighbors,
    findPath,
    getCurrentArcChapter,
    claimArcChapter,
    triggerRandomStoryEvent,
    resolveBranchingChoice,
    toggleCompanion,
    proposeMarriage,
    buyShop,
    buyConsumable,
    useConsumable,
    exploreLandmark,
    buildWorkshop,
    forgeWeapon,
    trainSectDisciples,
    getCityDojoMaster,
    recordDojoVictory,
    craftTeaware,
    hostTeaParty,
    compoundElixir,
    runClinicCharity,
    playDiceGame,
    isAlliedWith,
    developOwnCity,
    formAlliance,
    persuadeSurrender,
    getActiveTournament,
    finishTournament,
    checkAchievements,
    advanceDays,
    gainSkillXp,
    checkCareerPromotion,
    travelTo,
    getGoodPrices,
    buyGood,
    sellGood,
    buyTreasure,
    sellTreasure,
    equipTreasure,
    getAvailableMissions,
    acceptMission,
    workOnMission,
    submitMission,
    joinFaction,
    resignFaction,
    switchFreeCareer,
    declareIndependence,
    interactHero,
    checkHeroCardUnlock,
    restAtHome,
    drinkAtTavern,
    treatTavern,
    trainSkillInstant,
    captureCity,
    saveSlot,
    loadSlot,
    getSaveSummaries,
    exportSaveString,
    importSaveString,
    autoSave
  };
})();
