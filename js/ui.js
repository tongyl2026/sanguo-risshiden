/* ==========================================================================
   三国立志传 · 风云录 — 界面渲染与交互控制器 (js/ui.js)
   ========================================================================== */

window.SGUI = (() => {
  const app = document.getElementById('app');

  const ui = {
    tab: 'town',             // town | map | heroes | profile | world
    heroFilter: 'local',     // local | friends | ronin | all
    selectedMapCity: null,
    modal: null,             // { type, ... }
    titleMode: 'presets',    // presets | custom
    selectedScenario: 'sc_190',
    selectedPreset: 'lumeng',
    custom: {
      name: '陆昭',
      zi: '子明',
      origin: 'ronin',
      lead: 72, war: 74, int: 72, pol: 68, charm: 74,
      points: 20
    },
    toasts: [],
    rafId: null
  };

  function esc(str) {
    return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function showToast(msg) {
    const id = Date.now() + Math.random();
    ui.toasts.push({ id, msg });
    if (ui.toasts.length > 3) ui.toasts.shift();
    renderToasts();
    setTimeout(() => {
      ui.toasts = ui.toasts.filter(t => t.id !== id);
      renderToasts();
    }, 2600);
  }

  function renderToasts() {
    let wrap = document.getElementById('sg-toasts');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'sg-toasts';
      wrap.className = 'toast-wrap';
      document.body.appendChild(wrap);
    }
    wrap.innerHTML = ui.toasts.map(t => `<div class="toast">${esc(t.msg)}</div>`).join('');
  }

  function stopAnim() {
    if (ui.rafId) {
      cancelAnimationFrame(ui.rafId);
      ui.rafId = null;
    }
  }

  function openModal(modalObj) {
    stopAnim();
    ui.modal = modalObj;
    render();
  }

  function closeModal() {
    stopAnim();
    ui.modal = null;
    render();
  }

  /* ========================================================================
     定制古风 SVG 印章头像与建筑图标
     ======================================================================== */
  function motifSvg(motif) {
    const map = {
      crown:   `<path d="M12 20 L16 11 L22 16 L28 11 L32 20 Z" fill="rgba(255,244,214,0.22)" stroke="rgba(255,230,170,0.45)" stroke-width="1.2"/>`,
      spear:   `<line x1="11" y1="33" x2="33" y2="11" stroke="rgba(255,235,190,0.35)" stroke-width="2"/><polygon points="34,10 27,12 32,17" fill="rgba(255,235,190,0.45)"/>`,
      blade:   `<path d="M12 32 Q24 22 33 10 Q35 16 26 26 Z" fill="rgba(255,235,190,0.3)"/>`,
      halberd: `<line x1="12" y1="33" x2="31" y2="11" stroke="rgba(255,235,190,0.35)" stroke-width="2"/><path d="M25 13 Q34 14 33 22" fill="none" stroke="rgba(255,235,190,0.45)" stroke-width="2"/>`,
      fan:     `<path d="M22 31 L11 17 Q22 8 33 17 Z" fill="rgba(255,245,220,0.24)" stroke="rgba(255,235,190,0.4)" stroke-width="1.2"/>`,
      bow:     `<path d="M14 12 Q30 22 14 32" fill="none" stroke="rgba(255,235,190,0.4)" stroke-width="2"/><line x1="14" y1="12" x2="14" y2="32" stroke="rgba(255,235,190,0.3)" stroke-width="1"/>`,
      scroll:  `<rect x="13" y="13" width="18" height="18" rx="2" fill="rgba(255,240,200,0.2)" stroke="rgba(255,235,190,0.4)" stroke-width="1.2"/>`,
      flower:  `<circle cx="22" cy="22" r="9" fill="none" stroke="rgba(255,225,195,0.35)" stroke-width="1.5" stroke-dasharray="3 2"/>`,
      coin:    `<circle cx="22" cy="22" r="10" fill="none" stroke="rgba(255,220,130,0.4)" stroke-width="2"/><rect x="19" y="19" width="6" height="6" fill="none" stroke="rgba(255,220,130,0.4)" stroke-width="1.4"/>`,
      herb:    `<path d="M22 32 Q12 22 22 12 Q32 22 22 32 Z" fill="rgba(210,245,220,0.25)"/>`
    };
    return map[motif] || map.spear;
  }

  function renderPortrait(name, factionId, motif = 'spear', size = 44) {
    const s = SGEngine.getState();
    const fac = factionId ? (s?.factions[factionId] || SGData.FACTIONS[factionId]) : null;
    const bg = fac ? fac.color : '#5a4e43';
    const char = (name || '侠').slice(0, 1);
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 44 44" style="flex-shrink:0;border-radius:10px;background:linear-gradient(135deg,${bg} 0%,#1d1713 100%);box-shadow:0 2px 6px rgba(0,0,0,0.22);">
        <rect x="2.5" y="2.5" width="39" height="39" rx="8" fill="none" stroke="#d9b466" stroke-opacity="0.6" stroke-width="1.2"/>
        ${motifSvg(motif)}
        <text x="22" y="29" text-anchor="middle" fill="#fff6e3" font-size="19" font-weight="700" font-family="Songti SC, STSong, Noto Serif CJK SC, serif">${esc(char)}</text>
      </svg>
    `;
  }

  function navIcon(type) {
    const icons = {
      town:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 10L12 4l9 6"/><path d="M5 10v9h14v-9"/><path d="M9 19v-5h6v5"/></svg>`,
      map:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2V6z"/><path d="M9 4v14M15 6v14"/></svg>`,
      heroes:  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.5"/><path d="M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.5.4 5 1.8 5 4.5"/></svg>`,
      profile: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>`,
      world:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 4v16"/><path d="M5 5h12l-2.5 4L17 13H5"/></svg>`
    };
    return icons[type] || '';
  }

  function facIcon(type) {
    const icons = {
      palace:    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8e231b" stroke-width="1.8"><path d="M2 10l10-6 10 6"/><path d="M4 10h16M6 10v9M10 10v9M14 10v9M18 10v9M3 19h18"/></svg>`,
      market:    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#9b6e20" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><rect x="9.5" y="9.5" width="5" height="5"/></svg>`,
      tavern:    `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#8a3d1f" stroke-width="1.8"><path d="M6 4h12v5a6 6 0 0 1-12 0V4z"/><path d="M12 15v5M8 20h8"/></svg>`,
      dojo:      `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#284c70" stroke-width="1.8"><path d="M18 4L6 16M14 4h4v4M5 19l3-3M9 17l-2-2"/></svg>`,
      academy:   `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2d634e" stroke-width="1.8"><path d="M4 5h7a2 2 0 0 1 2 2v12a2 2 0 0 0-2-2H4V5z"/><path d="M20 5h-7a2 2 0 0 0-2 2v12a2 2 0 0 1 2-2h7V5z"/></svg>`,
      residence: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#5b4634" stroke-width="1.8"><path d="M3 11l9-7 9 7"/><path d="M5 10v9h14v-9"/><path d="M10 19v-5h4v5"/></svg>`,
      barracks:  `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#a32b22" stroke-width="1.8"><path d="M12 3l8 4v5c0 4.5-3.2 7.8-8 9-4.8-1.2-8-4.5-8-9V7l8-4z"/></svg>`
    };
    return icons[type] || '';
  }

  /* ========================================================================
     1. 标题与选角界面
     ======================================================================== */
  function renderTitleScreen() {
    const saves = SGEngine.getSaveSummaries();
    const autoSave = saves.find(x => x.key === 'auto' && !x.empty) || saves.find(x => !x.empty);

    const presetCards = SGData.PRESETS.map(pr => {
      const h = SGData.HEROES.find(x => x.id === pr.heroId);
      const city = SGData.CITIES.find(c => c.id === pr.city);
      const selected = ui.selectedPreset === pr.id;
      return `
        <button class="preset-card ${selected ? 'selected' : ''}" data-action="pick-preset" data-id="${pr.id}">
          <div class="preset-head">
            ${renderPortrait(h.name, pr.faction, h.motif, 48)}
            <div style="min-width:0;flex:1;">
              <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                <strong class="serif" style="font-size:17px;">${h.name} · 字${h.zi}</strong>
                <span class="preset-tag">${pr.tag}</span>
              </div>
              <div style="font-size:12px;color:var(--ink-faint);margin-top:2px;">
                起步：${city.name} · ${SGData.CAREERS[pr.career].ranks[pr.rank].title} · 资财 ${pr.gold} 贯
              </div>
            </div>
          </div>
          <div style="font-size:12px;color:var(--ink-soft);line-height:1.45;">${pr.subtitle}</div>
          <div class="preset-stats">
            <div><span class="preset-stat-lbl">统率</span><span class="preset-stat-val">${pr.stats.lead}</span></div>
            <div><span class="preset-stat-lbl">武勇</span><span class="preset-stat-val">${pr.stats.war}</span></div>
            <div><span class="preset-stat-lbl">智谋</span><span class="preset-stat-val">${pr.stats.int}</span></div>
            <div><span class="preset-stat-lbl">政务</span><span class="preset-stat-val">${pr.stats.pol}</span></div>
            <div><span class="preset-stat-lbl">魅力</span><span class="preset-stat-val">${pr.stats.charm}</span></div>
          </div>
        </button>
      `;
    }).join('');

    const c = ui.custom;
    const customPanel = `
      <div class="custom-card">
        <div class="card-title" style="margin-bottom:12px;">
          <span>自建原创人物</span>
          <span class="pill pill-gold">剩余点数：${c.points}</span>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
          <div>
            <label style="font-size:12px;color:var(--ink-soft);display:block;margin-bottom:4px;">姓名</label>
            <input id="inp-cname" class="input-field" value="${esc(c.name)}" maxlength="4" placeholder="如：陆昭" />
          </div>
          <div>
            <label style="font-size:12px;color:var(--ink-soft);display:block;margin-bottom:4px;">表字</label>
            <input id="inp-czi" class="input-field" value="${esc(c.zi)}" maxlength="3" placeholder="如：子明" />
          </div>
        </div>
        <div style="margin-bottom:12px;">
          <label style="font-size:12px;color:var(--ink-soft);display:block;margin-bottom:6px;">开局出身</label>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:7px;">
            ${[
              ['ronin',       '洛阳游侠（自由无羁）'],
              ['wei_officer', '许昌什长（仕官曹营）'],
              ['shu_officer', '下邳小校（投效刘备）'],
              ['merchant',    '建业行商（资本充裕）'],
              ['scholar',     '襄阳寒士（舌战奇谋）']
            ].map(([k, lbl]) => `
              <button class="btn btn-sm ${c.origin === k ? 'btn-primary' : ''}" data-action="set-origin" data-origin="${k}">${lbl}</button>
            `).join('')}
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:14px;">
          ${[
            ['lead', '统率'], ['war', '武勇'], ['int', '智谋'], ['pol', '政务'], ['charm', '魅力']
          ].map(([k, lbl]) => `
            <div style="display:flex;align-items:center;gap:10px;">
              <span style="width:42px;font-size:13px;font-weight:600;">${lbl}</span>
              <button class="btn btn-sm" style="min-width:34px;padding:0;" data-action="stat-dec" data-stat="${k}">-</button>
              <div class="progress-bar" style="flex:1;"><div class="progress-fill" style="width:${c[k]}%"></div></div>
              <strong class="tabular" style="width:28px;text-align:center;">${c[k]}</strong>
              <button class="btn btn-sm" style="min-width:34px;padding:0;" data-action="stat-inc" data-stat="${k}">+</button>
            </div>
          `).join('')}
        </div>
        <button class="btn btn-primary btn-block" data-action="start-custom">以此人物踏入乱世</button>
      </div>
    `;

    const scenarioCards = SGData.SCENARIOS.map(sc => `
      <button class="scenario-btn ${ui.selectedScenario === sc.id ? 'active' : ''}" data-action="pick-scenario" data-id="${sc.id}">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
          <strong class="serif" style="font-size:14px;">${esc(sc.name)}</strong>
          <span class="preset-tag" style="font-size:11px;">${esc(sc.tag)}</span>
        </div>
        <div style="font-size:12px;color:var(--ink-soft);line-height:1.4;">${esc(sc.desc)}</div>
      </button>
    `).join('');

    app.innerHTML = `
      <div class="title-screen">
        <div class="title-inner">
          <div class="title-hero">
            <div class="title-seal">志</div>
            <h1>三国立志传 · 风云录</h1>
            <p class="title-sub">V2.0 烽火纪元 · 三大历史剧本 · 48位名将 · 专属列传与分支剧情 · 副将联姻 · 演武清谈大会</p>
            <div class="title-actions-row">
              ${autoSave ? `<button class="btn btn-gold" data-action="load-save" data-key="${autoSave.key}">继续征程：${esc(autoSave.name)}（${esc(autoSave.date)}）</button>` : ''}
              <button class="btn ${ui.titleMode === 'presets' ? 'btn-primary' : ''}" data-action="title-mode" data-mode="presets">历史主角开局</button>
              <button class="btn ${ui.titleMode === 'custom' ? 'btn-primary' : ''}" data-action="title-mode" data-mode="custom">自建原创武将</button>
            </div>
          </div>

          <div class="card" style="padding:11px 12px;">
            <div style="font-size:12px;font-weight:700;color:var(--ink-soft);margin-bottom:8px;">一、选择历史剧本时代</div>
            <div class="scenario-grid">${scenarioCards}</div>
          </div>

          ${ui.titleMode === 'presets' ? `
            <div class="preset-grid">${presetCards}</div>
            <div style="position:sticky;bottom:0;padding:14px 0 4px;background:linear-gradient(180deg, rgba(235,224,200,0) 0%, rgba(235,224,200,0.96) 28%);">
              <button class="btn btn-primary btn-block" style="min-height:48px;font-size:15px;" data-action="start-preset">
                启程入世 · 书写立志传奇
              </button>
            </div>
          ` : customPanel}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     2. 顶部状态栏 & 桌面侧栏
     ======================================================================== */
  function renderTopBar(s) {
    const p = s.player;
    const city = s.cities[p.city];
    const fac = stateFaction(city.faction);
    const rank = SGEngine.getRankInfo();
    return `
      <header class="top-bar">
        <div class="top-row">
          <div class="top-date-loc">
            <span class="season-badge">${SGEngine.getSeason()}</span>
            <span class="date-txt tabular">${SGEngine.formatDate()}</span>
            <span class="loc-pill">
              <span class="faction-dot" style="background:${fac.color}"></span>
              ${esc(city.name)} · ${esc(fac.short)}
            </span>
          </div>
          <div class="top-utils">
            <button class="icon-btn" data-action="toggle-audio" title="音效开关">${SGAudio.isEnabled() ? '声开' : '静音'}</button>
            <button class="icon-btn" data-action="open-save">存档</button>
          </div>
        </div>
        <div class="top-metrics">
          <span class="metric-chip">
            <strong class="serif" style="color:#f7d996;">${esc(p.name)}</strong>
            <span>(${esc(rank.title)})</span>
          </span>
          <span class="metric-chip">
            体力
            <span class="hp-mini"><span class="hp-mini-fill" style="width:${Math.round(p.hp / p.maxHp * 100)}%"></span></span>
            <span class="metric-val">${p.hp}</span>
          </span>
          <span class="metric-chip">贯钱 <span class="metric-val">${p.gold}</span></span>
          ${p.faction
            ? `<span class="metric-chip">功勋 <span class="metric-val">${p.merit}</span></span>`
            : `<span class="metric-chip">名望 <span class="metric-val">${p.fame}</span></span>`}
          <span class="metric-chip">印札 <span class="metric-val">${p.cards.length}/${Object.keys(s.heroes).length}</span></span>
        </div>
      </header>
    `;
  }

  function stateFaction(fid) {
    const s = SGEngine.getState();
    return (fid && s.factions[fid]) ? s.factions[fid] : { name: '在野', short: '野', color: '#6b5c4d' };
  }

  function renderDesktopSidebar(s) {
    const p = s.player;
    const eff = SGEngine.getEffectiveStats();
    const rank = SGEngine.getRankInfo();
    const pFac = stateFaction(p.faction);
    return `
      <aside class="desktop-sidebar">
        <div class="card">
          <div style="display:flex;align-items:center;gap:10px;">
            ${renderPortrait(p.name, p.faction, p.motif, 50)}
            <div style="min-width:0;flex:1;">
              <div class="serif" style="font-size:17px;font-weight:700;">${esc(p.name)} · 字${esc(p.zi)}</div>
              <div style="font-size:12px;color:var(--ink-soft);">${esc(pFac.name)} · ${esc(rank.title)}</div>
              <div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">名望 ${p.fame} · 单挑胜 ${p.duelWins} · 舌战胜 ${p.debateWins}</div>
            </div>
          </div>
          <div class="attr-grid" style="margin-top:10px;">
            <div class="attr-box"><span class="attr-k">统</span><span class="attr-v">${eff.lead}</span></div>
            <div class="attr-box"><span class="attr-k">武</span><span class="attr-v">${eff.war}</span></div>
            <div class="attr-box"><span class="attr-k">智</span><span class="attr-v">${eff.int}</span></div>
            <div class="attr-box"><span class="attr-k">政</span><span class="attr-v">${eff.pol}</span></div>
            <div class="attr-box"><span class="attr-k">魅</span><span class="attr-v">${eff.charm}</span></div>
          </div>
        </div>
        ${renderActiveTaskCard(s)}
        <div class="card" style="flex:1;min-height:180px;">
          <h3 class="card-title">近期见闻</h3>
          <div class="log-list">
            ${s.logs.slice(0, 8).map(l => `
              <div class="log-item ${l.major ? 'major' : ''}">
                <span class="log-date">${esc(l.date)}</span>${esc(l.text)}
              </div>
            `).join('')}
          </div>
        </div>
      </aside>
    `;
  }

  function renderActiveTaskCard(s) {
    const p = s.player;
    const parts = [];

    if (s.pendingStoryEvent) {
      const ev = SGData.BRANCHING_EVENTS.find(x => x.id === s.pendingStoryEvent);
      if (ev) {
        parts.push(`
          <div class="arc-card ready" style="border-color:#e56b52;background:linear-gradient(135deg,#471d18 0%,#2d1814 100%);">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div>
                <div class="serif" style="font-size:15px;font-weight:700;color:#ffdca2;">★ 时代风云触发 · ${esc(ev.title)}</div>
                <div style="font-size:12px;color:#e5ccb8;margin-top:2px;">${esc(ev.scene)} — 你的抉择将改变名将关系与天下大势！</div>
              </div>
              <button class="btn btn-sm btn-gold" data-action="open-story-event" data-id="${ev.id}">赴约抉择</button>
            </div>
          </div>
        `);
      }
    }

    const tour = SGEngine.getActiveTournament();
    if (tour) {
      parts.push(`
        <div class="mission-banner" style="border-left-color:var(--gold);background:linear-gradient(135deg,#fff5d6 0%,#f4deb0 100%);">
          <div class="mission-banner-text">
            <div class="mission-banner-title" style="color:#7e520e;">★ ${esc(tour.name)}</div>
            <div class="mission-banner-sub">本月限定三连战盛会！夺魁赢 800 贯、名望与传世神兵！</div>
          </div>
          <button class="btn btn-sm btn-gold" data-action="start-tournament">参赛</button>
        </div>
      `);
    }

    const arc = SGEngine.getCurrentArcChapter();
    if (arc) {
      parts.push(`
        <div class="arc-card ${arc.ready ? 'ready' : ''}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <strong class="serif" style="font-size:14px;color:#f6d58b;">列传 · ${esc(arc.chapter)}</strong>
            <span style="font-size:11px;color:#cbb89b;">${arc.stepIdx + 1}/${arc.totalSteps}</span>
          </div>
          <div style="font-size:12px;color:#ede0c8;line-height:1.45;">目标：${esc(arc.goalText)}</div>
          ${arc.ready
            ? `<button class="btn btn-sm btn-gold btn-block" data-action="claim-arc">★ 列传达成！开启剧情并领专属奖励</button>`
            : `<div style="font-size:11px;color:#c9b594;">奖励：${esc(arc.rewardText)}</div>`}
        </div>
      `);
    }

    if (p.mission) {
      const m = p.mission;
      const mStatus = m.progress >= 100 ? '已达成 · 请回官府缴令' : `进度 ${m.progress}% · 余 ${m.daysLeft} 日`;
      parts.push(`
        <div class="mission-banner">
          <div class="mission-banner-text">
            <div class="mission-banner-title">主命：${esc(m.name)}（${mStatus}）</div>
            <div class="mission-banner-sub">${esc(m.desc)}</div>
          </div>
          <button class="btn btn-sm btn-primary" data-action="open-facility" data-fac="palace">
            ${m.progress >= 100 ? '去缴令' : '去办理'}
          </button>
        </div>
      `);
    } else if (p.councilPending && p.faction) {
      parts.push(`
        <div class="mission-banner">
          <div class="mission-banner-text">
            <div class="mission-banner-title">本月官府评定已开启</div>
            <div class="mission-banner-sub">前往所属势力城池的【官府】领取主命，积累功勋升迁！</div>
          </div>
          <button class="btn btn-sm btn-gold" data-action="open-facility" data-fac="palace">赴评定</button>
        </div>
      `);
    }
    if (p.bounty) {
      const b = p.bounty;
      parts.push(`
        <div class="mission-banner" style="border-left-color:var(--gold);">
          <div class="mission-banner-text">
            <div class="mission-banner-title" style="color:#7e591c;">悬赏：${esc(b.name)}（余 ${b.daysLeft} 日）</div>
            <div class="mission-banner-sub">${esc(b.desc)}</div>
          </div>
          ${b.type !== 'deliver' ? `<button class="btn btn-sm btn-gold" data-action="do-bounty">执行</button>` : `<button class="btn btn-sm" data-action="switch-tab" data-tab="map">看地图</button>`}
        </div>
      `);
    }
    return parts.join('');
  }

  /* ========================================================================
     3. 城内主视图 (太阁街区建筑界面)
     ======================================================================== */
  function renderTownView(s) {
    const p = s.player;
    const city = s.cities[p.city];
    const fac = stateFaction(city.faction);
    const locals = Object.values(s.heroes).filter(h => h.city === city.id);
    const govHero = city.governor === 'player' ? p : s.heroes[city.governor];
    const specNames = city.specialty.map(id => SGData.GOODS.find(g => g.id === id)?.name).join(' / ');

    const facMeta = [
      { id: 'palace',    name: '官府 · 评定', sub: p.faction === city.faction ? '领主命、晋升、出征' : (p.faction ? '刺探、外交、下野' : '毛遂自荐、仕官或自立') },
      { id: 'market',    name: '市集 · 商会', sub: `特产：${specNames}` },
      { id: 'tavern',    name: '酒肆 · 悬赏', sub: '小憩回体、打探商路、悬赏' },
      { id: 'dojo',      name: '武馆 · 演武', sub: '修习武艺、骑术、弓术、兵法' },
      { id: 'academy',   name: '书院 · 医馆', sub: '修习算术、辩才、礼法、医术' },
      { id: 'residence', name: '宅邸 · 休养', sub: '免费回满体力、整备名品' }
    ];

    return `
      <section class="city-hero-banner">
        <div class="city-banner-top">
          <div>
            <div class="city-name-row">
              <h1 class="city-name">${esc(city.name)}</h1>
              <span class="faction-flag" style="background:${fac.color};">${esc(fac.name)}</span>
              <span style="font-size:12px;color:#d6c5a7;">${esc(city.region)}</span>
            </div>
            <p class="city-desc">${esc(city.desc)} 城主：${esc(govHero ? govHero.name : '暂无')}</p>
          </div>
          <button class="btn btn-sm btn-gold" data-action="switch-tab" data-tab="map">出城远行</button>
        </div>
        <div class="city-stats-strip">
          <div><span class="city-stat-k">农业</span><span class="city-stat-v tabular">${city.agri}</span></div>
          <div><span class="city-stat-k">商业</span><span class="city-stat-v tabular">${city.comm}</span></div>
          <div><span class="city-stat-k">城防</span><span class="city-stat-v tabular">${city.def}</span></div>
          <div><span class="city-stat-k">驻军</span><span class="city-stat-v tabular">${city.troops}</span></div>
        </div>
      </section>

      <div class="mobile-only-block">${renderActiveTaskCard(s)}</div>

      <div class="facility-grid">
        ${facMeta.map(f => `
          <button class="facility-btn" data-action="open-facility" data-fac="${f.id}">
            <div class="facility-icon">${facIcon(f.id)}</div>
            <div style="min-width:0;flex:1;">
              <span class="facility-name">${f.name}</span>
              <span class="facility-sub">${esc(f.sub)}</span>
            </div>
          </button>
        `).join('')}
      </div>

      <div class="card">
        <div class="card-title">
          <span>本城名将与名士（${locals.length}人）</span>
          <button class="btn btn-sm btn-ghost" data-action="switch-tab" data-tab="heroes">查看全部</button>
        </div>
        ${locals.length ? `
          <div class="local-heroes-strip">
            ${locals.map(h => {
              const hf = stateFaction(h.faction);
              return `
                <button class="hero-chip" data-action="open-hero" data-id="${h.id}">
                  ${renderPortrait(h.name, h.faction, h.motif, 38)}
                  <div style="text-align:left;min-width:0;">
                    <div style="font-weight:700;font-size:13px;display:flex;align-items:center;gap:4px;">
                      ${esc(h.name)}
                      ${h.cardCollected ? `<span class="seal-stamp">札</span>` : ''}
                    </div>
                    <div style="font-size:11px;color:var(--ink-faint);">${esc(hf.short)} · 亲密 ${h.affinity}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        ` : `<div style="font-size:13px;color:var(--ink-faint);">此城目前暂无知名豪杰驻留，不妨出城游历四方！</div>`}
      </div>

      <div class="card mobile-only-block">
        <h3 class="card-title">最新见闻</h3>
        <div class="log-list">
          ${s.logs.slice(0, 4).map(l => `
            <div class="log-item ${l.major ? 'major' : ''}">
              <span class="log-date">${esc(l.date)}</span>${esc(l.text)}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     4. 神州九州古风 SVG 大地图
     ======================================================================== */
  function renderMapView(s) {
    const p = s.player;
    const selectedId = ui.selectedMapCity || p.city;
    const selCity = s.cities[selectedId];
    const selFac = stateFaction(selCity.faction);
    const route = SGEngine.findPath(p.city, selectedId);
    const pathPairs = new Set();
    if (route && route.path.length > 1) {
      for (let i = 0; i < route.path.length - 1; i++) {
        pathPairs.add(`${route.path[i]}-${route.path[i + 1]}`);
        pathPairs.add(`${route.path[i + 1]}-${route.path[i]}`);
      }
    }

    const roadsSvg = SGData.ROADS.map(([a, b]) => {
      const ca = s.cities[a], cb = s.cities[b];
      const onPath = pathPairs.has(`${a}-${b}`);
      return `<line x1="${ca.x}" y1="${ca.y}" x2="${cb.x}" y2="${cb.y}"
        stroke="${onPath ? '#b82c22' : '#8a7456'}"
        stroke-width="${onPath ? 5 : 2.5}"
        stroke-dasharray="${onPath ? '10 5' : '6 5'}"
        stroke-opacity="${onPath ? 0.92 : 0.55}" stroke-linecap="round"/>`;
    }).join('');

    const citiesSvg = Object.values(s.cities).map(c => {
      const f = stateFaction(c.faction);
      const isCur = c.id === p.city;
      const isSel = c.id === selectedId;
      return `
        <g class="map-city-node" data-action="map-select" data-id="${c.id}">
          ${isCur ? `<circle cx="${c.x}" cy="${c.y}" r="28" fill="none" stroke="#c9362b" stroke-width="2.5" stroke-dasharray="5 3"/>` : ''}
          ${isSel && !isCur ? `<circle cx="${c.x}" cy="${c.y}" r="25" fill="none" stroke="#b0802a" stroke-width="2.5"/>` : ''}
          <circle class="city-ring" cx="${c.x}" cy="${c.y}" r="18" fill="${f.color}" stroke="#fff4dc" stroke-width="2.6"/>
          <text x="${c.x}" y="${c.y + 5}" text-anchor="middle" fill="#fffaf0" font-size="13" font-weight="700" font-family="Songti SC, serif">${esc(f.short)}</text>
          <rect x="${c.x - 28}" y="${c.y + 21}" width="56" height="20" rx="4" fill="rgba(34,27,23,0.86)"/>
          <text x="${c.x}" y="${c.y + 35}" text-anchor="middle" fill="#f9eed9" font-size="13" font-weight="600">${esc(c.name)}</text>
          ${isCur ? `<text x="${c.x}" y="${c.y - 24}" text-anchor="middle" fill="#a62b22" font-size="13" font-weight="700">★ 我</text>` : ''}
        </g>
      `;
    }).join('');

    const specStr = selCity.specialty.map(id => SGData.GOODS.find(g => g.id === id)?.name).join('、');
    const hotStr = selCity.hotBuy.map(id => SGData.GOODS.find(g => g.id === id)?.name).join('、');
    const localsCount = Object.values(s.heroes).filter(h => h.city === selCity.id).length;

    return `
      <div class="map-wrapper">
        <svg class="map-svg" viewBox="0 0 1000 690" aria-label="三国九州舆图">
          <defs>
            <linearGradient id="mapSea" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#c9d7d4"/>
              <stop offset="100%" stop-color="#aec3c4"/>
            </linearGradient>
            <linearGradient id="mapLand" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#efe3c6"/>
              <stop offset="100%" stop-color="#e2d1ae"/>
            </linearGradient>
          </defs>
          <!-- 东海与海岸线 -->
          <rect width="1000" height="690" fill="url(#mapSea)"/>
          <path d="M0,0 L860,0 L845,105 L815,170 L850,245 L885,335 L915,435 L925,540 L870,635 L805,690 L0,690 Z"
                fill="url(#mapLand)" stroke="#b39f7d" stroke-width="3"/>

          <!-- 墨笔山脉轮廓 -->
          <g fill="none" stroke="#b9a482" stroke-width="2" stroke-opacity="0.7">
            <path d="M180,380 L215,340 L248,378 M232,378 L270,335 L310,380"/>
            <path d="M140,510 L175,468 L208,512 M220,515 L258,478 L295,516"/>
            <path d="M560,180 L590,145 L620,182 M605,182 L638,148 L670,184"/>
            <path d="M385,540 L415,505 L446,542"/>
          </g>

          <!-- 黄河 -->
          <path d="M90,295 Q210,275 320,315 T540,310 Q670,295 852,225"
                fill="none" stroke="#85a6b1" stroke-width="7" stroke-opacity="0.58" stroke-linecap="round"/>
          <text x="425" y="294" fill="#5e7c85" font-size="14" font-family="Songti SC, serif">黄河</text>

          <!-- 长江 -->
          <path d="M80,625 Q230,635 370,605 T640,582 Q770,565 920,530"
                fill="none" stroke="#6f9bb0" stroke-width="9" stroke-opacity="0.62" stroke-linecap="round"/>
          <text x="660" y="564" fill="#4f7486" font-size="14" font-family="Songti SC, serif">长江</text>

          <!-- 海波文字 -->
          <text x="920" y="290" fill="#638288" font-size="18" font-family="Songti SC, serif" writing-mode="tb">东海</text>

          <!-- 道路与城池 -->
          ${roadsSvg}
          ${citiesSvg}
        </svg>
        <div class="map-legend">
          <span>点按城池查看商情与路线</span>
          <span>·</span>
          <span>骑术与名马可大幅缩短行军天数</span>
        </div>
      </div>

      <div class="map-city-preview">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="display:flex;align-items:center;gap:8px;">
              <strong class="serif" style="font-size:19px;">${esc(selCity.name)}</strong>
              <span class="faction-flag" style="background:${selFac.color};">${esc(selFac.name)}</span>
              <span class="pill">${esc(selCity.region)}</span>
            </div>
            <div style="font-size:12px;color:var(--ink-soft);margin-top:4px;">${esc(selCity.desc)}</div>
          </div>
          ${selCity.id === p.city
            ? `<button class="btn btn-sm btn-gold" data-action="switch-tab" data-tab="town">返回城内</button>`
            : `<button class="btn btn-primary" data-action="travel" data-id="${selCity.id}">启程前往（${route.days}日）</button>`}
        </div>
        <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin-top:10px;font-size:12px;background:var(--paper);padding:9px;border-radius:8px;">
          <div><strong>产地低价：</strong>${esc(specStr)}</div>
          <div><strong>热销高价：</strong>${esc(hotStr)}</div>
          <div><strong>驻守兵力：</strong>${selCity.troops} · 城防 ${selCity.def}</div>
          <div><strong>在城名将：</strong>${localsCount} 位</div>
        </div>
      </div>

      <div class="card">
        <div class="card-title">快速点选名城</div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${Object.values(s.cities).map(c => `
            <button class="btn btn-sm ${c.id === selectedId ? 'btn-primary' : (c.id === p.city ? 'btn-gold' : '')}"
                    data-action="map-select" data-id="${c.id}">${esc(c.name)}</button>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     5. 名将录与社交视图 (印札收集)
     ======================================================================== */
  function renderHeroesView(s) {
    const p = s.player;
    const all = Object.values(s.heroes);
    let list = all;
    if (ui.heroFilter === 'local') list = all.filter(h => h.city === p.city);
    else if (ui.heroFilter === 'friends') list = all.filter(h => h.affinity >= 40).sort((a, b) => b.affinity - a.affinity);
    else if (ui.heroFilter === 'romance') list = all.filter(h => h.romance).sort((a, b) => b.affinity - a.affinity);
    else if (ui.heroFilter === 'ronin') list = all.filter(h => !h.faction);
    else list = [...all].sort((a, b) => (b.cardCollected ? 1 : 0) - (a.cardCollected ? 1 : 0) || b.affinity - a.affinity);

    const collected = all.filter(h => h.cardCollected).length;

    return `
      <div class="card" style="padding:11px 13px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;">
          <strong class="serif" style="font-size:16px;">天下名将录 · 印札收集</strong>
          <span class="pill pill-red">已集印札 ${collected} / ${all.length}</span>
        </div>
        <div class="filter-strip">
          ${[
            ['local',   `本城 (${all.filter(h => h.city === p.city).length})`],
            ['friends', `故交 (${all.filter(h => h.affinity >= 40).length})`],
            ['romance', `红颜 (${all.filter(h => h.romance).length})`],
            ['ronin',   `在野 (${all.filter(h => !h.faction).length})`],
            ['all',     `全部 (${all.length})`]
          ].map(([k, lbl]) => `
            <button class="filter-tab ${ui.heroFilter === k ? 'active' : ''}" data-action="hero-filter" data-filter="${k}">${lbl}</button>
          `).join('')}
        </div>
      </div>

      <div class="hero-list">
        ${list.length ? list.map(h => {
          const f = stateFaction(h.faction);
          const cityName = s.cities[h.city]?.name || '';
          const hearts = '♥'.repeat(Math.floor(h.affinity / 30)) + '♡'.repeat(3 - Math.floor(h.affinity / 30));
          const isComp = (p.companions || []).includes(h.id);
          const isSpouse = p.spouseId === h.id;
          return `
            <button class="hero-card" data-action="open-hero" data-id="${h.id}">
              ${renderPortrait(h.name, h.faction, h.motif, 46)}
              <div style="flex:1;min-width:0;text-align:left;">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">
                  <strong class="serif" style="font-size:15px;">${esc(h.name)} <span style="font-size:12px;color:var(--ink-faint);font-weight:400;">字${esc(h.zi)}</span></strong>
                  <div style="display:flex;align-items:center;gap:4px;">
                    ${isComp ? `<span class="pill pill-jade" style="padding:1px 5px;font-size:11px;">副将</span>` : ''}
                    ${isSpouse ? `<span class="pill pill-red" style="padding:1px 5px;font-size:11px;">伴侣</span>` : ''}
                    ${h.cardCollected ? `<span class="seal-stamp">印札</span>` : `<span class="hearts">${hearts}</span>`}
                  </div>
                </div>
                <div style="font-size:12px;color:var(--ink-soft);margin-top:2px;">
                  <span class="faction-dot" style="background:${f.color};"></span>
                  ${esc(f.name)} · 居于【${esc(cityName)}】${h.sworn ? ' · 义兄弟' : ''}${h.romance && !isSpouse ? ' · 红颜' : ''}
                </div>
                <div style="font-size:11px;color:var(--ink-faint);margin-top:3px;">
                  统${h.lead} 武${h.war} 智${h.int} 政${h.pol} 魅${h.charm} · 亲密 ${h.affinity}
                </div>
              </div>
            </button>
          `;
        }).join('') : `<div class="card" style="text-align:center;color:var(--ink-faint);padding:28px;">此分类下暂无人物</div>`}
      </div>
    `;
  }

  /* ========================================================================
     6. 人物履历、技能、秘技与宝物视图
     ======================================================================== */
  function renderProfileView(s) {
    const p = s.player;
    const eff = SGEngine.getEffectiveStats();
    const career = SGData.CAREERS[p.career];
    const rank = SGEngine.getRankInfo();
    const nextRank = career.ranks[p.rank + 1];
    const fac = stateFaction(p.faction);

    let progPct = 100, progText = '已臻此道巅峰';
    if (p.career === 'officer' && nextRank && p.rank < 7) {
      progPct = Math.min(100, Math.round(p.merit / nextRank.merit * 100));
      progText = `距离升迁【${nextRank.title}】：功勋 ${p.merit} / ${nextRank.merit}`;
    } else if (p.career !== 'officer' && nextRank) {
      const score = p.career === 'merchant'
        ? Math.round(p.tradeProfit / 3 + p.gold / 5 + p.fame)
        : p.career === 'ronin'
          ? p.fame + p.duelWins * 65 + p.cards.length * 40
          : p.fame + p.debateWins * 70 + p.cards.length * 55;
      progPct = Math.min(100, Math.round(score / nextRank.req * 100));
      progText = `距离晋升【${nextRank.title}】：${score} / ${nextRank.req}`;
    }

    const cargoEntries = Object.entries(p.cargo);
    return `
      <div class="card">
        <div style="display:flex;align-items:center;gap:12px;">
          ${renderPortrait(p.name, p.faction, p.motif, 56)}
          <div style="flex:1;min-width:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong class="serif" style="font-size:19px;">${esc(p.name)} · 字${esc(p.zi)}</strong>
              <span class="faction-flag" style="background:${fac.color};">${esc(fac.name)}</span>
            </div>
            <div style="font-size:13px;color:var(--ink-soft);margin-top:2px;">
              ${esc(career.name)} · <strong>${esc(rank.title)}</strong>${p.faction ? ` · 麾下兵马 ${p.troops}` : ''}
            </div>
            <div style="font-size:12px;color:var(--ink-faint);margin-top:2px;">
              名望 ${p.fame} · 单挑胜 ${p.duelWins} · 舌战胜 ${p.debateWins} · 合战胜 ${p.battleWins} · 商利 ${p.tradeProfit}
            </div>
          </div>
        </div>
        <div style="margin-top:11px;">
          <div style="font-size:12px;color:var(--ink-soft);margin-bottom:4px;">${esc(progText)}</div>
          <div class="progress-bar"><div class="progress-fill" style="width:${progPct}%"></div></div>
        </div>
        ${!p.faction ? `
          <div style="margin-top:10px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span style="font-size:12px;color:var(--ink-faint);">自由转职：</span>
            ${['ronin', 'merchant', 'scholar'].map(cid => `
              <button class="btn btn-sm ${p.career === cid ? 'btn-primary' : ''}" data-action="switch-career" data-career="${cid}">${SGData.CAREERS[cid].name}</button>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <div class="card">
        <h3 class="card-title">五维能力（含名品加成）</h3>
        <div class="attr-grid">
          ${[['lead','统率'],['war','武勇'],['int','智谋'],['pol','政务'],['charm','魅力']].map(([k, lbl]) => {
            const diff = eff[k] - p.stats[k];
            return `<div class="attr-box">
              <span class="attr-k">${lbl}</span>
              <span class="attr-v">${eff[k]}</span>
              ${diff > 0 ? `<span style="font-size:10px;color:var(--jade);display:block;">+${diff}</span>` : ''}
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">太阁十艺修习</h3>
        <div class="skill-grid">
          ${SGData.SKILLS.map(sk => {
            const lv = p.skills[sk.id] || 0;
            return `
              <div class="skill-row">
                <div>
                  <strong style="font-size:13px;">${sk.name}</strong>
                  <span style="font-size:11px;color:var(--ink-faint);margin-left:4px;">${SGData.SKILL_RANKS[lv]}</span>
                </div>
                <div class="skill-pips">
                  ${[1,2,3,4].map(i => `<span class="skill-pip ${lv >= i ? (lv === 4 ? 'max' : 'on') : ''}"></span>`).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">已习秘技奥义（${p.techs.length}）</h3>
        <div style="display:grid;grid-template-columns:1fr;gap:7px;">
          ${p.techs.map(tid => {
            const t = SGData.TECHNIQUES[tid];
            if (!t) return '';
            const tag = t.mode === 'duel' ? '单挑' : t.mode === 'debate' ? '舌战' : '合战';
            return `<div style="background:var(--paper);padding:8px 10px;border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div><strong>${t.name}</strong> <span class="pill pill-gold">${tag}</span><div style="font-size:12px;color:var(--ink-faint);">${t.desc}</div></div>
              <span style="font-size:11px;color:var(--cinnabar);white-space:nowrap;">耗气 ${t.cost}</span>
            </div>`;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>随行副将、伴侣与商栈产业</span>
          <span class="pill pill-gold">副将 ${(p.companions || []).length}/2 · 商栈 ${(p.shops || []).length}/4</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:13px;">
          <div>
            <strong>随行副将（合战亲自率军出阵）：</strong>
            ${(p.companions || []).length
              ? p.companions.map(cid => `<span class="pill pill-jade">${esc(s.heroes[cid]?.name || cid)}</span>`).join(' ')
              : `<span style="color:var(--ink-faint);">暂无（与名将亲密≥75可邀请同行）</span>`}
          </div>
          <div>
            <strong>结发伴侣：</strong>
            ${p.spouseId && s.heroes[p.spouseId]
              ? `<span class="pill pill-red">${esc(s.heroes[p.spouseId].name)} ♥（全属性加成 · 休养仅2日）</span>`
              : `<span style="color:var(--ink-faint);">暂无（与红颜名士亲密≥85可提亲）</span>`}
          </div>
          <div>
            <strong>名下商栈：</strong>
            ${(p.shops || []).length
              ? p.shops.map(cid => `<span class="pill pill-gold">${esc(s.cities[cid]?.name || cid)}商栈</span>`).join(' ')
              : `<span style="color:var(--ink-faint);">暂无（可于各城【市集】购置旺铺坐享月红利）</span>`}
          </div>
          ${(p.badges || []).length ? `<div><strong>传奇称号：</strong>${p.badges.map(b => `<span class="pill pill-red">★ ${esc(b)}</span>`).join(' ')}</div>` : ''}
        </div>
      </div>

      <div class="card">
        <div class="card-title">随身灵药（即时回体，不耗天数）</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          ${Object.values(SGData.CONSUMABLES).map(it => {
            const cnt = p.items?.[it.id] || 0;
            return `<button class="btn btn-sm ${cnt > 0 ? 'btn-gold' : ''}" data-action="use-item" data-id="${it.id}" ${cnt <= 0 ? 'disabled' : ''}>服用${it.name}（余${cnt}）</button>`;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-title">
          <span>名品珍宝与商货（货车 ${SGEngine.getUsedCargo()}/${SGEngine.getMaxCargo()}）</span>
        </div>
        ${p.treasures.length ? `
          <div style="display:flex;flex-direction:column;gap:7px;">
            ${Object.entries(p.treasures.reduce((acc, tid) => { acc[tid] = (acc[tid] || 0) + 1; return acc; }, {})).map(([tid, count]) => {
              const tr = SGData.TREASURES.find(x => x.id === tid);
              if (!tr) return '';
              const eq = p.equipped[tr.type] === tr.id;
              const canEq = ['weapon', 'mount', 'book', 'art'].includes(tr.type);
              return `
                <div class="trade-row">
                  <div>
                    <strong>${tr.name}</strong>${count > 1 ? ` <span class="pill pill-gold">×${count}</span>` : ''} <span class="pill">${tr.grade}品</span> ${eq ? `<span class="pill pill-jade">已装备</span>` : ''}
                    <div style="font-size:12px;color:var(--ink-faint);">${tr.desc}</div>
                  </div>
                  ${canEq ? `<button class="btn btn-sm ${eq ? '' : 'btn-gold'}" data-action="equip" data-id="${tr.id}">${eq ? '卸下' : '装备'}</button>` : `<span class="pill">赠礼佳品</span>`}
                </div>
              `;
            }).join('')}
          </div>
        ` : `<div style="font-size:13px;color:var(--ink-faint);">暂无名品，可于各地市集珍宝阁购置。</div>`}

        ${cargoEntries.length ? `
          <div style="margin-top:10px;padding-top:10px;border-top:1px dashed var(--paper-border);">
            <div style="font-size:12px;font-weight:700;margin-bottom:6px;">随行商货</div>
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              ${cargoEntries.map(([gid, item]) => {
                const g = SGData.GOODS.find(x => x.id === gid);
                return `<span class="pill pill-gold">${g.name} ×${item.qty}（均价${item.avgCost}）</span>`;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>

      <div class="card">
        <div class="card-title">
          <span>立志传奇成就图鉴</span>
          <span class="pill pill-red">${(p.achievements || []).length} / ${SGData.ACHIEVEMENTS.length}</span>
        </div>
        <div class="achieve-grid">
          ${SGData.ACHIEVEMENTS.map(a => {
            const done = (p.achievements || []).includes(a.id);
            return `
              <div class="achieve-item ${done ? 'done' : ''}">
                <div style="font-weight:700;font-size:13px;color:${done ? 'var(--cinnabar-dark)' : 'var(--ink-soft)'};">
                  ${done ? '★ ' : '○ '}${a.name}
                </div>
                <div style="font-size:11px;color:var(--ink-faint);margin-top:2px;">${a.desc}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     7. 天下大势与邸报视图
     ======================================================================== */
  function renderWorldView(s) {
    const counts = {};
    Object.values(s.cities).forEach(c => {
      if (!counts[c.faction]) counts[c.faction] = { cities: [], troops: 0 };
      counts[c.faction].cities.push(c.name);
      counts[c.faction].troops += c.troops;
    });

    const ranked = Object.entries(counts)
      .map(([fid, info]) => ({ fac: s.factions[fid], ...info }))
      .sort((a, b) => b.cities.length - a.cities.length || b.troops - a.troops);

    return `
      <div class="card">
        <h3 class="card-title">群雄势力格局</h3>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${ranked.map((r, i) => `
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 10px;background:var(--paper);border-radius:8px;border-left:4px solid ${r.fac.color};">
              <div>
                <div style="font-weight:700;font-size:14px;">${i + 1}. ${esc(r.fac.name)} <span class="pill">${r.cities.length} 城</span></div>
                <div style="font-size:12px;color:var(--ink-faint);margin-top:2px;">领地：${r.cities.join('、')}</div>
              </div>
              <div style="text-align:right;font-size:12px;white-space:nowrap;">
                <div>总兵力</div>
                <strong class="tabular" style="font-size:14px;">${r.troops}</strong>
              </div>
            </div>
          `).join('')}
        </div>
      </div>

      <div class="card">
        <h3 class="card-title">天下邸报 · 编年史</h3>
        <div class="log-list">
          ${s.logs.map(l => `
            <div class="log-item ${l.major ? 'major' : ''}">
              <span class="log-date">${esc(l.date)}</span>${esc(l.text)}
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  /* ========================================================================
     8. 模态弹窗 / 手机底部抽屉渲染
     ======================================================================== */
  function renderModal(s) {
    const m = ui.modal;
    if (!m) return '';
    let title = '';
    let body = '';

    if (m.type === 'palace') {
      const p = s.player;
      const city = s.cities[p.city];
      const fac = stateFaction(city.faction);
      const isOwnCity = p.faction && city.faction === p.faction;
      const adjEnemies = SGEngine.getNeighbors(city.id)
        .map(n => s.cities[n.id])
        .filter(c => c.faction !== (p.faction || 'player'));

      title = `${city.name} · 官府太守府`;
      const sections = [];

      if (isOwnCity) {
        // 已有主命
        if (p.mission) {
          const mis = p.mission;
          const isInternal = ['buy_grain', 'reclaim', 'commerce', 'fortify', 'recruit'].includes(mis.id);
          sections.push(`
            <div class="card" style="background:#fffaf0;border-color:var(--gold);">
              <div style="font-weight:700;color:var(--cinnabar-dark);font-size:15px;">当前主命：${esc(mis.name)}（进度 ${mis.progress}% · 余 ${mis.daysLeft} 日）</div>
              <p style="font-size:13px;color:var(--ink-soft);margin:6px 0 10px;">${esc(mis.desc)}</p>
              <div class="progress-bar" style="margin-bottom:10px;"><div class="progress-fill" style="width:${mis.progress}%"></div></div>
              ${mis.progress >= 100
                ? `<button class="btn btn-primary btn-block" data-action="submit-mission">面见主公 · 圆满缴令！</button>`
                : isInternal ? `
                  <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                    <button class="btn btn-primary" data-action="work-mission" data-mode="normal">亲力督办（4日）</button>
                    <button class="btn btn-gold" data-action="work-mission" data-mode="gold">重金加速（120贯）</button>
                  </div>
                  <button class="btn btn-jade btn-block" style="margin-top:8px;" data-action="mission-minigame">精研妙策挑战（成功大幅推进！）</button>
                ` : mis.id === 'bandits' ? `
                  <button class="btn btn-primary btn-block" data-action="mission-bandit-duel">提兵出城 · 单挑贼首！</button>
                ` : `<div style="font-size:12px;color:var(--ink-faint);">提示：请前往目标城池（${esc(mis.targetName || s.cities[mis.targetCity]?.name || '')}）完成外派任务。</div>`}
            </div>
          `);
        } else {
          // 评定领取主命
          const choices = m.missions || SGEngine.getAvailableMissions();
          m.missions = choices;
          sections.push(`
            <div class="card">
              <div class="card-title">官府评定 · 择领主命</div>
              <div style="display:flex;flex-direction:column;gap:8px;">
                ${choices.map((ch, idx) => `
                  <div style="padding:10px;background:var(--paper);border-radius:9px;border:1px solid var(--paper-border);">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                      <strong>${esc(ch.name)}</strong>
                      <span class="pill pill-gold">功勋+${ch.rewardMerit} · 钱+${ch.rewardGold}</span>
                    </div>
                    <div style="font-size:12px;color:var(--ink-soft);margin:4px 0 8px;">${esc(ch.desc)}（限期 ${ch.days} 日）</div>
                    <button class="btn btn-sm btn-primary" data-action="accept-mission" data-idx="${idx}">接领此命</button>
                  </div>
                `).join('')}
              </div>
            </div>
          `);
        }

        // 出兵攻城（偏将以上可请缨，太守/诸侯亲自指挥）
        if (p.rank >= 2 && adjEnemies.length) {
          sections.push(`
            <div class="card">
              <div class="card-title">军议出征 · 战棋合战</div>
              <p style="font-size:12px;color:var(--ink-soft);margin:0 0 8px;">你已身居【${SGEngine.getRankInfo().title}】，可统帅大军攻打接壤敌城，破城即获海量功勋与地盘！</p>
              <div style="display:flex;flex-wrap:wrap;gap:7px;">
                ${adjEnemies.map(ec => `
                  <button class="btn btn-sm btn-primary" data-action="start-battle" data-city="${ec.id}">
                    攻打 ${esc(ec.name)}（${esc(stateFaction(ec.faction).short)} · 守军${ec.troops}）
                  </button>
                `).join('')}
              </div>
            </div>
          `);
        }

        // 辞官或揭竿自立
        sections.push(`
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${p.rank >= 6 && p.faction !== 'player'
              ? `<button class="btn btn-gold" data-action="rebel">揭竿起义 · 自立诸侯</button>`
              : `<button class="btn btn-ghost" data-action="resign" data-career="merchant">挂印经商</button>`}
            <button class="btn btn-ghost" data-action="resign" data-career="ronin">辞官下野为游侠</button>
          </div>
        `);
      } else {
        // 他国城池或玩家在野
        if (p.mission && (p.mission.id === 'rumor' || p.mission.id === 'diplomacy') && p.mission.targetCity === city.id && p.mission.progress < 100) {
          sections.push(`
            <div class="card" style="background:#fffaf0;border-color:var(--cinnabar);">
              <strong>执行外派主命：${esc(p.mission.name)}</strong>
              <p style="font-size:12px;color:var(--ink-soft);margin:6px 0 10px;">你已潜入/抵临【${esc(city.name)}】，现在即可展开舌战交锋！</p>
              <button class="btn btn-primary btn-block" data-action="mission-debate">入府交涉 · 舌战对决！</button>
            </div>
          `);
        }

        if (!p.faction) {
          sections.push(`
            <div class="card">
              <div class="card-title">毛遂自荐 · 仕官出仕</div>
              <p style="font-size:13px;color:var(--ink-soft);margin:0 0 10px;">
                此城隶属【${esc(fac.name)}】。若投入其麾下，将依你的五维能力与名望授予官阶，每月领俸并参与评定晋升！
              </p>
              <button class="btn btn-primary btn-block" data-action="join-faction" data-faction="${city.faction}">投效 ${esc(fac.name)}</button>
            </div>
            <div class="card">
              <div class="card-title">自立为王 · 举义旗</div>
              <p style="font-size:12px;color:var(--ink-soft);margin:0 0 10px;">
                若你富甲一方（钱 ≥ 3200 贯）且名动九州（名望 ≥ 260），可直接散财募兵，夺取此城自立为诸侯！
              </p>
              <button class="btn btn-gold btn-block" data-action="rebel" ${(p.gold >= 3200 && p.fame >= 260) ? '' : 'disabled'}>
                出资 3200 贯募兵自立（当前：${p.gold}贯 / ${p.fame}名望）
              </button>
            </div>
          `);
        } else {
          sections.push(`<div class="card" style="font-size:13px;color:var(--ink-soft);">此乃【${esc(fac.name)}】治下官府。若欲参加本阵营评定，请返回【${esc(stateFaction(p.faction).name)}】所属城池。</div>`);
        }
      }
      body = sections.join('');
    }

    else if (m.type === 'market') {
      const p = s.player;
      const city = s.cities[p.city];
      const sub = m.subTab || 'goods';
      const hasShop = p.shops.includes(city.id);
      const shopCost = (p.skills.commerce || 0) >= 3 ? 500 : 600;
      title = `${city.name} · 市集与珍宝阁`;
      const used = SGEngine.getUsedCargo(), cap = SGEngine.getMaxCargo();
      body = `
        <div class="mission-banner" style="border-left-color:var(--gold);">
          <div class="mission-banner-text">
            <div class="mission-banner-title" style="color:#7e591c;">
              ${hasShop ? `★ 本城已设自营商栈（买九折 · 卖+8% · 每月坐收红利）` : `本城旺铺待售（名下商栈 ${p.shops.length}/4）`}
            </div>
            <div class="mission-banner-sub">
              ${hasShop ? '商栈同时增加 6 点载货上限！' : `投资 ${shopCost} 贯开设商栈，享本城买卖折扣且每月自动派发分红！`}
            </div>
          </div>
          ${!hasShop ? `<button class="btn btn-sm btn-gold" data-action="buy-shop" ${(p.gold < shopCost || p.shops.length >= 4) ? 'disabled' : ''}>购置(${shopCost}贯)</button>` : ''}
        </div>
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;gap:6px;">
            <button class="btn btn-sm ${sub === 'goods' ? 'btn-primary' : ''}" data-action="market-sub" data-sub="goods">特产跑商</button>
            <button class="btn btn-sm ${sub === 'treasures' ? 'btn-primary' : ''}" data-action="market-sub" data-sub="treasures">珍宝阁</button>
          </div>
          <span class="pill pill-gold">贯钱 ${p.gold} · 载货 ${used}/${cap}</span>
        </div>
        ${sub === 'goods' ? `
          <div class="card" style="padding:8px 12px;">
            ${SGData.GOODS.filter(g => city.specialty.includes(g.id) || city.hotBuy.includes(g.id) || p.cargo[g.id]).map(g => {
              const { buyPrice: buyP, sellPrice: sellP } = SGEngine.getGoodPrices(city.id, g.id);
              const stock = city.stock[g.id] || 0;
              const held = p.cargo[g.id];
              const isSpec = city.specialty.includes(g.id);
              const isHot = city.hotBuy.includes(g.id);
              return `
                <div class="trade-row">
                  <div style="min-width:0;flex:1;">
                    <div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">
                      <strong>${g.name}</strong>
                      ${isSpec ? `<span class="pill pill-jade">产地低价</span>` : ''}
                      ${isHot ? `<span class="pill pill-red">热销高价</span>` : ''}
                      ${held ? `<span class="pill pill-gold">持${held.qty}(均${held.avgCost})</span>` : ''}
                    </div>
                    <div style="font-size:12px;color:var(--ink-faint);margin-top:2px;">
                      买价 <strong>${buyP}</strong> / 卖价 <strong>${sellP}</strong> 贯 · 库存 ${stock}
                    </div>
                  </div>
                  <div style="display:flex;gap:5px;flex-shrink:0;">
                    ${stock > 0 ? `<button class="btn btn-sm btn-jade" data-action="buy-good" data-id="${g.id}" data-qty="5">买5</button>` : ''}
                    ${stock > 0 ? `<button class="btn btn-sm" data-action="buy-good" data-id="${g.id}" data-qty="99">满仓</button>` : ''}
                    ${held ? `<button class="btn btn-sm btn-primary" data-action="sell-good" data-id="${g.id}" data-qty="99">全卖</button>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        ` : `
          <div class="card" style="padding:8px 12px;">
            ${city.treasures.map(tid => {
              const tr = SGData.TREASURES.find(x => x.id === tid);
              if (!tr) return '';
              const statStr = Object.entries(tr.stat || {}).map(([k, v]) => ({ lead:'统', war:'武', int:'智', pol:'政', charm:'魅' }[k] + '+' + v)).join(' ');
              return `
                <div class="trade-row">
                  <div style="min-width:0;flex:1;">
                    <div><strong>${tr.name}</strong> <span class="pill">${tr.grade}品</span> <span style="font-size:12px;color:var(--jade);">${statStr}</span></div>
                    <div style="font-size:12px;color:var(--ink-faint);">${tr.desc}</div>
                  </div>
                  <button class="btn btn-sm btn-gold" data-action="buy-treasure" data-id="${tr.id}" ${p.gold < tr.price ? 'disabled' : ''}>${tr.price}贯</button>
                </div>
              `;
            }).join('')}
          </div>
        `}
      `;
    }

    else if (m.type === 'tavern') {
      const p = s.player;
      const city = s.cities[p.city];
      const remainingStories = SGData.BRANCHING_EVENTS.filter(ev => !s.triggeredBranchEvents.includes(ev.id)).length;
      title = `${city.name} · 醉月酒肆`;
      body = `
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
          <button class="btn btn-gold" data-action="tavern-drink">把酒小憩（25贯·回体·商情）</button>
          <button class="btn btn-jade" data-action="tavern-treat">宴请豪杰（90贯·全城亲密+8）</button>
        </div>
        <button class="btn btn-primary btn-block" data-action="tavern-rumor" ${remainingStories === 0 ? 'disabled' : ''}>
          ★ 打探天下风云奇闻（40贯 · 触发分支剧情 · 余 ${remainingStories} 段）
        </button>
        ${m.tip ? `<div class="mission-banner" style="border-left-color:var(--jade);"><div class="mission-banner-text">${esc(m.tip)}</div></div>` : ''}
        <div class="card">
          <div class="card-title">江湖悬赏榜单（赚取盘缠与名望）</div>
          ${p.bounty ? `<div style="font-size:13px;color:var(--cinnabar-dark);margin-bottom:8px;">已有在身悬赏：【${esc(p.bounty.name)}】，请先完成或等待逾期。</div>` : ''}
          <div style="display:flex;flex-direction:column;gap:8px;">
            ${s.cityBounties.map((b, idx) => `
              <div style="padding:10px;background:var(--paper);border-radius:9px;border:1px solid var(--paper-border);">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <strong>${esc(b.name)}</strong>
                  <span class="pill pill-gold">赏 ${b.rewardGold}贯 · 名望+${b.rewardFame}</span>
                </div>
                <div style="font-size:12px;color:var(--ink-soft);margin:4px 0 8px;">${esc(b.desc)}</div>
                <button class="btn btn-sm btn-primary" data-action="take-bounty" data-idx="${idx}" ${p.bounty ? 'disabled' : ''}>揭榜接取</button>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    else if (m.type === 'dojo' || m.type === 'academy') {
      const p = s.player;
      const isDojo = m.type === 'dojo';
      const tour = SGEngine.getActiveTournament();
      const matchTour = tour && ((isDojo && tour.type === 'duel') || (!isDojo && tour.type === 'debate'));
      title = isDojo ? '武馆 · 演武修习' : '书院医馆 · 研学与药柜';
      const ids = isDojo ? ['martial', 'cavalry', 'archery', 'tactics'] : ['commerce', 'rhetoric', 'farming', 'etiquette', 'espionage', 'medicine'];
      body = `
        ${matchTour ? `
          <div class="arc-card ready">
            <div style="font-size:15px;font-weight:700;color:#f6d58b;">★ ${esc(tour.name)}</div>
            <div style="font-size:12px;color:#ead9ba;">${esc(tour.desc)}</div>
            <button class="btn btn-gold btn-block" data-action="start-tournament">立即登台参赛（三连战夺魁！）</button>
          </div>
        ` : ''}
        ${!isDojo ? `
          <div class="card" style="padding:10px 12px;">
            <div class="card-title">医馆药柜 · 随身灵药（不耗天数即刻回体）</div>
            <div style="display:flex;flex-direction:column;gap:6px;">
              ${Object.values(SGData.CONSUMABLES).map(it => `
                <div class="trade-row" style="padding:6px 0;">
                  <div>
                    <strong>${it.name}</strong> <span class="pill pill-jade">持有 ${p.items?.[it.id] || 0}</span>
                    <div style="font-size:12px;color:var(--ink-faint);">${it.desc}</div>
                  </div>
                  <button class="btn btn-sm btn-gold" data-action="buy-item" data-id="${it.id}" ${p.gold < it.price ? 'disabled' : ''}>${it.price}贯</button>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
        <div style="font-size:12px;color:var(--ink-soft);">
          每次修习需束脩 <strong>50 贯</strong>、体力 <strong>18</strong>、耗时 <strong>4 日</strong>。选择「亲自演练」通过时机挑战可获 <strong>1.8 倍</strong> 经验！
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${ids.map(id => {
            const sk = SGData.SKILLS.find(x => x.id === id);
            const lv = p.skills[id] || 0;
            const xp = p.skillXp[id] || 0;
            const need = (lv + 1) * 100;
            return `
              <div class="card" style="padding:11px;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
                  <strong>${sk.name} <span class="pill pill-red">${SGData.SKILL_RANKS[lv]}</span></strong>
                  <span style="font-size:12px;color:var(--ink-faint);">${lv >= 4 ? '已臻皆传（续练增属性）' : `经验 ${xp}/${need}`}</span>
                </div>
                <div style="font-size:12px;color:var(--ink-soft);margin-bottom:8px;">${sk.desc}</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;">
                  <button class="btn btn-sm btn-primary" data-action="train-game" data-skill="${id}">亲自演练（高收益）</button>
                  <button class="btn btn-sm" data-action="train-instant" data-skill="${id}">潜心修习（直出）</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }

    else if (m.type === 'residence') {
      const p = s.player;
      const spouse = p.spouseId ? s.heroes[p.spouseId] : null;
      title = `${s.cities[p.city].name} · 个人宅邸`;
      body = `
        ${spouse ? `
          <div class="card" style="background:#fffaf0;border-color:var(--gold);display:flex;align-items:center;gap:12px;">
            ${renderPortrait(spouse.name, spouse.faction, spouse.motif, 52)}
            <div style="min-width:0;flex:1;">
              <strong class="serif" style="font-size:16px;">结发伴侣 · ${esc(spouse.name)}</strong>
              <div style="font-size:12px;color:var(--ink-soft);margin-top:3px;">“夫君奔波辛苦，快歇息两日吧，茶汤与药膏都已备妥。”</div>
            </div>
          </div>
        ` : ''}
        <div class="card">
          <p style="margin:0 0 12px;font-size:13px;color:var(--ink-soft);">
            闭门静养 ${spouse ? '<strong>2 日（伴侣悉心照料提速！）</strong>' : '<strong>3 日</strong>'}，免费将体力恢复至满值（当前 ${p.hp}/${p.maxHp}）${spouse ? '，并有几率获赠灵药或灯下论艺！' : '。'}
          </p>
          <button class="btn btn-jade btn-block" data-action="rest-home">在家休养${spouse ? '两' : '三'}日（体力全满）</button>
        </div>
        <div class="card">
          <div class="card-title">随身灵药（立即回体，不耗天数）</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            ${Object.values(SGData.CONSUMABLES).map(it => {
              const cnt = p.items?.[it.id] || 0;
              return `<button class="btn btn-sm ${cnt > 0 ? 'btn-gold' : ''}" data-action="use-item" data-id="${it.id}" ${cnt <= 0 ? 'disabled' : ''}>服用${it.name}（余${cnt}）</button>`;
            }).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-title">快捷前往</div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn" data-action="close-and-tab" data-tab="profile">整备宝物与成就</button>
            <button class="btn" data-action="open-save">保存 / 读取进度</button>
          </div>
        </div>
      `;
    }

    else if (m.type === 'hero') {
      const p = s.player;
      const h = s.heroes[m.heroId];
      if (!h) { ui.modal = null; return ''; }
      const f = stateFaction(h.faction);
      const pers = SGData.PERSONALITIES[h.pers];
      const inSameCity = h.city === p.city;
      const tech = SGData.TECHNIQUES[h.tech];
      const likeMap = { weapon:'兵器', mount:'名马', book:'典籍', art:'古玩茶器', wine:'名酒' };
      const likesTxt = pers ? pers.likes.map(k => likeMap[k]).join('、') : '';
      const isComp = (p.companions || []).includes(h.id);
      const isSpouse = p.spouseId === h.id;

      title = `${h.name} · 字${h.zi}`;
      body = `
        <div class="card" style="background:#fffaf0;">
          <div style="display:flex;gap:12px;align-items:center;">
            ${renderPortrait(h.name, h.faction, h.motif, 58)}
            <div style="flex:1;min-width:0;">
              <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
                <strong class="serif" style="font-size:18px;">${esc(h.name)}（${esc(h.zi)}）</strong>
                <span class="faction-flag" style="background:${f.color};">${esc(f.name)}</span>
                ${h.cardCollected ? `<span class="seal-stamp">印札已得</span>` : ''}
                ${isSpouse ? `<span class="pill pill-red">结发伴侣</span>` : (h.romance ? `<span class="pill pill-gold">红颜</span>` : '')}
                ${isComp ? `<span class="pill pill-jade">随行副将</span>` : ''}
                ${h.sworn ? `<span class="pill pill-red">义结金兰</span>` : ''}
              </div>
              <div style="font-size:12px;color:var(--ink-soft);margin-top:4px;">
                所在：<strong>${esc(s.cities[h.city].name)}</strong> · 性格：${pers?.name}（喜：${likesTxt}）
              </div>
              <div style="font-size:12px;color:var(--cinnabar);margin-top:2px;">
                亲密度：<strong>${h.affinity} / 100</strong>（65授奥义 · 75邀副将 · 80得印札${h.romance ? ' · 85提亲' : ' · 90结拜'}）
              </div>
            </div>
          </div>
          <p style="margin:10px 0 0;font-style:italic;font-size:13px;color:var(--ink-soft);border-left:3px solid var(--gold);padding-left:9px;">
            “${esc(h.quote)}”
          </p>
        </div>

        <div class="attr-grid">
          <div class="attr-box"><span class="attr-k">统率</span><span class="attr-v">${h.lead}</span></div>
          <div class="attr-box"><span class="attr-k">武勇</span><span class="attr-v">${h.war}</span></div>
          <div class="attr-box"><span class="attr-k">智谋</span><span class="attr-v">${h.int}</span></div>
          <div class="attr-box"><span class="attr-k">政务</span><span class="attr-v">${h.pol}</span></div>
          <div class="attr-box"><span class="attr-k">魅力</span><span class="attr-v">${h.charm}</span></div>
        </div>

        ${tech ? `<div style="font-size:12px;background:var(--paper);padding:8px 10px;border-radius:8px;">
          <strong>独门秘技：</strong>【${tech.name}】— ${tech.desc} ${p.techs.includes(tech.id) ? '<span class="pill pill-jade">已习得</span>' : '<span class="pill">亲密≥65可请教</span>'}
        </div>` : ''}

        ${m.feedback ? `<div class="mission-banner" style="border-left-color:var(--jade);"><div class="mission-banner-text">${esc(m.feedback)}</div></div>` : ''}

        ${inSameCity ? `
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn btn-primary" data-action="hero-act" data-id="${h.id}" data-act="talk">清谈交心（1日）</button>
            <button class="btn btn-gold" data-action="hero-gift-toggle" data-id="${h.id}">赠送名品（${p.treasures.length}）</button>
            <button class="btn btn-indigo" data-action="hero-duel" data-id="${h.id}">武艺切磋（单挑）</button>
            <button class="btn btn-jade" data-action="hero-debate" data-id="${h.id}">论道辩才（舌战）</button>
            <button class="btn" data-action="hero-act" data-id="${h.id}" data-act="learn" ${h.affinity < 50 ? 'disabled' : ''}>请教技艺/奥义</button>
            <button class="btn ${isComp ? 'btn-ghost' : 'btn-jade'}" data-action="hero-companion" data-id="${h.id}" ${(!isComp && h.affinity < 75 && !h.sworn && !isSpouse) ? 'disabled' : ''}>
              ${isComp ? '请暂离副将队' : '邀为随行副将'}
            </button>
            ${!h.faction && p.faction
              ? `<button class="btn btn-primary" data-action="hero-act" data-id="${h.id}" data-act="recruit">劝说登用</button>`
              : `<button class="btn" data-action="hero-act" data-id="${h.id}" data-act="swear" ${(h.affinity < 90 || h.sworn) ? 'disabled' : ''}>${h.sworn ? '已结金兰' : '义结金兰'}</button>`}
            ${h.romance
              ? `<button class="btn btn-primary" data-action="hero-marry" data-id="${h.id}" ${(isSpouse || p.spouseId || h.affinity < 85) ? 'disabled' : ''}>${isSpouse ? '已结连理 ♥' : '倾心提亲(85)'}</button>`
              : ''}
          </div>
          ${m.showGifts ? `
            <div class="card" style="padding:10px;">
              <div style="font-size:12px;font-weight:700;margin-bottom:6px;">选择赠予的名品：</div>
              ${p.treasures.length ? `
                <div style="display:flex;flex-wrap:wrap;gap:6px;">
                  ${[...new Set(p.treasures)].map(tid => {
                    const tr = SGData.TREASURES.find(x => x.id === tid);
                    const liked = pers?.likes.includes(tr.type) || (h.romance && tr.id === 'tr_phoenix_pin');
                    return `<button class="btn btn-sm ${liked ? 'btn-gold' : ''}" data-action="hero-gift" data-id="${h.id}" data-tid="${tid}">${tr.name}${liked ? '★' : ''}</button>`;
                  }).join('')}
                </div>
              ` : `<div style="font-size:12px;color:var(--ink-faint);">行囊空空，可先去市集珍宝阁买些佳酿或典籍。</div>`}
            </div>
          ` : ''}
        ` : `
          <div class="card" style="text-align:center;">
            <p style="margin:0 0 10px;font-size:13px;color:var(--ink-soft);">此人身在【${esc(s.cities[h.city].name)}】，须前往该城方可当面拜访。</p>
            <button class="btn btn-primary" data-action="travel-close" data-id="${h.city}">立即启程前往【${esc(s.cities[h.city].name)}】</button>
          </div>
        `}
      `;
    }

    else if (m.type === 'duel') {
      const d = m.combat;
      title = `武将单挑 · 第 ${d.round} 合`;
      body = `
        <div class="combat-arena">
          <div class="combat-versus">
            <div class="fighter-box">
              <strong class="serif" style="font-size:16px;">${esc(d.player.name)}</strong>
              <span style="font-size:11px;color:#d6c5a7;">武勇 ${d.player.war} · 气血 ${d.player.hp}/${d.player.maxHp}</span>
              <div class="bar-track"><div class="bar-hp" style="width:${Math.round(d.player.hp / d.player.maxHp * 100)}%"></div></div>
              <span style="font-size:11px;color:#f0cf7b;">斗志 ${d.player.spirit}%</span>
              <div class="bar-track" style="height:6px;"><div class="bar-spirit" style="width:${d.player.spirit}%"></div></div>
            </div>
            <div class="serif" style="font-size:20px;font-weight:700;color:#e6bc66;padding:0 4px;">战</div>
            <div class="fighter-box right">
              <strong class="serif" style="font-size:16px;">${esc(d.enemy.name)}</strong>
              <span style="font-size:11px;color:#d6c5a7;">武勇 ${d.enemy.war} · 气血 ${d.enemy.hp}/${d.enemy.maxHp}</span>
              <div class="bar-track"><div class="bar-hp" style="width:${Math.round(d.enemy.hp / d.enemy.maxHp * 100)}%"></div></div>
              <span style="font-size:11px;color:#f0cf7b;">斗志 ${d.enemy.spirit}%</span>
              <div class="bar-track" style="height:6px;"><div class="bar-spirit" style="width:${d.enemy.spirit}%"></div></div>
            </div>
          </div>
          ${!d.done ? `<div style="margin-top:10px;font-size:12px;color:#f4d489;background:rgba(212,168,79,0.14);padding:6px 9px;border-radius:6px;">洞察：${esc(d.intentHint)}</div>` : ''}
          <div class="combat-log-box">${esc(d.log)}</div>
        </div>
        ${!d.done ? `
          <div style="font-size:12px;color:var(--ink-faint);text-align:center;">克制：猛击 胜 架招 · 架招 胜 快斩 · 快斩 胜 猛击</div>
          <div class="combat-cards">
            <button class="combat-card-btn" data-action="combat-act" data-move="heavy"><strong>猛击</strong><span style="font-size:12px;color:var(--ink-soft);">破除架招 · 高伤害</span></button>
            <button class="combat-card-btn" data-action="combat-act" data-move="quick"><strong>快斩</strong><span style="font-size:12px;color:var(--ink-soft);">抢断猛击 · 迅捷连刺</span></button>
            <button class="combat-card-btn" data-action="combat-act" data-move="guard"><strong>架招</strong><span style="font-size:12px;color:var(--ink-soft);">格挡反击快斩 · 积斗志</span></button>
            <button class="combat-card-btn" data-action="combat-act" data-move="focus"><strong>蓄势</strong><span style="font-size:12px;color:var(--ink-soft);">斗志+35 · 微复气血</span></button>
            ${d.player.techs.map(tid => {
              const t = SGData.TECHNIQUES[tid];
              const ok = d.player.spirit >= t.cost;
              return `<button class="combat-card-btn ult" data-action="combat-act" data-move="ult" data-tech="${tid}" ${ok ? '' : 'disabled'}>
                <strong style="color:var(--cinnabar-dark);">★ ${t.name}（耗${t.cost}）</strong>
                <span style="font-size:11px;color:var(--ink-soft);">${t.desc}</span>
              </button>`;
            }).join('')}
          </div>
        ` : `<button class="btn btn-primary btn-block" data-action="combat-finish">收兵结算</button>`}
      `;
    }

    else if (m.type === 'debate') {
      const d = m.combat;
      title = `名士舌战 · ${d.topic}`;
      body = `
        <div class="combat-arena">
          <div class="combat-versus">
            <div class="fighter-box">
              <strong class="serif" style="font-size:16px;">${esc(d.player.name)}</strong>
              <span style="font-size:11px;color:#d6c5a7;">智谋 ${d.player.int} · 论势 ${d.player.hp}/${d.player.maxHp}</span>
              <div class="bar-track"><div class="bar-hp" style="background:linear-gradient(90deg,#2c6e58,#5aa684);width:${Math.round(d.player.hp / d.player.maxHp * 100)}%"></div></div>
              <span style="font-size:11px;color:#f0cf7b;">才气 ${d.player.spirit}%</span>
              <div class="bar-track" style="height:6px;"><div class="bar-spirit" style="width:${d.player.spirit}%"></div></div>
            </div>
            <div class="serif" style="font-size:20px;font-weight:700;color:#e6bc66;padding:0 4px;">辩</div>
            <div class="fighter-box right">
              <strong class="serif" style="font-size:16px;">${esc(d.enemy.name)}</strong>
              <span style="font-size:11px;color:#d6c5a7;">智谋 ${d.enemy.int} · 论势 ${d.enemy.hp}/${d.enemy.maxHp}</span>
              <div class="bar-track"><div class="bar-hp" style="width:${Math.round(d.enemy.hp / d.enemy.maxHp * 100)}%"></div></div>
            </div>
          </div>
          ${!d.done ? `<div style="margin-top:10px;font-size:12px;color:#f4d489;background:rgba(212,168,79,0.14);padding:6px 9px;border-radius:6px;">察言观色：${esc(d.intentHint)}</div>` : ''}
          <div class="combat-log-box">${esc(d.log)}</div>
        </div>
        ${!d.done ? `
          <div style="font-size:12px;color:var(--ink-faint);text-align:center;">克制：大义 胜 利害 · 利害 胜 情理 · 情理 胜 大义</div>
          <div class="combat-cards">
            <button class="combat-card-btn" data-action="combat-act" data-move="righteous"><strong>晓以大义</strong><span style="font-size:12px;color:var(--ink-soft);">克制「利害」论点</span></button>
            <button class="combat-card-btn" data-action="combat-act" data-move="interest"><strong>剖析利害</strong><span style="font-size:12px;color:var(--ink-soft);">克制「情理」论点</span></button>
            <button class="combat-card-btn" data-action="combat-act" data-move="empathy"><strong>动之情理</strong><span style="font-size:12px;color:var(--ink-soft);">克制「大义」论点</span></button>
            <button class="combat-card-btn" data-action="combat-act" data-move="focus"><strong>沉思蓄言</strong><span style="font-size:12px;color:var(--ink-soft);">才气+38 · 稳住论势</span></button>
            ${d.player.techs.map(tid => {
              const t = SGData.TECHNIQUES[tid];
              const ok = d.player.spirit >= t.cost;
              return `<button class="combat-card-btn ult" data-action="combat-act" data-move="ult" data-tech="${tid}" ${ok ? '' : 'disabled'}>
                <strong style="color:var(--cinnabar-dark);">★ ${t.name}（耗${t.cost}）</strong>
                <span style="font-size:11px;color:var(--ink-soft);">${t.desc}</span>
              </button>`;
            }).join('')}
          </div>
        ` : `<button class="btn btn-primary btn-block" data-action="combat-finish">结束论战</button>`}
      `;
    }

    else if (m.type === 'battle') {
      const b = m.combat;
      const sel = b.getSelected();
      const reach = new Set(b.getReachable(sel));
      const atks = new Set(b.getAttackable(sel));
      const tNames = { plain: '', forest: '林', hill: '高', camp: '营' };

      title = `合战 · 攻打${b.targetCity.name}（第${b.turn}/12回合）`;
      let gridHtml = '';
      for (let r = 0; r < b.rows; r++) {
        for (let c = 0; c < b.cols; c++) {
          const terr = b.terrain[r][c];
          const key = `${r},${c}`;
          const u = b.units.find(x => x.hp > 0 && x.r === r && x.c === c);
          const cls = [
            't-cell', terr,
            reach.has(key) ? 'reachable' : '',
            atks.has(key) ? 'attackable' : '',
            (sel && sel.r === r && sel.c === c) ? 'selected' : ''
          ].join(' ');
          gridHtml += `
            <div class="${cls}" data-action="battle-cell" data-r="${r}" data-c="${c}">
              ${u ? `
                <div class="unit-token ${u.side} ${u.acted ? 'acted' : ''}">
                  <span>${esc(u.name)}</span>
                  <span class="unit-hp">${u.hp}</span>
                </div>
              ` : `<span>${tNames[terr]}</span>`}
            </div>
          `;
        }
      }

      body = `
        <div class="combat-arena" style="padding:10px;">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:12px;margin-bottom:8px;">
            <span>我军余兵：<strong>${b.units.filter(u => u.side === 'ally').reduce((a, u) => a + u.hp, 0)}</strong></span>
            <span style="color:#f4cf73;">军势：<strong>${b.commandPts}%</strong></span>
            <span>敌军余兵：<strong>${b.units.filter(u => u.side === 'enemy').reduce((a, u) => a + u.hp, 0)}</strong></span>
          </div>
          <div class="tactical-grid">${gridHtml}</div>
          <div class="combat-log-box" style="min-height:42px;">${esc(b.log)}</div>
        </div>
        ${!b.done ? `
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${b.techs.map(tid => {
              const t = SGData.TECHNIQUES[tid];
              return `<button class="btn btn-sm btn-gold" data-action="battle-tech" data-tech="${tid}" ${b.commandPts < t.cost ? 'disabled' : ''}>★ ${t.name}(${t.cost})</button>`;
            }).join('')}
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
            <button class="btn btn-jade" data-action="battle-auto">委任自动推进一回合</button>
            <button class="btn" data-action="battle-end-turn">结束我方回合</button>
          </div>
        ` : `<button class="btn btn-primary btn-block" data-action="combat-finish">战局结算</button>`}
      `;
    }

    else if (m.type === 'timing') {
      title = m.title || '精准演练';
      body = `
        <div class="card" style="text-align:center;">
          <p style="margin:0 0 12px;font-size:13px;color:var(--ink-soft);">
            共 <strong>3</strong> 次出招机会！当白光游标滑入中央<strong>赤红要害区</strong>时立即点按下方大按钮！
          </p>
          <div style="font-size:13px;margin-bottom:10px;">
            第 <strong>${Math.min(3, m.tries + 1)} / 3</strong> 击 · 已命中 <strong style="color:var(--cinnabar);">${m.hits}</strong> 次
          </div>
          <div class="timing-track" id="timing-track">
            <div class="timing-zone" style="left:${m.zoneStart}%;width:${m.zoneWidth}%;"></div>
            <div class="timing-cursor" id="timing-cursor" style="left:${m.pos}%;"></div>
          </div>
          <div style="margin-top:14px;">
            ${m.done
              ? `<button class="btn btn-primary btn-block" data-action="timing-finish">完成演练（命中 ${m.hits}/3）</button>`
              : `<button class="btn btn-primary btn-block" style="min-height:54px;font-size:16px;" data-action="timing-strike">就是现在 · 出手！</button>`}
          </div>
        </div>
      `;
    }

    else if (m.type === 'event') {
      const ev = m.event;
      title = `途中奇遇 · ${ev.title}`;
      body = `
        <div class="card" style="background:#fffaf0;">
          <p style="margin:0;font-size:14px;line-height:1.65;">${esc(ev.desc)}</p>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${ev.type === 'bandit_ambush' ? `
            <button class="btn btn-primary" data-action="ev-bandit-fight">拔刃迎敌！（单挑退匪，获赏金与名望）</button>
            <button class="btn" data-action="ev-bandit-pay">破财消灾（交出 ${ev.toll} 贯买路钱）</button>
          ` : ev.type === 'peddler' ? `
            <button class="btn btn-gold" data-action="ev-peddler-buy">全部吃下（共 ${ev.price * ev.qty} 贯得 ${ev.qty} 件${ev.good.name}）</button>
            <button class="btn btn-ghost" data-action="close-modal">婉拒离去</button>
          ` : ev.type === 'refugee' ? `
            <button class="btn btn-jade" data-action="ev-refugee-help">施舍 ${ev.cost} 贯济民（名望+25、礼法经验+30）</button>
            <button class="btn btn-ghost" data-action="close-modal">自顾不暇，匆匆离去</button>
          ` : `
            <button class="btn btn-primary" data-action="ev-hero-greet" data-id="${ev.heroId}">拱手结交（亲密+15）</button>
          `}
        </div>
      `;
    }

    else if (m.type === 'save') {
      const saves = SGEngine.getSaveSummaries();
      title = '卷宗存档管理';
      body = `
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${saves.map((sv, i) => `
            <div class="card" style="padding:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <div>
                <strong>${sv.key === 'auto' ? '自动存档' : `卷宗 ${i}`}</strong>
                <div style="font-size:12px;color:var(--ink-faint);">
                  ${sv.empty ? '空档位' : `${esc(sv.name)}（${esc(sv.title)}）· ${esc(sv.date)} · ${esc(sv.city)} · ${sv.gold}贯`}
                </div>
              </div>
              <div style="display:flex;gap:5px;">
                ${sv.key !== 'auto' ? `<button class="btn btn-sm btn-gold" data-action="save-slot" data-slot="${i}">保存</button>` : ''}
                ${!sv.empty ? `<button class="btn btn-sm btn-primary" data-action="load-save" data-key="${sv.key}">读取</button>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
        <div class="card" style="padding:10px;">
          <div style="font-size:12px;font-weight:700;margin-bottom:6px;">跨设备存档码（手机/电脑互通）</div>
          <div style="display:flex;gap:6px;margin-bottom:6px;">
            <button class="btn btn-sm" data-action="export-save">生成并复制存档码</button>
            <button class="btn btn-sm btn-jade" data-action="import-save">导入下方存档码</button>
          </div>
          <textarea id="save-code-box" class="input-field" rows="2" placeholder="可粘贴存档码后点击导入...">${esc(m.exportCode || '')}</textarea>
        </div>
        <button class="btn btn-ghost btn-block" data-action="back-title">返回主标题重新选角</button>
      `;
    }

    else if (m.type === 'story_event') {
      const ev = m.event;
      const speaker = s.heroes[ev.speakerId] || SGData.HEROES.find(x => x.id === ev.speakerId);
      title = `风云奇遇 · ${ev.title}`;
      body = `
        <div class="story-scene-box">
          <div style="display:flex;align-items:center;gap:12px;">
            ${speaker ? renderPortrait(speaker.name, speaker.faction, speaker.motif, 54) : ''}
            <div style="min-width:0;flex:1;">
              <div class="serif" style="font-size:17px;font-weight:700;color:#f6d58b;">${esc(ev.title)}</div>
              <div style="font-size:12px;color:#cbb89b;margin-top:2px;">${esc(ev.scene)}</div>
            </div>
          </div>
          <p style="margin:0;font-size:14px;line-height:1.7;color:#f5ead6;">${esc(ev.body)}</p>
        </div>
        <div style="font-size:12px;color:var(--ink-faint);font-weight:600;">请选择你的应对之策：</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${ev.choices.map(ch => `
            <button class="story-choice-btn" data-action="story-choice" data-effect="${ch.effect}">
              <strong style="font-size:14px;color:var(--cinnabar-dark);">${esc(ch.label)}</strong>
              <span style="font-size:12px;color:var(--ink-soft);">${esc(ch.sub)}</span>
            </button>
          `).join('')}
        </div>
      `;
    }

    else if (m.type === 'arc_reward') {
      title = `个人列传达成 · ${m.chapter}`;
      body = `
        <div class="story-scene-box">
          <div class="serif" style="font-size:18px;font-weight:700;color:#f6d58b;">★ ${esc(m.chapter)} 圆满完成！</div>
          <p style="margin:0;font-size:14px;line-height:1.7;color:#f7edd9;">${esc(m.storyText)}</p>
        </div>
        <div class="card" style="background:#fffaf0;border-color:var(--gold);">
          <div style="font-size:12px;color:var(--ink-faint);">列传专属嘉奖</div>
          <div style="font-size:14px;font-weight:700;color:var(--cinnabar-dark);margin-top:4px;">${esc(m.rewardText)}</div>
        </div>
        <button class="btn btn-primary btn-block" data-action="close-modal">继往开来 · 迈向新章</button>
      `;
    }

    const isCombatLock = ['duel', 'debate', 'battle'].includes(m.type) && !m.combat?.done;
    const isChoiceLock = ['event', 'story_event'].includes(m.type);
    return `
      <div class="modal-backdrop" data-action="backdrop-close">
        <div class="modal-sheet">
          <div class="modal-header">
            <h2>${esc(title)}</h2>
            ${isCombatLock
              ? `<span style="font-size:12px;color:#d6c5a7;">交锋中</span>`
              : isChoiceLock
                ? `<span style="font-size:12px;color:#d6c5a7;">抉择中</span>`
                : `<button class="modal-close" data-action="close-modal" aria-label="关闭">×</button>`}
          </div>
          <div class="modal-body">${body}</div>
        </div>
      </div>
    `;
  }

  /* ========================================================================
     9. 主渲染入口 & 动画驱动
     ======================================================================== */
  let lastRenderTab = null;
  let lastRenderModalType = null;

  function render() {
    const s = SGEngine.getState();
    if (!s) {
      lastRenderTab = null;
      lastRenderModalType = null;
      renderTitleScreen();
      return;
    }

    // 保留同页与同弹窗滚动位置，避免手机点按操作时滚回顶部
    const prevStageScroll = app.querySelector('.stage-scroll')?.scrollTop || 0;
    const prevModalScroll = app.querySelector('.modal-body')?.scrollTop || 0;
    const prevSidebarScroll = app.querySelector('.desktop-sidebar')?.scrollTop || 0;
    const curModalType = ui.modal ? ui.modal.type : null;

    let stageHtml = '';
    if (ui.tab === 'town') stageHtml = renderTownView(s);
    else if (ui.tab === 'map') stageHtml = renderMapView(s);
    else if (ui.tab === 'heroes') stageHtml = renderHeroesView(s);
    else if (ui.tab === 'profile') stageHtml = renderProfileView(s);
    else if (ui.tab === 'world') stageHtml = renderWorldView(s);

    const tabs = [
      { id: 'town',    label: '城内', badge: s.player.councilPending && !s.player.mission },
      { id: 'map',     label: '神州' },
      { id: 'heroes',  label: '名将' },
      { id: 'profile', label: '人物' },
      { id: 'world',   label: '天下' }
    ];

    app.innerHTML = `
      <div class="game-shell">
        ${renderTopBar(s)}
        <div class="main-body">
          ${renderDesktopSidebar(s)}
          <main class="stage-scroll">
            <div class="stage-container">${stageHtml}</div>
          </main>
        </div>
        <nav class="bottom-nav" aria-label="主导航">
          ${tabs.map(t => `
            <button class="nav-item ${ui.tab === t.id ? 'active' : ''}" data-action="switch-tab" data-tab="${t.id}">
              ${navIcon(t.id)}
              <span>${t.label}</span>
              ${t.badge ? `<i class="nav-badge"></i>` : ''}
            </button>
          `).join('')}
        </nav>
      </div>
      ${renderModal(s)}
    `;

    if (lastRenderTab === ui.tab) {
      const stEl = app.querySelector('.stage-scroll');
      if (stEl) stEl.scrollTop = prevStageScroll;
    }
    const sbEl = app.querySelector('.desktop-sidebar');
    if (sbEl) sbEl.scrollTop = prevSidebarScroll;
    if (curModalType && lastRenderModalType === curModalType) {
      const mbEl = app.querySelector('.modal-body');
      if (mbEl) mbEl.scrollTop = prevModalScroll;
    }
    lastRenderTab = ui.tab;
    lastRenderModalType = curModalType;

    if (ui.modal && ui.modal.type === 'timing' && !ui.modal.done) {
      startTimingLoop();
    }
  }

  function startTimingLoop() {
    stopAnim();
    let last = performance.now();
    function tick(now) {
      const m = ui.modal;
      if (!m || m.type !== 'timing' || m.done) return;
      const dt = (now - last) / 1000;
      last = now;
      m.pos += m.dir * m.speed * dt;
      if (m.pos >= 98) { m.pos = 98; m.dir = -1; }
      if (m.pos <= 2)  { m.pos = 2;  m.dir = 1; }
      const cursor = document.getElementById('timing-cursor');
      if (cursor) cursor.style.left = m.pos + '%';
      ui.rafId = requestAnimationFrame(tick);
    }
    ui.rafId = requestAnimationFrame(tick);
  }

  function launchTimingMinigame(title, onComplete) {
    openModal({
      type: 'timing',
      title,
      pos: 10,
      dir: 1,
      speed: 92,
      zoneStart: 36,
      zoneWidth: 28,
      tries: 0,
      hits: 0,
      done: false,
      onComplete
    });
  }

  /* ========================================================================
     10. 统一事件委托处理
     ======================================================================== */
  app.addEventListener('input', e => {
    if (e.target.id === 'inp-cname') ui.custom.name = e.target.value;
    if (e.target.id === 'inp-czi') ui.custom.zi = e.target.value;
  });

  app.addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const act = el.dataset.action;
    const s = SGEngine.getState();

    // --- 标题界面的操作 ---
    if (act === 'pick-scenario') {
      ui.selectedScenario = el.dataset.id;
      SGAudio.click();
      render();
      return;
    }
    if (act === 'title-mode') {
      ui.titleMode = el.dataset.mode;
      SGAudio.click();
      render();
      return;
    }
    if (act === 'pick-preset') {
      ui.selectedPreset = el.dataset.id;
      SGAudio.click();
      render();
      return;
    }
    if (act === 'set-origin') {
      ui.custom.origin = el.dataset.origin;
      SGAudio.click();
      render();
      return;
    }
    if (act === 'stat-inc') {
      const k = el.dataset.stat;
      if (ui.custom.points > 0 && ui.custom[k] < 95) {
        ui.custom[k] += 2;
        ui.custom.points -= 2;
        SGAudio.click();
        render();
      }
      return;
    }
    if (act === 'stat-dec') {
      const k = el.dataset.stat;
      if (ui.custom[k] > 45) {
        ui.custom[k] -= 2;
        ui.custom.points += 2;
        SGAudio.click();
        render();
      }
      return;
    }
    if (act === 'start-preset') {
      SGAudio.drum();
      ui.tab = 'town';
      SGEngine.newGameFromPreset(ui.selectedPreset, ui.selectedScenario);
      showToast('启程入世！先按个人列传与官府评定大展宏图吧');
      return;
    }
    if (act === 'start-custom') {
      SGAudio.drum();
      ui.tab = 'town';
      SGEngine.newGameCustom({
        name: ui.custom.name,
        zi: ui.custom.zi,
        origin: ui.custom.origin,
        scenarioId: ui.selectedScenario,
        stats: { lead: ui.custom.lead, war: ui.custom.war, int: ui.custom.int, pol: ui.custom.pol, charm: ui.custom.charm }
      });
      showToast('原创武将已踏入三国乱世！');
      return;
    }
    if (act === 'load-save') {
      if (SGEngine.loadSlot(el.dataset.key)) {
        closeModal();
        ui.tab = 'town';
        showToast('已读取卷宗进度！');
      }
      return;
    }

    if (!s) return;
    const p = s.player;

    // --- 通用导航与工具 ---
    if (act === 'toggle-audio') {
      const on = SGAudio.toggle();
      showToast(on ? '音效已开启' : '音效已静音');
      render();
      return;
    }
    if (act === 'switch-tab') {
      ui.tab = el.dataset.tab;
      if (ui.tab === 'map') ui.selectedMapCity = p.city;
      SGAudio.click();
      render();
      return;
    }
    if (act === 'close-and-tab') {
      ui.tab = el.dataset.tab;
      closeModal();
      return;
    }
    if (act === 'close-modal') {
      closeModal();
      return;
    }
    if (act === 'backdrop-close') {
      if (e.target === el && ui.modal && !['duel', 'debate', 'battle', 'event', 'story_event'].includes(ui.modal.type)) closeModal();
      return;
    }
    if (act === 'open-save') {
      openModal({ type: 'save' });
      return;
    }
    if (act === 'save-slot') {
      SGEngine.saveSlot(el.dataset.slot);
      showToast(`已保存至卷宗 ${el.dataset.slot}`);
      render();
      return;
    }
    if (act === 'export-save') {
      const code = SGEngine.exportSaveString();
      ui.modal.exportCode = code;
      if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
      showToast('存档码已生成并尝试复制到剪贴板！');
      render();
      return;
    }
    if (act === 'import-save') {
      const box = document.getElementById('save-code-box');
      if (box && SGEngine.importSaveString(box.value)) {
        closeModal();
        showToast('导入存档成功！');
      } else {
        showToast('存档码格式无效，请检查后重试');
      }
      return;
    }
    if (act === 'back-title') {
      closeModal();
      SGEngine.clearState();
      return;
    }

    // --- 城内设施 ---
    if (act === 'open-facility') {
      SGAudio.click();
      openModal({ type: el.dataset.fac });
      return;
    }
    if (act === 'rest-home') {
      const res = SGEngine.restAtHome();
      showToast(res.extraMsg ? `休养${res.days}日精力尽复！${res.extraMsg}` : `休养${res.days}日，体力已完全恢复！`);
      closeModal();
      return;
    }
    if (act === 'market-sub') {
      ui.modal.subTab = el.dataset.sub;
      SGAudio.click();
      render();
      return;
    }
    if (act === 'buy-good') {
      const res = SGEngine.buyGood(el.dataset.id, Number(el.dataset.qty));
      showToast(res.ok ? `购入 ${res.qty} 件，花费 ${res.total} 贯` : res.msg);
      return;
    }
    if (act === 'sell-good') {
      const res = SGEngine.sellGood(el.dataset.id, Number(el.dataset.qty));
      showToast(res.ok ? `售出 ${res.qty} 件，得 ${res.revenue} 贯（净利 ${res.profit >= 0 ? '+' : ''}${res.profit}）` : res.msg);
      return;
    }
    if (act === 'buy-treasure') {
      const res = SGEngine.buyTreasure(el.dataset.id);
      showToast(res.ok ? '已购入珍宝！可在【人物】装备或赠予名将' : res.msg);
      return;
    }
    if (act === 'equip') {
      SGEngine.equipTreasure(el.dataset.id);
      return;
    }

    // --- 酒肆 ---
    if (act === 'tavern-drink') {
      const res = SGEngine.drinkAtTavern();
      if (!res.ok) { showToast(res.msg); return; }
      ui.modal.tip = res.tip;
      showToast('畅饮美酒，体力+38，获商路情报！');
      render();
      return;
    }
    if (act === 'tavern-treat') {
      const res = SGEngine.treatTavern();
      showToast(res.ok ? `宴请满座！本城 ${res.count} 位名将亲密度+8` : res.msg);
      return;
    }
    if (act === 'take-bounty') {
      const b = s.cityBounties[Number(el.dataset.idx)];
      if (!b) return;
      p.bounty = JSON.parse(JSON.stringify(b));
      p.bounty.daysLeft = b.days;
      SGEngine.addLog(`揭下酒肆悬赏：【${b.name}】。`, false);
      SGAudio.drum();
      showToast(`已接取悬赏【${b.name}】！`);
      closeModal();
      return;
    }
    if (act === 'do-bounty') {
      const b = p.bounty;
      if (!b) return;
      const eff = SGEngine.getEffectiveStats();
      if (b.type === 'duel') {
        const duel = SGCombat.createDuel({
          playerName: p.name, playerWar: eff.war, playerSkill: p.skills.martial || 0, playerTechs: p.techs,
          enemyName: b.id === 'b_bandit' ? '黑风寨贼首' : '劫道绿林头目', enemyWar: b.difficulty, enemySkill: 2,
          onFinish: (win) => {
            if (win) {
              p.gold += b.rewardGold; p.fame += b.rewardFame; p.duelWins += 1; p.bountiesDone = (p.bountiesDone || 0) + 1;
              SGEngine.gainSkillXp('martial', 45);
              SGEngine.addLog(`单挑斩破贼首，完成悬赏【${b.name}】！获赏 ${b.rewardGold} 贯。`, true);
              showToast(`悬赏大胜！+${b.rewardGold}贯 · 名望+${b.rewardFame}`);
            } else {
              p.hp = Math.max(10, p.hp - 25);
              SGEngine.addLog(`悬赏【${b.name}】交手失利，负伤撤退。`, false);
              showToast('交手惜败，休整再战！');
            }
            p.bounty = null;
            SGEngine.advanceDays(3);
            closeModal();
          }
        });
        openModal({ type: 'duel', combat: duel });
      } else if (b.type === 'debate') {
        const debate = SGCombat.createDebate({
          playerName: p.name, playerInt: eff.int, playerSkill: p.skills.rhetoric || 0, playerTechs: p.techs,
          enemyName: '刁钻商行管事', enemyInt: b.difficulty, enemySkill: 2, topic: '商讼曲直',
          onFinish: (win) => {
            if (win) {
              p.gold += b.rewardGold; p.fame += b.rewardFame; p.debateWins += 1; p.bountiesDone = (p.bountiesDone || 0) + 1;
              SGEngine.gainSkillXp('rhetoric', 45);
              SGEngine.addLog(`以理服人平息商讼，获赏 ${b.rewardGold} 贯！`, true);
              showToast(`舌战完胜！+${b.rewardGold}贯`);
            } else {
              showToast('未能说服商行，悬赏作罢');
            }
            p.bounty = null;
            SGEngine.advanceDays(2);
            closeModal();
          }
        });
        openModal({ type: 'debate', combat: debate });
      } else {
        p.gold += b.rewardGold;
        p.fame += b.rewardFame + (p.skills.medicine || 0) * 10;
        p.bountiesDone = (p.bountiesDone || 0) + 1;
        SGEngine.gainSkillXp('medicine', 55);
        SGEngine.addLog(`赴乡野施药义诊，活人无数，获赏 ${b.rewardGold} 贯并扬仁名！`, true);
        p.bounty = null;
        SGEngine.advanceDays(4);
        showToast(`义诊圆满！名望大增！`);
      }
      return;
    }

    // --- 官府操作 ---
    if (act === 'accept-mission') {
      const ch = ui.modal.missions[Number(el.dataset.idx)];
      if (ch) {
        SGEngine.acceptMission(ch);
        showToast(`已领受主命【${ch.name}】！`);
        render();
      }
      return;
    }
    if (act === 'work-mission') {
      const res = SGEngine.workOnMission(el.dataset.mode);
      showToast(res.ok ? `推进进度 +${res.gain}%（当前 ${res.progress}%）` : res.msg);
      render();
      return;
    }
    if (act === 'mission-minigame') {
      if (p.hp < 15) { showToast('体力不足！'); return; }
      launchTimingMinigame('主命精研 · 时机挑战', (hits) => {
        const mode = hits >= 2 ? 'perfect' : 'normal';
        const res = SGEngine.workOnMission(mode);
        showToast(hits >= 2 ? `妙策大成！进度暴增 +${res.gain}%！` : `稳步推进 +${res.gain}%`);
        openModal({ type: 'palace' });
      });
      return;
    }
    if (act === 'mission-bandit-duel') {
      const eff = SGEngine.getEffectiveStats();
      const duel = SGCombat.createDuel({
        playerName: p.name, playerWar: eff.war, playerSkill: p.skills.martial || 0, playerTechs: p.techs,
        enemyName: '山贼寨主', enemyWar: 64 + p.rank * 3, enemySkill: 2,
        onFinish: (win) => {
          if (win && p.mission) {
            p.mission.progress = 100;
            p.duelWins += 1;
            SGEngine.gainSkillXp('martial', 45);
            showToast('阵斩贼首！速回官府缴令！');
            openModal({ type: 'palace' });
          } else {
            p.hp = Math.max(10, p.hp - 25);
            showToast('惜败撤退，休养后再讨贼寇');
            closeModal();
          }
          SGEngine.advanceDays(3);
        }
      });
      openModal({ type: 'duel', combat: duel });
      return;
    }
    if (act === 'mission-debate') {
      const eff = SGEngine.getEffectiveStats();
      const city = s.cities[p.city];
      const debate = SGCombat.createDebate({
        playerName: p.name, playerInt: eff.int, playerSkill: p.skills.rhetoric || 0, playerTechs: p.techs,
        enemyName: `${city.name}主簿`, enemyInt: 66 + p.rank * 3, enemySkill: 2, topic: p.mission.name,
        onFinish: (win) => {
          if (win && p.mission) {
            p.mission.progress = 100;
            p.debateWins += 1;
            if (p.mission.id === 'rumor') city.def = Math.max(30, city.def - 10);
            SGEngine.gainSkillXp('rhetoric', 50);
            showToast('舌战得手！主命已达 100%，回己城官府缴令！');
          } else {
            showToast('游说未果，整顿辞令后再试');
          }
          SGEngine.advanceDays(3);
          closeModal();
        }
      });
      openModal({ type: 'debate', combat: debate });
      return;
    }
    if (act === 'submit-mission') {
      const res = SGEngine.submitMission();
      if (res.ok) {
        showToast(`缴令成功！功勋+${res.meritGain} · 赏钱+${res.goldGain}`);
        if (res.notices.length) setTimeout(() => showToast(res.notices[0]), 900);
        closeModal();
      }
      return;
    }
    if (act === 'join-faction') {
      const res = SGEngine.joinFaction(el.dataset.faction);
      showToast(res.ok ? `仕官成功！荣任【${res.title}】！` : res.msg);
      closeModal();
      return;
    }
    if (act === 'resign') {
      SGEngine.resignFaction(el.dataset.career);
      showToast('已辞官下野，重返自由之身！');
      closeModal();
      return;
    }
    if (act === 'rebel') {
      const res = SGEngine.declareIndependence();
      showToast(res.ok ? '大旗高举，自立为一方诸侯！' : res.msg);
      if (res.ok) closeModal();
      return;
    }
    if (act === 'switch-career') {
      SGEngine.switchFreeCareer(el.dataset.career);
      showToast(`已切换志向：${SGData.CAREERS[el.dataset.career].name}`);
      return;
    }

    // --- 攻城合战 ---
    if (act === 'start-battle') {
      const targetCity = s.cities[el.dataset.city];
      if (!targetCity) return;
      if (p.hp < 25) { showToast('体力不足 25，请先休整再出征！'); return; }
      const eff = SGEngine.getEffectiveStats();
      const enemyLeader = s.heroes[targetCity.governor] || Object.values(s.heroes).find(h => h.city === targetCity.id);
      const rank = SGEngine.getRankInfo();
      const armySize = Math.max(p.troops, Math.round(rank.maxTroops * 0.85), Math.round(s.cities[p.city].troops * 0.45));

      const compHeroes = (p.companions || []).map(cid => s.heroes[cid]).filter(Boolean);
      const battle = SGCombat.createTacticalBattle({
        playerName: p.name,
        playerStats: eff,
        playerSkills: p.skills,
        playerTechs: p.techs,
        playerTroops: armySize,
        targetCity,
        enemyLeader,
        companions: compHeroes,
        onFinish: (win) => {
          p.hp = Math.max(10, p.hp - 25);
          SGEngine.advanceDays(8);
          if (win) {
            SGEngine.captureCity(targetCity.id);
            showToast(`大破守军，攻克【${targetCity.name}】！`);
          } else {
            SGEngine.addLog(`攻打【${targetCity.name}】未克，全军撤回休整。`, false);
            showToast('攻城受挫，整军再战！');
          }
          closeModal();
        }
      });
      SGAudio.drum();
      openModal({ type: 'battle', combat: battle });
      return;
    }

    // --- 武馆 / 书院修习 ---
    if (act === 'train-instant') {
      const res = SGEngine.trainSkillInstant(el.dataset.skill, 50, 48, 4);
      showToast(res.ok ? (res.leveledUp ? `技艺突破至【${SGData.SKILL_RANKS[res.lv]}】！` : `潜心修习完成，经验+${res.xp}`) : res.msg);
      render();
      return;
    }
    if (act === 'train-game') {
      if (p.gold < 50) { showToast('束脩不足 50 贯！'); return; }
      if (p.hp < 18) { showToast('体力不足 18！'); return; }
      const skillId = el.dataset.skill;
      const sk = SGData.SKILLS.find(x => x.id === skillId);
      const backType = ui.modal.type;
      launchTimingMinigame(`演练「${sk.name}」`, (hits) => {
        const xp = hits === 3 ? 96 : hits === 2 ? 78 : hits === 1 ? 56 : 36;
        const res = SGEngine.trainSkillInstant(skillId, 50, xp, 4);
        showToast(res.leveledUp ? `演练大成！「${sk.name}」突破至【${SGData.SKILL_RANKS[res.lv]}】！` : `命中 ${hits}/3，获得 ${xp} 点经验！`);
        openModal({ type: backType });
      });
      return;
    }
    if (act === 'timing-strike') {
      const m = ui.modal;
      if (!m || m.done) return;
      const hit = m.pos >= m.zoneStart && m.pos <= m.zoneStart + m.zoneWidth;
      m.tries += 1;
      if (hit) { m.hits += 1; SGAudio.debateHit(); showToast('精准命中！'); }
      else { SGAudio.fail(); showToast('稍有偏差！'); }
      m.speed += 18;
      if (m.tries >= 3) {
        m.done = true;
        stopAnim();
      }
      render();
      return;
    }
    if (act === 'timing-finish') {
      const cb = ui.modal?.onComplete;
      const hits = ui.modal?.hits || 0;
      if (cb) cb(hits);
      return;
    }

    // --- 地图移动 ---
    if (act === 'map-select') {
      ui.selectedMapCity = el.dataset.id;
      SGAudio.click();
      render();
      return;
    }
    if (act === 'travel' || act === 'travel-close') {
      const targetId = el.dataset.id;
      const res = SGEngine.travelTo(targetId);
      if (!res.ok) { showToast(res.msg); return; }
      ui.tab = 'town';
      ui.selectedMapCity = targetId;
      showToast(`跋涉 ${res.days} 日抵达【${s.cities[targetId].name}】`);
      if (res.notices.length) setTimeout(() => showToast(res.notices[0]), 900);
      if (s.pendingStoryEvent) {
        const bev = SGData.BRANCHING_EVENTS.find(x => x.id === s.pendingStoryEvent);
        if (bev) { openModal({ type: 'story_event', event: bev }); return; }
      }
      if (res.event) openModal({ type: 'event', event: res.event });
      else closeModal();
      return;
    }

    // --- 途中奇遇响应 ---
    if (act === 'ev-bandit-fight') {
      const ev = ui.modal.event;
      const eff = SGEngine.getEffectiveStats();
      const duel = SGCombat.createDuel({
        playerName: p.name, playerWar: eff.war, playerSkill: p.skills.martial || 0, playerTechs: p.techs,
        enemyName: '拦路匪首', enemyWar: ev.enemyWar, enemySkill: 1,
        onFinish: (win) => {
          if (win) {
            p.gold += 140; p.fame += 22; p.duelWins += 1;
            SGEngine.gainSkillXp('martial', 38);
            SGEngine.addLog(`官道斩退拦路山贼，缴获赃银 140 贯！`, true);
            showToast('击退山贼！缴获 140 贯、名望+22');
          } else {
            p.gold = Math.max(0, p.gold - ev.toll);
            p.hp = Math.max(10, p.hp - 20);
            showToast(`不敌匪众，遗失 ${ev.toll} 贯`);
          }
          closeModal();
        }
      });
      openModal({ type: 'duel', combat: duel });
      return;
    }
    if (act === 'ev-bandit-pay') {
      const toll = ui.modal.event.toll;
      p.gold = Math.max(0, p.gold - toll);
      SGEngine.addLog(`行路遇匪，交出 ${toll} 贯买路钱脱身。`, false);
      showToast(`破财消灾，花费 ${toll} 贯`);
      closeModal();
      return;
    }
    if (act === 'ev-peddler-buy') {
      const ev = ui.modal.event;
      const cost = ev.price * ev.qty;
      if (p.gold < cost) { showToast('钱财不足！'); return; }
      if (SGEngine.getUsedCargo() + ev.qty > SGEngine.getMaxCargo()) { showToast('货车空间不足！'); return; }
      p.gold -= cost;
      const prev = p.cargo[ev.good.id] || { qty: 0, avgCost: 0 };
      const tot = prev.qty + ev.qty;
      p.cargo[ev.good.id] = { qty: tot, avgCost: Math.round((prev.qty * prev.avgCost + cost) / tot) };
      SGAudio.coin();
      showToast(`低价购得 ${ev.qty} 件【${ev.good.name}】！`);
      closeModal();
      return;
    }
    if (act === 'ev-refugee-help') {
      const cost = ui.modal.event.cost;
      if (p.gold < cost) { showToast('钱财不足！'); return; }
      p.gold -= cost;
      p.fame += 25;
      SGEngine.gainSkillXp('etiquette', 30);
      SGEngine.addLog(`途中施舍流民 ${cost} 贯，乡野传颂你的仁名（名望+25）。`, false);
      showToast('仁德播扬！名望+25');
      closeModal();
      return;
    }
    if (act === 'ev-hero-greet') {
      const h = s.heroes[el.dataset.id];
      if (h) {
        h.affinity = Math.min(100, h.affinity + 15);
        SGEngine.checkHeroCardUnlock(h);
        showToast(`与【${h.name}】把酒相逢，亲密+15！`);
      }
      closeModal();
      return;
    }

    // --- 名将录 & 拜访互动 ---
    if (act === 'hero-filter') {
      ui.heroFilter = el.dataset.filter;
      SGAudio.click();
      render();
      return;
    }
    if (act === 'open-hero') {
      SGAudio.click();
      openModal({ type: 'hero', heroId: el.dataset.id, showGifts: false, feedback: '' });
      return;
    }
    if (act === 'hero-gift-toggle') {
      ui.modal.showGifts = !ui.modal.showGifts;
      SGAudio.click();
      render();
      return;
    }
    if (act === 'hero-act') {
      const res = SGEngine.interactHero(el.dataset.id, el.dataset.act);
      if (ui.modal) ui.modal.feedback = res.msg;
      showToast(res.msg);
      render();
      return;
    }
    if (act === 'hero-gift') {
      const res = SGEngine.interactHero(el.dataset.id, 'gift', el.dataset.tid);
      if (ui.modal) {
        ui.modal.feedback = res.msg;
        ui.modal.showGifts = false;
      }
      showToast(res.msg);
      render();
      return;
    }
    if (act === 'hero-duel') {
      const h = s.heroes[el.dataset.id];
      if (!h) return;
      if (p.hp < 15) { showToast('体力不足 15，请先休整！'); return; }
      const eff = SGEngine.getEffectiveStats();
      const duel = SGCombat.createDuel({
        playerName: p.name, playerWar: eff.war, playerSkill: p.skills.martial || 0, playerTechs: p.techs,
        enemyName: h.name, enemyWar: h.war, enemySkill: h.skills?.martial || 2, enemyTech: h.tech,
        onFinish: (win) => {
          p.hp = Math.max(5, p.hp - 15);
          const affGain = win ? 16 : 8;
          h.affinity = Math.min(100, h.affinity + affGain);
          const cardMsg = SGEngine.checkHeroCardUnlock(h);
          SGEngine.gainSkillXp('martial', win ? 55 : 28);
          if (win) { p.duelWins += 1; p.fame += 24; }
          SGEngine.advanceDays(2);
          SGEngine.addLog(`与【${h.name}】切磋武艺${win ? '获胜，英雄相惜' : '虽败犹荣，获益良多'}（亲密+${affGain}）。`, win);
          openModal({ type: 'hero', heroId: h.id, feedback: `${win ? '切磋大胜！' : '切磋落败，'}${h.name}对你刮目相看（亲密+${affGain}）。${cardMsg}` });
        }
      });
      openModal({ type: 'duel', combat: duel });
      return;
    }
    if (act === 'hero-debate') {
      const h = s.heroes[el.dataset.id];
      if (!h) return;
      if (p.hp < 12) { showToast('体力不足 12！'); return; }
      const eff = SGEngine.getEffectiveStats();
      const debate = SGCombat.createDebate({
        playerName: p.name, playerInt: eff.int, playerSkill: p.skills.rhetoric || 0, playerTechs: p.techs,
        enemyName: h.name, enemyInt: h.int, enemySkill: h.skills?.rhetoric || 2, topic: '九州大略',
        onFinish: (win) => {
          p.hp = Math.max(5, p.hp - 12);
          const affGain = win ? 16 : 8;
          h.affinity = Math.min(100, h.affinity + affGain);
          const cardMsg = SGEngine.checkHeroCardUnlock(h);
          SGEngine.gainSkillXp('rhetoric', win ? 55 : 28);
          if (win) { p.debateWins += 1; p.fame += 22; }
          SGEngine.advanceDays(2);
          openModal({ type: 'hero', heroId: h.id, feedback: `${win ? '论道折服对方！' : '虽处下风亦畅所欲言，'}亲密+${affGain}。${cardMsg}` });
        }
      });
      openModal({ type: 'debate', combat: debate });
      return;
    }

    // --- V2.0 剧情列传、分支抉择、副将、联姻、商栈、丹药与年度大会 ---
    if (act === 'claim-arc') {
      const res = SGEngine.claimArcChapter();
      if (!res.ok) { showToast(res.msg); return; }
      openModal({ type: 'arc_reward', chapter: res.chapter, storyText: res.storyText, rewardText: res.rewardText });
      return;
    }
    if (act === 'open-story-event') {
      const evId = el.dataset.id || s.pendingStoryEvent;
      const ev = SGData.BRANCHING_EVENTS.find(x => x.id === evId);
      if (ev) openModal({ type: 'story_event', event: ev });
      return;
    }
    if (act === 'tavern-rumor') {
      if (p.gold < 40) { showToast('打听奇闻需 40 贯茶钱！'); return; }
      const ev = SGEngine.triggerRandomStoryEvent();
      if (!ev) { showToast('天下已发生的重大奇闻皆已历遍，待岁月推进再探新局！'); return; }
      p.gold -= 40;
      SGEngine.autoSave();
      SGAudio.drum();
      openModal({ type: 'story_event', event: ev });
      return;
    }
    if (act === 'story-choice') {
      const res = SGEngine.resolveBranchingChoice(el.dataset.effect);
      if (res.launch) {
        const eff = SGEngine.getEffectiveStats();
        const L = res.launch;
        if (L.type === 'duel') {
          const duel = SGCombat.createDuel({
            playerName: p.name, playerWar: eff.war, playerSkill: p.skills.martial || 0, playerTechs: p.techs,
            enemyName: L.enemyName, enemyWar: L.enemyWar, enemySkill: L.enemySkill || 2,
            onFinish: (win) => {
              if (win) { L.onWin(); showToast('奇遇激战大胜！丰厚赏赐已入囊！'); }
              else { L.onLose(); showToast('交锋惜败，整顿后再战！'); }
              SGEngine.checkCareerPromotion();
              SGEngine.checkAchievements();
              SGEngine.autoSave();
              closeModal();
            }
          });
          openModal({ type: 'duel', combat: duel });
        } else {
          const debate = SGCombat.createDebate({
            playerName: p.name, playerInt: eff.int, playerSkill: p.skills.rhetoric || 0, playerTechs: p.techs,
            enemyName: L.enemyName, enemyInt: L.enemyInt, enemySkill: L.enemySkill || 2, topic: L.topic || '天下大势',
            onFinish: (win) => {
              if (win) { L.onWin(); showToast('舌战折服群雄！声名远播！'); }
              else { L.onLose(); showToast('言辞稍逊，受益匪浅！'); }
              SGEngine.checkCareerPromotion();
              SGEngine.checkAchievements();
              SGEngine.autoSave();
              closeModal();
            }
          });
          openModal({ type: 'debate', combat: debate });
        }
      } else {
        if (res.msg) showToast(res.msg);
        closeModal();
      }
      return;
    }
    if (act === 'buy-shop') {
      const res = SGEngine.buyShop(p.city);
      showToast(res.msg);
      render();
      return;
    }
    if (act === 'buy-item') {
      const res = SGEngine.buyConsumable(el.dataset.id);
      showToast(res.msg);
      render();
      return;
    }
    if (act === 'use-item') {
      const res = SGEngine.useConsumable(el.dataset.id);
      showToast(res.msg);
      render();
      return;
    }
    if (act === 'hero-companion') {
      const res = SGEngine.toggleCompanion(el.dataset.id);
      if (ui.modal) ui.modal.feedback = res.msg;
      showToast(res.msg);
      render();
      return;
    }
    if (act === 'hero-marry') {
      const res = SGEngine.proposeMarriage(el.dataset.id);
      if (ui.modal) ui.modal.feedback = res.msg;
      showToast(res.msg);
      render();
      return;
    }
    if (act === 'start-tournament') {
      const tour = SGEngine.getActiveTournament();
      if (!tour) { showToast('当前非年度盛会月份或今年已参赛！'); return; }
      if (p.hp < 30) { showToast('参赛需至少 30 体力，请先服药或休整！'); return; }
      const runRound = (idx) => {
        const opp = tour.rounds[idx];
        const eff = SGEngine.getEffectiveStats();
        const isLast = idx === tour.rounds.length - 1;
        if (tour.type === 'duel') {
          const duel = SGCombat.createDuel({
            playerName: p.name, playerWar: eff.war, playerSkill: p.skills.martial || 0, playerTechs: p.techs,
            enemyName: `大会第${idx + 1}战·${opp.name}`, enemyWar: opp.war, enemySkill: opp.skill, enemyTech: opp.tech,
            onFinish: (win) => {
              if (win) {
                p.duelWins += 1;
                SGEngine.gainSkillXp('martial', 45);
                if (!isLast) {
                  showToast(`第 ${idx + 1} 战告捷！迎战下一轮强敌！`);
                  runRound(idx + 1);
                } else {
                  p.hp = Math.max(10, p.hp - 30);
                  const rw = SGEngine.finishTournament('duel', true);
                  SGEngine.advanceDays(3);
                  showToast(`勇夺【天下武魁】！获 800 贯及名宝【${rw.prize}】！`);
                  closeModal();
                }
              } else {
                p.hp = Math.max(10, p.hp - 25);
                SGEngine.finishTournament('duel', false);
                SGEngine.advanceDays(2);
                showToast(`止步第 ${idx + 1} 轮，来年再战！`);
                closeModal();
              }
            }
          });
          openModal({ type: 'duel', combat: duel });
        } else {
          const debate = SGCombat.createDebate({
            playerName: p.name, playerInt: eff.int, playerSkill: p.skills.rhetoric || 0, playerTechs: p.techs,
            enemyName: `清谈第${idx + 1}战·${opp.name}`, enemyInt: opp.int, enemySkill: opp.skill, topic: '治国安邦策',
            onFinish: (win) => {
              if (win) {
                p.debateWins += 1;
                SGEngine.gainSkillXp('rhetoric', 45);
                if (!isLast) {
                  showToast(`第 ${idx + 1} 轮胜出！晋级下一场论战！`);
                  runRound(idx + 1);
                } else {
                  p.hp = Math.max(10, p.hp - 25);
                  const rw = SGEngine.finishTournament('debate', true);
                  SGEngine.advanceDays(3);
                  showToast(`荣登【九州名辩】！获 800 贯及典籍【${rw.prize}】！`);
                  closeModal();
                }
              } else {
                p.hp = Math.max(10, p.hp - 20);
                SGEngine.finishTournament('debate', false);
                SGEngine.advanceDays(2);
                showToast(`清谈止步第 ${idx + 1} 轮，回去精研策论！`);
                closeModal();
              }
            }
          });
          openModal({ type: 'debate', combat: debate });
        }
      };
      SGAudio.drum();
      runRound(0);
      return;
    }

    // --- 战斗系统通用操作 ---
    if (act === 'combat-act' && ui.modal?.combat) {
      ui.modal.combat.act(el.dataset.move, el.dataset.tech || null);
      render();
      return;
    }
    if (act === 'battle-cell' && ui.modal?.combat) {
      ui.modal.combat.clickCell(Number(el.dataset.r), Number(el.dataset.c));
      render();
      return;
    }
    if (act === 'battle-tech' && ui.modal?.combat) {
      ui.modal.combat.useTech(el.dataset.tech);
      render();
      return;
    }
    if (act === 'battle-auto' && ui.modal?.combat) {
      ui.modal.combat.autoStep();
      render();
      return;
    }
    if (act === 'battle-end-turn' && ui.modal?.combat) {
      ui.modal.combat.endPlayerTurn();
      render();
      return;
    }
    if (act === 'combat-finish' && ui.modal?.combat) {
      const c = ui.modal.combat;
      if (c.onFinish) c.onFinish(c.winner === 'player');
      return;
    }
  });

  // 订阅引擎状态变化自动重绘
  SGEngine.subscribe(() => render());
  render();

  return { render, showToast };
})();
