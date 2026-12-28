/* ==========================================================================
   三国立志传 · 风云录 — 核心游戏模拟引擎 (js/engine.js)
   ========================================================================== */

window.SGEngine = (() => {
  const SAVE_PREFIX = 'sg_risshiden_v1_';
  let state = null;
  const listeners = new Set();

  function emit() {
    listeners.forEach(fn => fn(state));
  }

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function rand(lo, hi) { return Math.floor(Math.random() * (hi - lo + 1)) + lo; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }

  function formatDate(s = state) {
    const season = SGData.SEASONS[Math.floor((s.month - 1) / 3)];
    return `${s.year}年${s.month}月${s.day}日`;
  }

  function getSeason(s = state) {
    return SGData.SEASONS[Math.floor((s.month - 1) / 3)];
  }

  function addLog(text, major = false) {
    if (!state) return;
    state.logs.unshift({
      date: `${state.year}.${state.month}.${state.day}`,
      text,
      major
    });
    if (state.logs.length > 60) state.logs.length = 60;
  }

  function buildInitialWorld() {
    const cities = {};
    SGData.CITIES.forEach(c => {
      cities[c.id] = deepClone(c);
      cities[c.id].prices = {};
      cities[c.id].stock = {};
      cities[c.id].treasures = [];
    });

    const heroes = {};
    SGData.HEROES.forEach(h => {
      heroes[h.id] = deepClone(h);
      heroes[h.id].affinity = 12;
      heroes[h.id].sworn = false;
      heroes[h.id].cardCollected = false;
      heroes[h.id].talkedMonth = -1;
    });

    const factions = deepClone(SGData.FACTIONS);
    return { cities, heroes, factions };
  }

  function refreshMarkets(s) {
    const seasonIdx = Math.floor((s.month - 1) / 3);
    Object.values(s.cities).forEach(city => {
      SGData.GOODS.forEach(g => {
        let mult = 0.92 + Math.random() * 0.18;
        if (city.specialty.includes(g.id)) mult = 0.58 + Math.random() * 0.14;
        else if (city.hotBuy.includes(g.id)) mult = 1.42 + Math.random() * 0.28;
        // 季节波动
        if (seasonIdx === 3 && (g.id === 'fur' || g.id === 'wine')) mult *= 1.15;
        if (seasonIdx === 1 && (g.id === 'tea' || g.id === 'silk')) mult *= 0.92;
        if (s.globalFlags.warBoom && (g.id === 'armor' || g.id === 'horse' || g.id === 'sword')) mult *= 1.16;
        city.prices[g.id] = Math.max(30, Math.round(g.basePrice * mult));
        city.stock[g.id] = city.specialty.includes(g.id) ? rand(18, 32) : rand(4, 12);
      });
      // 刷新3件随机珍宝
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

  function createBaseState(playerConfig) {
    const world = buildInitialWorld();
    // 如果玩家扮演历史名将，移除NPC列表中的同名角色
    if (playerConfig.heroId && world.heroes[playerConfig.heroId]) {
      delete world.heroes[playerConfig.heroId];
    }

    const skillXp = {};
    SGData.SKILLS.forEach(sk => { skillXp[sk.id] = 0; });

    const s = {
      version: 1,
      year: 190,
      month: 2,
      day: 1,
      totalDays: 0,
      cities: world.cities,
      heroes: world.heroes,
      factions: world.factions,
      player: {
        id: 'player',
        heroId: playerConfig.heroId || null,
        name: playerConfig.name,
        zi: playerConfig.zi || '无双',
        motif: playerConfig.motif || 'spear',
        career: playerConfig.career,
        faction: playerConfig.faction,
        city: playerConfig.city,
        rank: playerConfig.rank || 0,
        hp: 100,
        maxHp: 100,
        gold: playerConfig.gold,
        merit: playerConfig.merit || 0,
        fame: playerConfig.fame || 30,
        tradeProfit: 0,
        duelWins: 0,
        debateWins: 0,
        battleWins: 0,
        troops: playerConfig.faction ? 300 : 0,
        stats: deepClone(playerConfig.stats),
        skills: deepClone(playerConfig.skills),
        skillXp,
        techs: [...(playerConfig.techs || ['iron_guard'])],
        cargo: {},       // { goodId: { qty, avgCost } }
        treasures: ['tr_fine_wine'], // 起始自带一坛佳酿方便结交名将
        equipped: { weapon: null, mount: null, book: null, art: null },
        cards: [],       // 收集到的名将印札 heroId[]
        mission: null,
        bounty: null,
        councilPending: !!playerConfig.faction,
        milestones: []
      },
      globalFlags: { warBoom: false },
      triggeredEvents: [],
      cityBounties: [],
      logs: []
    };

    refreshMarkets(s);
    refreshBounties(s);
    state = s;
    addLog(`初平元年春，${s.player.name}（字${s.player.zi}）于【${s.cities[s.player.city].name}】启程，立志扬名三国！`, true);
    if (s.player.faction) {
      addLog(`身属${s.factions[s.player.faction].name}，可先前往【官府】参加评定领取主命。`, false);
    } else {
      addLog(`身为自由之身，可跑商致富、拜访名将、接取酒肆悬赏，或择明主仕官！`, false);
    }
    autoSave();
    emit();
    return state;
  }

  function newGameFromPreset(presetId) {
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
    });
  }

  function newGameCustom({ name, zi, origin, stats }) {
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
    });
  }

  // 计算含装备加成的有效五维属性
  function getEffectiveStats(p = state.player) {
    const out = { ...p.stats };
    Object.values(p.equipped).forEach(tid => {
      if (!tid) return;
      const tr = SGData.TREASURES.find(x => x.id === tid);
      if (!tr || !tr.stat) return;
      Object.entries(tr.stat).forEach(([k, v]) => { out[k] = Math.min(100, (out[k] || 50) + v); });
    });
    return out;
  }

  function getRankInfo(p = state.player) {
    const c = SGData.CAREERS[p.career];
    return c.ranks[clamp(p.rank, 0, c.ranks.length - 1)];
  }

  function getMaxCargo(p = state.player) {
    const merchBonus = p.career === 'merchant' ? (p.rank + 1) * 10 : 0;
    return 14 + (p.skills.commerce || 0) * 6 + merchBonus;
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
    return Math.min(0.55, bonus);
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

  // 推进天数 & 月度结算 & 天下动态AI
  function advanceDays(days) {
    const notices = [];
    for (let i = 0; i < days; i++) {
      state.day += 1;
      state.totalDays += 1;

      // 任务倒计时
      if (state.player.mission) {
        state.player.mission.daysLeft -= 1;
        if (state.player.mission.daysLeft <= 0 && state.player.mission.progress < 100) {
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
    autoSave();
    emit();
    return notices;
  }

  function onNewMonth(notices) {
    const p = state.player;
    // 1. 官职俸禄与月度评定提示
    if (p.career === 'officer' && p.faction) {
      const r = getRankInfo();
      p.gold += r.salary;
      p.councilPending = true;
      addLog(`岁移新月，领得【${r.title}】月俸 ${r.salary} 贯。`, false);
    }

    // 2. 体力自然微恢复
    p.hp = clamp(p.hp + 8 + (p.skills.medicine || 0) * 3, 0, p.maxHp);

    // 3. 刷新行情与悬赏
    refreshMarkets(state);
    refreshBounties(state);

    // 4. 城池自然发展
    Object.values(state.cities).forEach(c => {
      c.troops = Math.min(28000, c.troops + Math.round(180 + c.agri * 3));
      c.food = Math.min(35000, c.food + Math.round(220 + c.agri * 4));
    });

    // 5. 历史大事件触发
    SGData.HIST_EVENTS.forEach(ev => {
      if (state.year === ev.year && state.month === ev.month && !state.triggeredEvents.includes(ev.id)) {
        state.triggeredEvents.push(ev.id);
        addLog(`【天下大势】${ev.title}：${ev.body}`, true);
        notices.push(`天下大势：${ev.title}`);
        if (ev.effect === 'war_boom') state.globalFlags.warBoom = true;
        if (ev.effect === 'wu_boost' && state.cities.jianye) state.cities.jianye.troops += 2200;
        if (ev.effect === 'fame_boost') p.fame += 15;
      }
    });

    // 6. AI 诸侯动态攻伐 (每双月或 55% 几率发生一次交锋)
    if (Math.random() < 0.58) {
      simulateAIFactionWar(notices);
    }

    // 7. 随机在野名士流动（让世界更有活力）
    if (Math.random() < 0.45) {
      const ronins = Object.values(state.heroes).filter(h => !h.faction);
      if (ronins.length) {
        const wanderer = pick(ronins);
        const nb = getNeighbors(wanderer.city);
        if (nb.length) wanderer.city = pick(nb).id;
      }
    }
  }

  function simulateAIFactionWar(notices) {
    const cityList = Object.values(state.cities);
    const candidates = cityList.filter(c => c.faction !== 'player' && c.troops >= 7500);
    if (!candidates.length) return;
    const atkCity = pick(candidates);
    const neighbors = getNeighbors(atkCity.id)
      .map(n => state.cities[n.id])
      .filter(n => n.faction !== atkCity.faction);
    if (!neighbors.length) return;

    const defCity = pick(neighbors);
    // 玩家自己当太守/君主的城池不无预警直接被AI秒占，仅发警戒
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
      const transfer = Math.round(atkCity.troops * 0.42);
      atkCity.troops = Math.max(3000, atkCity.troops - transfer - rand(600, 1400));
      defCity.troops = Math.max(3200, transfer);
      defCity.def = Math.max(40, defCity.def - 12);
      addLog(`【战报】${atkFac.name}挥师攻克${defFac.name}重镇【${defCity.name}】！天下格局再起波澜。`, true);
      notices.push(`${atkFac.name}攻克${defCity.name}`);

      // 若原势力失尽所有城池，旗下将领沦为在野
      const remaining = Object.values(state.cities).filter(c => c.faction === oldFaction);
      if (remaining.length === 0) {
        Object.values(state.heroes).forEach(h => {
          if (h.faction === oldFaction) h.faction = null;
        });
        if (state.player.faction === oldFaction) {
          state.player.faction = null;
          state.player.career = 'ronin';
          state.player.rank = 0;
          state.player.mission = null;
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
      // 最多升至7级大都督，8级需自立
      while (p.rank < 7 && p.merit >= careerObj.ranks[p.rank + 1].merit) {
        p.rank += 1;
        promoted = true;
        const r = careerObj.ranks[p.rank];
        p.fame += 30;
        p.troops = Math.max(p.troops, Math.round(r.maxTroops * 0.5));
        addLog(`【升官晋爵】功勋卓著，主公破格提拔你为【${r.title}】！月俸升至 ${r.salary} 贯。`, true);
        notices.push(`恭喜升迁：${r.title}！`);
        SGAudio.fanfare();
      }
    } else if (p.career === 'merchant') {
      const score = Math.round(p.tradeProfit / 3 + p.gold / 5 + p.fame);
      while (p.rank < careerObj.ranks.length - 1 && score >= careerObj.ranks[p.rank + 1].req) {
        p.rank += 1;
        promoted = true;
        const r = careerObj.ranks[p.rank];
        p.fame += 35;
        addLog(`【商界扬名】商誉远播，九州同行共尊你为【${r.title}】！载货上限大增。`, true);
        notices.push(`商途晋升：${r.title}！`);
        SGAudio.fanfare();
      }
    } else if (p.career === 'ronin') {
      const score = p.fame + p.duelWins * 65 + p.cards.length * 40;
      while (p.rank < careerObj.ranks.length - 1 && score >= careerObj.ranks[p.rank + 1].req) {
        p.rank += 1;
        promoted = true;
        const r = careerObj.ranks[p.rank];
        addLog(`【江湖威名】剑气纵横九州，武林群豪敬称你为【${r.title}】！`, true);
        notices.push(`武道晋升：${r.title}！`);
        SGAudio.fanfare();
      }
    } else if (p.career === 'scholar') {
      const score = p.fame + p.debateWins * 70 + p.cards.length * 55;
      while (p.rank < careerObj.ranks.length - 1 && score >= careerObj.ranks[p.rank + 1].req) {
        p.rank += 1;
        promoted = true;
        const r = careerObj.ranks[p.rank];
        addLog(`【士林清望】海内清议交口称誉，你荣登【${r.title}】之列！`, true);
        notices.push(`名望晋升：${r.title}！`);
        SGAudio.fanfare();
      }
    }

    // 检查是否一统天下
    const playerCities = Object.values(state.cities).filter(c => c.faction === (p.faction || 'player'));
    if (p.faction && playerCities.length === Object.keys(state.cities).length && !p.milestones.includes('unify')) {
      p.milestones.push('unify');
      addLog(`【千古一统】十二名城尽归旌旗之下，四海清平，你的名字将永载三国青史！`, true);
      notices.push(`达成传奇结局：一统九州！`);
      SGAudio.fanfare();
    }
    return promoted;
  }

  // 技能经验增长
  function gainSkillXp(skillId, amount) {
    const p = state.player;
    const curLv = p.skills[skillId] || 0;
    if (curLv >= 4) {
      // 满级转微幅提升对应基础属性
      const statMap = { martial: 'war', cavalry: 'lead', archery: 'war', tactics: 'int', farming: 'pol', commerce: 'pol', rhetoric: 'int', etiquette: 'charm', espionage: 'int', medicine: 'int' };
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
      const statMap = { martial: 'war', cavalry: 'lead', archery: 'war', tactics: 'int', farming: 'pol', commerce: 'pol', rhetoric: 'int', etiquette: 'charm', espionage: 'int', medicine: 'int' };
      const st = statMap[skillId];
      if (st) p.stats[st] = Math.min(100, p.stats[st] + 3);
      addLog(`【技艺精进】「${sk.name}」突破至【${SGData.SKILL_RANKS[p.skills[skillId]]}】，基础能力+3！`, true);
      SGAudio.fanfare();
    }
    return { leveledUp, lv: p.skills[skillId] };
  }

  // 城市移动与途中奇遇
  function travelTo(targetCityId) {
    const p = state.player;
    const route = findPath(p.city, targetCityId);
    if (!route || route.days === 0) return { ok: false, msg: '已在当前城池' };
    const hpCost = Math.min(35, route.days * 3);
    if (p.hp < 8) return { ok: false, msg: '体力不支，请先在宅邸或酒肆休整！' };

    p.hp = Math.max(1, p.hp - hpCost);
    p.city = targetCityId;
    const dest = state.cities[targetCityId];
    refreshBounties(state);
    const notices = advanceDays(route.days);
    addLog(`跋涉 ${route.days} 日，抵达【${dest.name}】（${dest.region}）。`, false);

    // 如果有密函急递悬赏且到达目标城
    if (p.bounty && p.bounty.type === 'deliver' && p.bounty.targetCity === targetCityId) {
      const b = p.bounty;
      p.gold += b.rewardGold;
      p.fame += b.rewardFame;
      p.bounty = null;
      addLog(`将密函送抵【${dest.name}】，完成悬赏！获赏 ${b.rewardGold} 贯、名望+${b.rewardFame}。`, true);
      notices.push(`悬赏完成：+${b.rewardGold}贯！`);
      SGAudio.coin();
    }

    // 28% 几率触发途中奇遇
    let event = null;
    if (Math.random() < 0.30) {
      const roll = Math.random();
      if (roll < 0.35) {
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
          good: g,
          price: cheap,
          qty: 3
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

  // 交易特产
  function buyGood(goodId, qty) {
    const p = state.player;
    const city = state.cities[p.city];
    const price = city.prices[goodId];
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
    autoSave();
    emit();
    return { ok: true, qty: realQty, total: price * realQty };
  }

  function sellGood(goodId, qty) {
    const p = state.player;
    const city = state.cities[p.city];
    const item = p.cargo[goodId];
    if (!item || item.qty <= 0) return { ok: false, msg: '行囊中并无此货。' };
    const realQty = Math.min(qty, item.qty);
    // 算术技能提供额外议价加成
    const commBonus = 1 + (p.skills.commerce || 0) * 0.04;
    const sellPrice = Math.round(city.prices[goodId] * commBonus);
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
    }
    SGAudio.coin();
    autoSave();
    emit();
    return { ok: true, qty: realQty, revenue, profit };
  }

  // 购买/装备珍宝
  function buyTreasure(treasureId) {
    const p = state.player;
    const tr = SGData.TREASURES.find(x => x.id === treasureId);
    if (!tr) return { ok: false, msg: '宝物不存在' };
    if (p.gold < tr.price) return { ok: false, msg: '钱财不足！' };
    p.gold -= tr.price;
    p.treasures.push(tr.id);
    addLog(`于市集珍宝阁购得【${tr.name}】（花费 ${tr.price} 贯）。`, false);
    SGAudio.coin();
    autoSave();
    emit();
    return { ok: true };
  }

  function equipTreasure(treasureId) {
    const p = state.player;
    const tr = SGData.TREASURES.find(x => x.id === treasureId);
    if (!tr || !['weapon', 'mount', 'book', 'art'].includes(tr.type)) return { ok: false, msg: '此物仅可用于赠礼。' };
    if (p.equipped[tr.type] === tr.id) {
      p.equipped[tr.type] = null;
    } else {
      p.equipped[tr.type] = tr.id;
    }
    SGAudio.click();
    autoSave();
    emit();
    return { ok: true };
  }

  // 生成3个可选主命任务
  function getAvailableMissions() {
    const p = state.player;
    const pool = SGData.MISSIONS.filter(m => m.minRank <= p.rank);
    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3).map(m => {
      const obj = deepClone(m);
      obj.daysLeft = m.days;
      obj.progress = 0;
      obj.cityId = p.city;
      if (m.id === 'rumor' || m.id === 'diplomacy') {
        const enemies = Object.values(state.cities).filter(c => c.faction !== p.faction);
        if (enemies.length) {
          const tc = pick(enemies);
          obj.targetCity = tc.id;
          obj.targetName = tc.name;
          obj.desc = m.id === 'rumor'
            ? `前往敌城【${tc.name}】官府或酒肆散布流言，动摇其城防。`
            : `出使【${tc.name}】，舌战游说该城主事者。`;
        }
      } else if (m.id === 'scout_hero') {
        const ronins = Object.values(state.heroes).filter(h => !h.faction);
        if (ronins.length) {
          const th = pick(ronins);
          obj.targetHero = th.id;
          obj.targetCity = th.city;
          obj.desc = `前往【${state.cities[th.city].name}】拜访在野名士【${th.name}】，将其登用入帐！`;
        }
      }
      return obj;
    });
  }

  function acceptMission(missionObj) {
    state.player.mission = deepClone(missionObj);
    state.player.councilPending = false;
    addLog(`于评定席领受主命：【${missionObj.name}】（限期 ${missionObj.daysLeft} 日）。`, true);
    SGAudio.drum();
    autoSave();
    emit();
  }

  // 执行内政类主命一步
  function workOnMission(method = 'normal') {
    const p = state.player;
    const m = p.mission;
    if (!m) return { ok: false, msg: '当前无主命' };
    if (p.hp < 15) return { ok: false, msg: '体力不足，请先休整！' };

    const eff = getEffectiveStats();
    const skLv = p.skills[m.skill] || 0;
    const stVal = eff[m.stat] || 60;
    let gain = Math.round(24 + stVal * 0.25 + skLv * 11 + rand(-4, 9));
    let costGold = 0;
    let days = 4;

    if (method === 'gold') {
      costGold = 120;
      if (p.gold < costGold) return { ok: false, msg: '私囊钱财不足 120 贯！' };
      p.gold -= costGold;
      gain = Math.round(gain * 1.55);
      days = 3;
    } else if (method === 'perfect') {
      // 小游戏高分加成
      gain = Math.round(gain * 1.6);
      days = 3;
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
    p.merit += meritGain;
    p.gold += goldGain;
    p.fame += 18;
    p.mission = null;
    addLog(`圆满缴令【${m.name}】！获功勋 +${meritGain}、赏钱 ${goldGain} 贯${bonusMult > 1 ? '（提前竣工嘉奖！）' : ''}。`, true);
    const notices = [];
    checkCareerPromotion(notices);
    SGAudio.fanfare();
    autoSave();
    emit();
    return { ok: true, meritGain, goldGain, notices };
  }

  // 仕官、辞官、自立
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

    p.faction = factionId;
    p.career = 'officer';
    p.rank = startRank;
    p.merit = SGData.CAREERS.officer.ranks[startRank].merit;
    p.troops = Math.round(SGData.CAREERS.officer.ranks[startRank].maxTroops * 0.6);
    p.councilPending = true;
    const r = getRankInfo();
    addLog(`入仕【${fac.name}】，主公见你气度非凡，特授【${r.title}】一职！`, true);
    SGAudio.fanfare();
    autoSave();
    emit();
    return { ok: true, title: r.title };
  }

  function resignFaction(newCareer = 'ronin') {
    const p = state.player;
    const oldFac = p.faction ? state.factions[p.faction].name : '';
    p.faction = null;
    p.career = newCareer;
    p.rank = 0;
    p.mission = null;
    p.troops = 0;
    addLog(`挂印辞别${oldFac}，转入【${SGData.CAREERS[newCareer].name}】之路，重获自由之身。`, true);
    checkCareerPromotion();
    SGAudio.click();
    autoSave();
    emit();
  }

  function switchFreeCareer(newCareer) {
    const p = state.player;
    if (p.faction) return { ok: false, msg: '需先辞官下野方可转职。' };
    p.career = newCareer;
    p.rank = 0;
    checkCareerPromotion();
    addLog(`人生转向，立志潜修【${SGData.CAREERS[newCareer].name}】之道！`, true);
    autoSave();
    emit();
    return { ok: true };
  }

  function declareIndependence() {
    const p = state.player;
    const city = state.cities[p.city];
    const canRebel = (p.career === 'officer' && p.rank >= 6 && city.faction === p.faction) ||
                     (!p.faction && p.gold >= 3200 && p.fame >= 260);
    if (!canRebel) return { ok: false, msg: '需晋升【太守】以上，或拥有 3200 贯资金与 260 名望方可揭竿起兵！' };

    if (!p.faction) p.gold -= 3200;
    state.factions.player.name = `${p.name}军`;
    state.factions.player.short = p.name.slice(0, 1);
    p.faction = 'player';
    p.career = 'officer';
    p.rank = 8;
    p.mission = null;
    p.troops = 6000;
    city.faction = 'player';
    city.governor = 'player';
    city.troops = Math.max(city.troops, 7500);
    addLog(`【揭竿而起】你于【${city.name}】竖起「${state.factions.player.name}」大旗，自立为雄霸诸侯，问鼎九州！`, true);
    SGAudio.fanfare();
    autoSave();
    emit();
    return { ok: true };
  }

  // 名将互动（交谈、赠礼、请教、登用、结拜）
  function interactHero(heroId, action, payload = null) {
    const p = state.player;
    const h = state.heroes[heroId];
    if (!h) return { ok: false, msg: '人物不在' };

    if (action === 'talk') {
      if (p.hp < 8) return { ok: false, msg: '体力不足，请先休整' };
      p.hp -= 8;
      const eff = getEffectiveStats();
      const gain = Math.round(7 + eff.charm * 0.08 + (p.skills.etiquette || 0) * 3 + rand(0, 4));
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
      const tr = SGData.TREASURES.find(x => x.id === payload);
      // 如果正在装备则卸下
      if (p.equipped[tr.type] === tr.id) p.equipped[tr.type] = null;
      p.treasures.splice(trIdx, 1);

      const pers = SGData.PERSONALITIES[h.pers];
      const liked = pers && pers.likes.includes(tr.type);
      const gain = Math.round((tr.grade * 7 + 8) * (liked ? 1.55 : 0.9));
      h.affinity = clamp(h.affinity + gain, 0, 100);
      const cardMsg = checkHeroCardUnlock(h);
      addLog(`赠予${h.name}【${tr.name}】，${liked ? '正合其心意，大喜过望' : '对方含笑收下'}（亲密+${gain}）。`, false);
      SGAudio.coin();
      autoSave();
      emit();
      return { ok: true, msg: `${h.name}${liked ? '抚掌大喜：“此物深得吾心！”' : '拱手道谢：“多谢厚赠。”'}（亲密+${gain}）${cardMsg}` };
    }

    if (action === 'learn') {
      if (h.affinity < 50) return { ok: false, msg: '需亲密度达到 50 以上方可请教！' };
      if (p.hp < 18) return { ok: false, msg: '体力不足 18' };
      p.hp -= 18;
      // 优先传授奥义，其次传授对方最高技能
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
      h.sworn = true;
      p.fame += 45;
      addLog(`与【${h.name}（字${h.zi}）】焚香结拜，义结金兰，声传九州！`, true);
      SGAudio.fanfare();
      autoSave();
      emit();
      return { ok: true, msg: `你与${h.name}对天盟誓，结为生死之交！（名望+45）` };
    }

    if (action === 'recruit') {
      if (h.faction) return { ok: false, msg: '对方已有主公，非在野之身。' };
      if (!p.faction) return { ok: false, msg: '需先仕官或自立，方可举荐登用！' };
      const eff = getEffectiveStats();
      const chance = clamp(32 + h.affinity * 0.65 + (eff.charm - 60) * 0.5 + (p.skills.rhetoric || 0) * 8, 15, 98);
      advanceDays(2);
      if (Math.random() * 100 < chance) {
        h.faction = p.faction;
        h.rank = 3;
        p.merit += 95;
        p.fame += 30;
        if (p.mission && p.mission.id === 'scout_hero' && p.mission.targetHero === h.id) {
          p.mission.progress = 100;
        }
        addLog(`成功劝说【${h.name}】出山，归入${state.factions[p.faction].name}麾下！（功勋+95）`, true);
        SGAudio.fanfare();
        checkCareerPromotion();
        autoSave();
        emit();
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
      state.player.fame += 25;
      addLog(`【名将印札】与${h.name}成为莫逆之交，获赠【${h.name}印札】！`, true);
      SGAudio.fanfare();
      return ` ★ 获得【${h.name}印札】！`;
    }
    return '';
  }

  // 宅邸休养 & 酒肆小憩/宴请
  function restAtHome() {
    const p = state.player;
    p.hp = p.maxHp;
    advanceDays(3);
    addLog(`于宅邸安眠休养三日，精力尽复。`, false);
    SGAudio.click();
    return { ok: true };
  }

  function drinkAtTavern() {
    const p = state.player;
    if (p.gold < 25) return { ok: false, msg: '囊中不足 25 贯！' };
    p.gold -= 25;
    p.hp = clamp(p.hp + 38, 0, p.maxHp);
    // 生成一条实用商路情报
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
    p.fame += 12;
    advanceDays(1);
    SGAudio.coin();
    return { ok: true, count: locals.length };
  }

  function trainSkillInstant(skillId, cost = 50, xp = 45, days = 4) {
    const p = state.player;
    if (p.gold < cost) return { ok: false, msg: `束脩不足 ${cost} 贯！` };
    if (p.hp < 18) return { ok: false, msg: '体力不足，请先休养！' };
    p.gold -= cost;
    p.hp -= 18;
    const res = gainSkillXp(skillId, xp);
    advanceDays(days);
    SGAudio.click();
    return { ok: true, ...res, xp };
  }

  // 攻城战胜利结算
  function captureCity(targetCityId) {
    const p = state.player;
    const city = state.cities[targetCityId];
    if (!city) return;
    const oldFac = city.faction;
    const winFac = p.faction || 'player';
    city.faction = winFac;
    city.troops = Math.max(4500, Math.round(p.troops * 0.85 + 2500));
    city.def = Math.max(50, city.def - 10);
    p.battleWins += 1;
    p.merit += 260;
    p.fame += 80;
    p.gold += 450;
    addLog(`【破城大捷】你亲率大军攻克【${city.name}】，威震三军！功勋+260，赏钱450贯。`, true);

    // 原势力是否覆灭
    const left = Object.values(state.cities).filter(c => c.faction === oldFac);
    if (left.length === 0) {
      Object.values(state.heroes).forEach(h => { if (h.faction === oldFac) h.faction = null; });
      addLog(`【覆灭强敌】${state.factions[oldFac].name}土崩瓦解，旗下武将悉数归隐在野！`, true);
    }
    checkCareerPromotion();
    SGAudio.fanfare();
    autoSave();
    emit();
  }

  // 存档管理
  function autoSave() {
    if (!state) return;
    try { localStorage.setItem(SAVE_PREFIX + 'auto', JSON.stringify(state)); } catch {}
  }

  function saveSlot(slot) {
    if (!state) return false;
    try {
      localStorage.setItem(SAVE_PREFIX + 'slot_' + slot, JSON.stringify(state));
      return true;
    } catch { return false; }
  }

  function loadSlot(slotKey) {
    try {
      const raw = localStorage.getItem(SAVE_PREFIX + slotKey);
      if (!raw) return false;
      state = JSON.parse(raw);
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
          key: k,
          empty: false,
          name: d.player.name,
          zi: d.player.zi,
          date: `${d.year}年${d.month}月${d.day}日`,
          city: cityName,
          title,
          gold: d.player.gold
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
      state = parsed;
      autoSave();
      emit();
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
    addLog,
    getEffectiveStats,
    getRankInfo,
    getMaxCargo,
    getUsedCargo,
    getNeighbors,
    findPath,
    advanceDays,
    gainSkillXp,
    checkCareerPromotion,
    travelTo,
    buyGood,
    sellGood,
    buyTreasure,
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
