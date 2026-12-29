/* ==========================================================================
   三国立志传 · 风云录 — 单挑 / 舌战 / 合战 / 修炼博弈引擎 (js/combat.js)
   ========================================================================== */

window.SGCombat = (() => {
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function rand(lo, hi) { return Math.floor(Math.random() * (hi - lo + 1)) + lo; }

  /* ------------------------------------------------------------------------
     1. 武将单挑引擎 (太阁风招式克制 + 斗志奥义)
     克制关系: heavy(猛击) > guard(架招) > quick(快斩) > heavy(猛击)
     ------------------------------------------------------------------------ */
  function createDuel({ playerName, playerWar, playerSkill, playerTechs, enemyName, enemyWar, enemySkill = 2, enemyTech = null, initSpirit = 30, onFinish }) {
    const pMaxHp = 110 + Math.round(playerWar * 0.9) + playerSkill * 12;
    const eMaxHp = 105 + Math.round(enemyWar * 0.9) + enemySkill * 10;

    const duel = {
      type: 'duel',
      round: 1,
      done: false,
      winner: null,
      lastPDmg: 0,
      lastEDmg: 0,
      lastTag: '',
      player: { name: playerName, war: playerWar, skill: playerSkill, hp: pMaxHp, maxHp: pMaxHp, spirit: clamp(initSpirit, 0, 100), techs: playerTechs.filter(id => SGData.TECHNIQUES[id]?.mode === 'duel') },
      enemy:  { name: enemyName,  war: enemyWar,  skill: enemySkill,  hp: eMaxHp, maxHp: eMaxHp, spirit: 25, tech: (enemyTech && SGData.TECHNIQUES[enemyTech]?.mode === 'duel') ? enemyTech : null },
      enemyIntent: 'heavy',
      intentHint: '',
      log: `战鼓擂响！${playerName}与${enemyName}策马出阵，一决雌雄！`,
      onFinish
    };

    function rollIntent() {
      const moves = ['heavy', 'quick', 'guard', 'focus'];
      if (duel.enemy.spirit >= 45 && duel.enemy.tech && Math.random() < 0.45) {
        duel.enemyIntent = 'ult';
      } else {
        const w = duel.enemy.spirit < 25 ? [0.3, 0.3, 0.2, 0.2] : [0.35, 0.35, 0.22, 0.08];
        const r = Math.random();
        let acc = 0;
        duel.enemyIntent = moves[0];
        for (let i = 0; i < moves.length; i++) {
          acc += w[i];
          if (r <= acc) { duel.enemyIntent = moves[i]; break; }
        }
      }
      // 玩家武艺越高，洞察破绽越准
      const accurate = Math.random() < (0.52 + duel.player.skill * 0.1);
      const shown = accurate ? duel.enemyIntent : moves[rand(0, 2)];
      const eTechName = duel.enemy.tech ? SGData.TECHNIQUES[duel.enemy.tech]?.name : '绝世奥义';
      const hints = {
        heavy: `${duel.enemy.name}沉肩提刃，似欲施展刚猛重击！`,
        quick: `${duel.enemy.name}脚步微错，似要抢攻快斩！`,
        guard: `${duel.enemy.name}横兵守门，严阵架招以待！`,
        focus: `${duel.enemy.name}深吸一口气，正在暗聚斗志！`,
        ult:   `${duel.enemy.name}杀气暴涨，蓄势欲发【${eTechName}】！`
      };
      duel.intentHint = hints[shown] || '';
    }

    rollIntent();

    duel.act = (action, techId = null) => {
      if (duel.done) return duel;
      const p = duel.player;
      const e = duel.enemy;
      const eAct = duel.enemyIntent;
      let pDmg = 0, eDmg = 0;
      const lines = [];

      const baseP = Math.round(16 + p.war * 0.24 + p.skill * 3 + rand(-2, 4));
      const baseE = Math.round(15 + e.war * 0.23 + e.skill * 2.5 + rand(-2, 4));
      const eTechName = e.tech ? SGData.TECHNIQUES[e.tech]?.name : '绝技';

      // 奥义施放
      if (action === 'ult' && techId) {
        const t = SGData.TECHNIQUES[techId];
        if (!t || p.spirit < t.cost) return duel;
        p.spirit -= t.cost;
        pDmg = Math.round(baseP * t.power * (eAct === 'guard' && t.effect !== 'pierce' ? 0.72 : 1.05));
        lines.push(`【奥义·${t.name}】寒光乍现，重创${e.name} ${pDmg} 点气血！`);
        if (t.effect === 'heal' || t.effect === 'drain') {
          const heal = Math.round(p.maxHp * 0.14);
          p.hp = clamp(p.hp + heal, 0, p.maxHp);
          lines.push(`气势回涌，恢复 ${heal} 点体力！`);
        }
        if (t.effect === 'stun') {
          e.spirit = Math.max(0, e.spirit - 25);
          lines.push(`敌方心神剧震，斗志大挫！`);
        }
        if (eAct === 'heavy' || eAct === 'quick' || eAct === 'ult') {
          if (eAct === 'ult') e.spirit = Math.max(0, e.spirit - 40);
          eDmg = Math.round(baseE * (eAct === 'ult' ? 1.15 : 0.65));
          lines.push(`${e.name}${eAct === 'ult' ? `反祭【${eTechName}】` : '仓促反击'}，造成 ${eDmg} 点伤害。`);
        }
        SGAudio.clash();
      } else if (action === 'focus') {
        p.spirit = clamp(p.spirit + 35, 0, 100);
        const heal = Math.round(p.maxHp * 0.08);
        p.hp = clamp(p.hp + heal, 0, p.maxHp);
        lines.push(`你凝神蓄势（斗志+35，气血+${heal}）。`);
        if (eAct === 'heavy' || eAct === 'quick' || eAct === 'ult') {
          eDmg = Math.round(baseE * (eAct === 'ult' ? 1.55 : 1.05));
          if (eAct === 'ult') e.spirit = Math.max(0, e.spirit - 40);
          lines.push(`${e.name}${eAct === 'ult' ? `趁隙施展【${eTechName}】` : '趁隙进逼'}，击中你 ${eDmg} 点！`);
        } else {
          e.spirit = clamp(e.spirit + 22, 0, 100);
          lines.push(`${e.name}亦按兵不动，双方剑拔弩张。`);
        }
        SGAudio.click();
      } else {
        // 标准招式三角博弈
        const beats = { heavy: 'guard', guard: 'quick', quick: 'heavy' };
        const names = { heavy: '猛击', quick: '快斩', guard: '架招', focus: '蓄势', ult: '绝技' };

        if (eAct === 'ult') {
          e.spirit = Math.max(0, e.spirit - 40);
          const mult = action === 'guard' ? 0.85 : 1.5;
          eDmg = Math.round(baseE * mult);
          pDmg = action === 'guard' ? Math.round(baseP * 0.45) : Math.round(baseP * 0.75);
          lines.push(`${e.name}祭出【${eTechName}】猛攻！你以${names[action]}迎击，互损气血（敌-${pDmg}，我-${eDmg}）。`);
        } else if (eAct === 'focus') {
          e.spirit = clamp(e.spirit + 22, 0, 100);
          pDmg = action === 'guard' ? 0 : Math.round(baseP * 1.15);
          p.spirit = clamp(p.spirit + 16, 0, 100);
          lines.push(pDmg > 0
            ? `${e.name}正欲蓄势，你一记${names[action]}抢先击破，造成 ${pDmg} 点伤害！`
            : `双方各自蓄势防御，气势暗涌。`);
        } else if (beats[action] === eAct) {
          // 玩家克制敌方！
          pDmg = Math.round(baseP * (action === 'guard' ? 1.15 : 1.38));
          eDmg = Math.round(baseE * 0.25);
          p.spirit = clamp(p.spirit + 24, 0, 100);
          e.spirit = clamp(e.spirit + 10, 0, 100);
          lines.push(`【克制成功！】你的${names[action]}完美压制${e.name}的${names[eAct]}！重创 ${pDmg} 点（仅受 ${eDmg} 轻伤）。`);
        } else if (beats[eAct] === action) {
          // 敌方克制玩家
          eDmg = Math.round(baseE * (eAct === 'guard' ? 1.1 : 1.32));
          pDmg = Math.round(baseP * 0.3);
          p.spirit = clamp(p.spirit + 14, 0, 100);
          e.spirit = clamp(e.spirit + 22, 0, 100);
          lines.push(`【遭敌看破】${e.name}以${names[eAct]}化解你的${names[action]}！你失血 ${eDmg} 点（反伤敌 ${pDmg}）。`);
        } else {
          // 同招相撞
          pDmg = action === 'guard' ? 0 : Math.round(baseP * 0.85);
          eDmg = action === 'guard' ? 0 : Math.round(baseE * 0.85);
          p.spirit = clamp(p.spirit + 18, 0, 100);
          e.spirit = clamp(e.spirit + 18, 0, 100);
          lines.push(action === 'guard'
            ? `双方各自横兵相持，斗志俱增！`
            : `刀光剑影正面对撼！你伤敌 ${pDmg}，亦受 ${eDmg} 点震伤。`);
        }
        SGAudio.clash();
      }

      e.hp = clamp(e.hp - pDmg, 0, e.maxHp);
      p.hp = clamp(p.hp - eDmg, 0, p.maxHp);
      duel.lastPDmg = pDmg;
      duel.lastEDmg = eDmg;
      duel.lastTag = pDmg > eDmg ? 'win' : (eDmg > pDmg ? 'hit' : 'even');
      duel.log = lines.join(' ');
      duel.round += 1;

      if (e.hp <= 0 || p.hp <= 0) {
        duel.done = true;
        duel.winner = e.hp <= 0 ? 'player' : 'enemy';
        duel.log += duel.winner === 'player'
          ? ` 【大获全胜！】${e.name}兵刃脱手，拱手认输！`
          : ` 【惜败阵前】力战不敌，只得拨马暂退。`;
        if (duel.winner === 'player') SGAudio.fanfare();
        else SGAudio.fail();
      } else {
        rollIntent();
      }
      return duel;
    };

    return duel;
  }

  /* ------------------------------------------------------------------------
     2. 谋士舌战引擎 (大义 > 利害 > 情理 > 大义 + 辩论奥义)
     ------------------------------------------------------------------------ */
  function createDebate({ playerName, playerInt, playerSkill, playerTechs, enemyName, enemyInt, enemySkill = 2, topic = '天下大势', initSpirit = 30, onFinish }) {
    const pMax = 100 + Math.round(playerInt * 0.85) + playerSkill * 12;
    const eMax = 96 + Math.round(enemyInt * 0.85) + enemySkill * 10;

    const debate = {
      type: 'debate',
      topic,
      round: 1,
      done: false,
      winner: null,
      lastPDmg: 0,
      lastEDmg: 0,
      lastTag: '',
      player: { name: playerName, int: playerInt, skill: playerSkill, hp: pMax, maxHp: pMax, spirit: clamp(initSpirit, 0, 100), techs: playerTechs.filter(id => SGData.TECHNIQUES[id]?.mode === 'debate') },
      enemy:  { name: enemyName,  int: enemyInt,  skill: enemySkill,  hp: eMax, maxHp: eMax, spirit: 20 },
      enemyIntent: 'righteous',
      intentHint: '',
      log: `围绕「${topic}」，${playerName}与${enemyName}展开针锋相对的唇枪舌剑！`,
      onFinish
    };

    function rollIntent() {
      const moves = ['righteous', 'interest', 'empathy'];
      debate.enemyIntent = moves[rand(0, 2)];
      const accurate = Math.random() < (0.55 + debate.player.skill * 0.1);
      const shown = accurate ? debate.enemyIntent : moves[rand(0, 2)];
      const hints = {
        righteous: `${enemyName}正色肃容，似欲援引【大义】压人！`,
        interest:  `${enemyName}冷笑连连，准备以【利害】得失发难！`,
        empathy:   `${enemyName}语气温婉，似将以【情理】动摇人心！`
      };
      debate.intentHint = hints[shown];
    }
    rollIntent();

    debate.act = (action, techId = null) => {
      if (debate.done) return debate;
      const p = debate.player, e = debate.enemy;
      const eAct = debate.enemyIntent;
      const baseP = Math.round(17 + p.int * 0.24 + p.skill * 3.2 + rand(-2, 4));
      const baseE = Math.round(16 + e.int * 0.23 + e.skill * 2.5 + rand(-2, 4));
      let pDmg = 0, eDmg = 0;
      const names = { righteous: '大义', interest: '利害', empathy: '情理' };
      const beats = { righteous: 'interest', interest: 'empathy', empathy: 'righteous' };

      if (action === 'ult' && techId) {
        const t = SGData.TECHNIQUES[techId];
        if (!t || p.spirit < t.cost) return debate;
        p.spirit -= t.cost;
        if (t.id === 'calm_lute') {
          const heal = Math.round(p.maxHp * 0.25);
          p.hp = clamp(p.hp + heal, 0, p.maxHp);
          pDmg = Math.round(baseP * 0.95);
          debate.log = `【${t.name}】你从容不迫，心神大定（论势+${heal}），顺势反诘令敌折损 ${pDmg}！`;
        } else if (t.id === 'ghost_stratagem') {
          pDmg = Math.round(baseP * t.power);
          eDmg = Math.round(baseE * 0.25);
          p.spirit = clamp(p.spirit + 15, 0, 100);
          debate.log = `【${t.name}】连环奇谋环环相扣！重挫${e.name} ${pDmg} 点论势，且回涌才气+15！`;
        } else {
          pDmg = Math.round(baseP * t.power);
          eDmg = Math.round(baseE * 0.3);
          debate.log = `【${t.name}】妙语连珠、字字诛心！直击${e.name}要害，折其论势 ${pDmg} 点！`;
        }
        SGAudio.debateHit();
      } else if (action === 'focus') {
        p.spirit = clamp(p.spirit + 38, 0, 100);
        const heal = Math.round(p.maxHp * 0.08);
        p.hp = clamp(p.hp + heal, 0, p.maxHp);
        eDmg = Math.round(baseE * 0.8);
        debate.log = `你闭目凝思、暗蓄辞锋（才气+38，论势+${heal}），承受了对方一轮攻势（-${eDmg}）。`;
        SGAudio.click();
      } else {
        if (beats[action] === eAct) {
          pDmg = Math.round(baseP * 1.4);
          eDmg = Math.round(baseE * 0.25);
          p.spirit = clamp(p.spirit + 25, 0, 100);
          debate.log = `【一针见血！】你的「${names[action]}」直克对方「${names[eAct]}」！${e.name}词穷受挫（敌-${pDmg}，我-${eDmg}）。`;
        } else if (beats[eAct] === action) {
          eDmg = Math.round(baseE * 1.32);
          pDmg = Math.round(baseP * 0.35);
          p.spirit = clamp(p.spirit + 15, 0, 100);
          debate.log = `【反遭诘难】${e.name}以「${names[eAct]}」反驳你的「${names[action]}」，你略处下风（我-${eDmg}，敌-${pDmg}）。`;
        } else {
          pDmg = Math.round(baseP * 0.85);
          eDmg = Math.round(baseE * 0.85);
          p.spirit = clamp(p.spirit + 20, 0, 100);
          debate.log = `双方皆持「${names[action]}」侃侃而谈，旗鼓相当（敌-${pDmg}，我-${eDmg}）。`;
        }
        SGAudio.debateHit();
      }

      e.hp = clamp(e.hp - pDmg, 0, e.maxHp);
      p.hp = clamp(p.hp - eDmg, 0, p.maxHp);
      debate.lastPDmg = pDmg;
      debate.lastEDmg = eDmg;
      debate.lastTag = pDmg > eDmg ? 'win' : (eDmg > pDmg ? 'hit' : 'even');
      debate.round += 1;

      if (e.hp <= 0 || p.hp <= 0) {
        debate.done = true;
        debate.winner = e.hp <= 0 ? 'player' : 'enemy';
        debate.log += debate.winner === 'player'
          ? ` 【舌战完胜！】${e.name}拱手叹服：“公之高论，某甘拜下风！”`
          : ` 【论战失利】言辞稍逊一筹，只得暂作收场。`;
        if (debate.winner === 'player') SGAudio.fanfare();
        else SGAudio.fail();
      } else {
        rollIntent();
      }
      return debate;
    };
    return debate;
  }

  /* ------------------------------------------------------------------------
     3. 战棋合战引擎 (6列 x 5行 竖屏手机优化战棋)
     ------------------------------------------------------------------------ */
  function createTacticalBattle({ playerName, playerStats, playerSkills, playerTechs, playerTroops, targetCity, enemyLeader, companions = [], initCommandPts = 40, onFinish }) {
    const COLS = 6, ROWS = 5;
    // 构建地形图
    const terrain = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        if (r === 0 && c === 2) row.push('camp');
        else if (r === 4 && c === 3) row.push('camp');
        else if ((r === 2 && (c === 1 || c === 4)) || (r === 1 && c === 4)) row.push('forest');
        else if ((r === 2 && c === 2) || (r === 3 && c === 1)) row.push('hill');
        else row.push('plain');
      }
      terrain.push(row);
    }

    const compBonus = companions.length * 450;
    const totalAlly = Math.max(1800, (playerTroops || 2400) + compBonus);
    const totalEnemy = Math.max(2200, Math.min(9500, Math.round(targetCity.troops * 0.55)));
    const eLead = enemyLeader ? enemyLeader.lead : 75;
    const eWar = enemyLeader ? enemyLeader.war : 74;

    const c1 = companions[0] || null;
    const c2 = companions[1] || null;

    const units = [
      { id: 'a1', side: 'ally',  name: playerName.slice(0, 2), type: 'cav',  typeLabel: '骑', r: 4, c: 3, hp: Math.round(totalAlly * 0.42), maxHp: Math.round(totalAlly * 0.42), atk: playerStats.lead * 0.55 + playerStats.war * 0.45 + (playerSkills.cavalry || 0) * 5, move: 2, range: 1, moved: false, acted: false },
      c1
        ? { id: 'a2', side: 'ally', name: c1.name.slice(0, 2), type: c1.motif === 'bow' ? 'arch' : 'cav', typeLabel: c1.motif === 'bow' ? '弓' : '将', r: 4, c: 1, hp: Math.round(totalAlly * 0.31), maxHp: Math.round(totalAlly * 0.31), atk: c1.lead * 0.52 + Math.max(c1.war, c1.int) * 0.48 + 14, move: c1.motif === 'bow' ? 1 : 2, range: c1.motif === 'bow' ? 2 : 1, moved: false, acted: false }
        : { id: 'a2', side: 'ally', name: '前锋',               type: 'inf',  typeLabel: '步', r: 4, c: 1, hp: Math.round(totalAlly * 0.31), maxHp: Math.round(totalAlly * 0.31), atk: playerStats.lead * 0.6 + 24, move: 2, range: 1, moved: false, acted: false },
      c2
        ? { id: 'a3', side: 'ally', name: c2.name.slice(0, 2), type: 'arch', typeLabel: '副', r: 4, c: 4, hp: Math.round(totalAlly * 0.27), maxHp: Math.round(totalAlly * 0.27), atk: c2.lead * 0.5 + Math.max(c2.war, c2.int) * 0.48 + 14, move: 1, range: 2, moved: false, acted: false }
        : { id: 'a3', side: 'ally', name: '弓营',               type: 'arch', typeLabel: '弓', r: 4, c: 4, hp: Math.round(totalAlly * 0.27), maxHp: Math.round(totalAlly * 0.27), atk: playerStats.lead * 0.5 + 22 + (playerSkills.archery || 0) * 6, move: 1, range: 2, moved: false, acted: false },

      { id: 'e1', side: 'enemy', name: (enemyLeader ? enemyLeader.name : '守将').slice(0, 2), type: 'inf', typeLabel: '守', r: 0, c: 2, hp: Math.round(totalEnemy * 0.42), maxHp: Math.round(totalEnemy * 0.42), atk: eLead * 0.55 + eWar * 0.4, move: 1, range: 1, moved: false, acted: false },
      { id: 'e2', side: 'enemy', name: '骁骑',                 type: 'cav',  typeLabel: '骑', r: 1, c: 1, hp: Math.round(totalEnemy * 0.31), maxHp: Math.round(totalEnemy * 0.31), atk: eLead * 0.55 + 20, move: 2, range: 1, moved: false, acted: false },
      { id: 'e3', side: 'enemy', name: '弩手',                 type: 'arch', typeLabel: '弓', r: 1, c: 4, hp: Math.round(totalEnemy * 0.27), maxHp: Math.round(totalEnemy * 0.27), atk: eLead * 0.48 + 20, move: 1, range: 2, moved: false, acted: false }
    ];

    const battle = {
      type: 'battle',
      cols: COLS,
      rows: ROWS,
      terrain,
      units,
      turn: 1,
      commandPts: clamp(initCommandPts, 0, 100),
      selectedId: 'a1',
      targetCity,
      techs: playerTechs.filter(id => SGData.TECHNIQUES[id]?.mode === 'battle'),
      done: false,
      winner: null,
      log: `【${targetCity.name}攻城战】全军列阵！点击己方部队，按绿框移动或红框进攻敌军！`,
      onFinish
    };

    function dist(r1, c1, r2, c2) { return Math.abs(r1 - r2) + Math.abs(c1 - c2); }
    function unitAt(r, c) { return battle.units.find(u => u.hp > 0 && u.r === r && u.c === c); }

    battle.getSelected = () => battle.units.find(u => u.id === battle.selectedId && u.hp > 0) || null;

    battle.getReachable = (u) => {
      if (!u || u.acted || u.moved || u.side !== 'ally') return [];
      const cells = [];
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (dist(u.r, u.c, r, c) <= u.move && !unitAt(r, c)) cells.push(`${r},${c}`);
        }
      }
      return cells;
    };

    battle.getAttackable = (u) => {
      if (!u || u.acted || u.side !== 'ally') return [];
      return battle.units
        .filter(e => e.side === 'enemy' && e.hp > 0 && dist(u.r, u.c, e.r, e.c) <= u.range)
        .map(e => `${e.r},${e.c}`);
    };

    function dealDamage(attacker, defender, mult = 1.0) {
      const defTerr = battle.terrain[defender.r][defender.c];
      const atkTerr = battle.terrain[attacker.r][attacker.c];
      let mod = mult;
      if (defTerr === 'forest') mod *= 0.82;
      if (defTerr === 'camp') mod *= 0.78;
      if (atkTerr === 'hill') mod *= 1.15;
      // 兵种相克: 骑 > 弓 > 步 > 骑
      if ((attacker.type === 'cav' && defender.type === 'arch') ||
          (attacker.type === 'arch' && defender.type === 'inf') ||
          (attacker.type === 'inf' && defender.type === 'cav')) {
        mod *= 1.22;
      }
      const scale = 0.55 + 0.45 * (attacker.hp / attacker.maxHp);
      const dmg = Math.max(120, Math.round((attacker.atk * 5.2 + rand(-35, 55)) * scale * mod));
      defender.hp = Math.max(0, defender.hp - dmg);
      return dmg;
    }

    function checkEnd() {
      const allies = battle.units.filter(u => u.side === 'ally' && u.hp > 0);
      const enemies = battle.units.filter(u => u.side === 'enemy' && u.hp > 0);
      if (enemies.length === 0) {
        battle.done = true;
        battle.winner = 'player';
        battle.log = `【大破敌阵！】敌军全线溃散，【${targetCity.name}】城门大开！`;
        SGAudio.fanfare();
        return true;
      }
      if (allies.length === 0 || battle.turn > 12) {
        battle.done = true;
        battle.winner = 'enemy';
        battle.log = battle.turn > 12 ? `久攻不下粮草告急，只得鸣金收兵。` : `我军主力受挫，被迫退回本城休整。`;
        SGAudio.fail();
        return true;
      }
      return false;
    }

    battle.clickCell = (r, c) => {
      if (battle.done) return battle;
      const clicked = unitAt(r, c);
      const sel = battle.getSelected();

      // 选中己方部队（若再次点击已移动待攻击的当前部队，则原地待命结束行动）
      if (clicked && clicked.side === 'ally') {
        if (sel && clicked.id === sel.id && sel.moved && !sel.acted) {
          sel.acted = true;
          battle.log = `【${sel.name}】原地待命。`;
          SGAudio.click();
          autoSelectNext();
          return battle;
        }
        battle.selectedId = clicked.id;
        SGAudio.click();
        return battle;
      }

      if (!sel || sel.acted) return battle;

      // 攻击敌方
      if (clicked && clicked.side === 'enemy' && dist(sel.r, sel.c, r, c) <= sel.range) {
        const dmg = dealDamage(sel, clicked, 1.0);
        let counterMsg = '';
        if (clicked.hp > 0 && dist(sel.r, sel.c, r, c) <= clicked.range) {
          const back = dealDamage(clicked, sel, 0.55);
          counterMsg = `，遭反击损兵 ${back}`;
        }
        sel.moved = true;
        sel.acted = true;
        battle.commandPts = clamp(battle.commandPts + 16, 0, 100);
        battle.log = `【${sel.name}】攻打敌军【${clicked.name}】，歼敌 ${dmg}${counterMsg}！`;
        SGAudio.clash();
        if (!checkEnd()) autoSelectNext();
        return battle;
      }

      // 移动到空格（每回合每支队伍仅限移动一次！）
      if (!clicked && !sel.moved && dist(sel.r, sel.c, r, c) <= sel.move) {
        sel.r = r; sel.c = c;
        sel.moved = true;
        const canStillAtk = battle.getAttackable(sel).length > 0;
        if (!canStillAtk) sel.acted = true;
        battle.commandPts = clamp(battle.commandPts + 8, 0, 100);
        battle.log = canStillAtk
          ? `【${sel.name}】推进到位！请点击红框发起进攻（或再点自身待命）！`
          : `【${sel.name}】进驻阵地。`;
        SGAudio.drum();
        if (!canStillAtk) autoSelectNext();
        return battle;
      }

      return battle;
    };

    function autoSelectNext() {
      const next = battle.units.find(u => u.side === 'ally' && u.hp > 0 && !u.acted);
      if (next) battle.selectedId = next.id;
      else battle.endPlayerTurn();
    }

    battle.useTech = (techId) => {
      if (battle.done) return battle;
      const t = SGData.TECHNIQUES[techId];
      if (!t || battle.commandPts < t.cost) return battle;
      battle.commandPts -= t.cost;
      const enemies = battle.units.filter(u => u.side === 'enemy' && u.hp > 0);
      const allies = battle.units.filter(u => u.side === 'ally' && u.hp > 0);

      if (t.id === 'rally_drum') {
        allies.forEach(a => { a.hp = clamp(a.hp + Math.round(a.maxHp * 0.2), 0, a.maxHp); a.acted = false; a.moved = false; });
        if (!battle.getSelected() && allies[0]) battle.selectedId = allies[0].id;
        battle.log = `【战法·${t.name}】战鼓震天！全军重整旗鼓恢复兵力，并可再度行动！`;
        SGAudio.fanfare();
      } else if (t.id === 'white_cloak') {
        let total = 0;
        enemies.forEach(e => {
          const d = Math.round(380 + (playerStats.int || 75) * 4.8 + (playerSkills.espionage || 0) * 110);
          e.hp = Math.max(0, e.hp - d);
          total += d;
        });
        allies.forEach(a => { a.acted = false; a.moved = false; });
        if (!battle.getSelected() && allies[0]) battle.selectedId = allies[0].id;
        battle.log = `【战法·${t.name}】白衣奇兵暗渡突袭，敌军大乱折损 ${total} 兵马，我军全员乘胜再动！`;
        SGAudio.fanfare();
      } else if (t.id === 'taiping_art') {
        let total = 0;
        enemies.forEach(e => {
          const d = Math.round(420 + (playerStats.int || 78) * 5.2 + (playerSkills.tactics || 0) * 115);
          e.hp = Math.max(0, e.hp - d);
          total += d;
        });
        battle.log = `【奇术·${t.name}】黑云压城、天雷滚滚！敌全军共折损 ${total} 兵马，阵脚大乱！`;
        SGAudio.fanfare();
      } else if (t.id === 'fire_attack' || t.id === 'arrow_volley') {
        let total = 0;
        enemies.forEach(e => {
          const d = Math.round(320 + (playerStats.int || 70) * 4.5 + (playerSkills.tactics || 0) * 90);
          e.hp = Math.max(0, e.hp - d);
          total += d;
        });
        battle.log = `【战法·${t.name}】烈焰箭雨席卷敌阵，敌全军共折损 ${total} 兵马！`;
        SGAudio.clash();
      } else {
        const lead = battle.getSelected() || allies[0];
        if (lead && enemies.length) {
          enemies.sort((a, b) => dist(lead.r, lead.c, a.r, a.c) - dist(lead.r, lead.c, b.r, b.c));
          const target = enemies[0];
          const dmg = dealDamage(lead, target, 1.75);
          battle.log = `【战法·${t.name}】全军突击直破【${target.name}】，猛歼 ${dmg} 兵马！`;
          SGAudio.clash();
        }
      }
      checkEnd();
      return battle;
    };

    battle.endPlayerTurn = () => {
      if (battle.done) return battle;
      const enemies = battle.units.filter(u => u.side === 'enemy' && u.hp > 0);
      const notes = [];
      for (const e of enemies) {
        const allies = battle.units.filter(u => u.side === 'ally' && u.hp > 0);
        if (!allies.length) break;
        allies.sort((a, b) => dist(e.r, e.c, a.r, a.c) - dist(e.r, e.c, b.r, b.c));
        const tgt = allies[0];
        if (dist(e.r, e.c, tgt.r, tgt.c) > e.range) {
          let bestR = e.r, bestC = e.c, bestD = dist(e.r, e.c, tgt.r, tgt.c);
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              if (dist(e.r, e.c, r, c) <= e.move && !unitAt(r, c)) {
                const nd = dist(r, c, tgt.r, tgt.c);
                if (nd < bestD) { bestD = nd; bestR = r; bestC = c; }
              }
            }
          }
          e.r = bestR; e.c = bestC;
        }
        if (dist(e.r, e.c, tgt.r, tgt.c) <= e.range) {
          const dmg = dealDamage(e, tgt, 0.92);
          notes.push(`敌【${e.name}】击伤我【${tgt.name}】${dmg}`);
        }
      }
      battle.turn += 1;
      battle.commandPts = clamp(battle.commandPts + 15, 0, 100);
      battle.units.forEach(u => { u.acted = false; u.moved = false; });
      const firstAlly = battle.units.find(u => u.side === 'ally' && u.hp > 0);
      battle.selectedId = firstAlly ? firstAlly.id : null;
      if (!checkEnd()) {
        battle.log = `第 ${battle.turn} 回合：${notes.length ? notes.join('；') : '敌军重新布阵'}。轮到我军指挥！`;
      }
      return battle;
    };

    battle.autoStep = () => {
      if (battle.done) return battle;
      const allies = battle.units.filter(u => u.side === 'ally' && u.hp > 0 && !u.acted);
      for (const a of allies) {
        const enemies = battle.units.filter(u => u.side === 'enemy' && u.hp > 0);
        if (!enemies.length) break;
        enemies.sort((x, y) => dist(a.r, a.c, x.r, x.c) - dist(a.r, a.c, y.r, y.c));
        const tgt = enemies[0];
        if (!a.moved && dist(a.r, a.c, tgt.r, tgt.c) > a.range) {
          let bestR = a.r, bestC = a.c, bestD = dist(a.r, a.c, tgt.r, tgt.c);
          for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
              if (dist(a.r, a.c, r, c) <= a.move && !unitAt(r, c)) {
                const nd = dist(r, c, tgt.r, tgt.c);
                if (nd < bestD) { bestD = nd; bestR = r; bestC = c; }
              }
            }
          }
          a.r = bestR; a.c = bestC;
          a.moved = true;
        }
        if (dist(a.r, a.c, tgt.r, tgt.c) <= a.range) {
          dealDamage(a, tgt, 1.0);
        }
        a.acted = true;
      }
      SGAudio.clash();
      if (!checkEnd()) battle.endPlayerTurn();
      return battle;
    };

    return battle;
  }

  return {
    createDuel,
    createDebate,
    createTacticalBattle
  };
})();
