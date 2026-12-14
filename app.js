// 月園犬隻資料表・前端主程式
(function () {
  'use strict';
  const A = window.FMApi;
  const $app = document.getElementById('app');

  // ---------- 常數 ----------
  const AREAS = ['A區', 'B區', 'C區', 'K', '冷氣房', '二倉', 'D區', 'WC'];
  const seq = (p, n) => Array.from({ length: n }, (_, i) => p + (i + 1));
  const CAGES = {
    'A區': seq('A', 18), 'B區': ['B1', 'B2', 'B3', 'B4-1', 'B4-2', 'B4-3', 'B4-4'], 'C區': seq('C', 15), 'D區': seq('D', 27),
    'K': ['K'], '冷氣房': ['冷氣房'], '二倉': ['二倉'], 'WC': ['WC'],
  };
  const ALL_CAGES = AREAS.reduce((a, k) => a.concat(CAGES[k]), []);
  const BREEDS = ['米克斯', '比特犬', '臘腸犬', '米格魯', '貴賓犬', '麝香豬'];
  const GOOD_TAGS = ['友善', '親人', '活潑', '穩定'];
  const WARN_TAGS = ['膽小', '吠叫', '緊張', '攻擊性'];
  const LEAVES = ['寄養', '送養', '死亡', '逃脫'];
  const QUICK = ['十合一、狂犬。', '驅蟲。', '健康檢查。'];
  const TINTS = [['#EFE6D8', '#8A6A43'], ['#D7E3DF', '#3F6A62'], ['#DDE1EA', '#4A5778'], ['#EADFD9', '#85574A'], ['#E4E7D6', '#5E6A3A']];
  const LOGO = 'logo.png';

  const I = {
    dog: (s) => `<svg width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18c-4-1-7 3-6 9 1 3 3 3 5 1"/><path d="M34 18c4-1 7 3 6 9-1 3-3 3-5 1"/><path d="M14 20c0-6 4-10 10-10s10 4 10 10v8c0 6-4 10-10 10s-10-4-10-10z"/><circle cx="20" cy="24" r="1.2" fill="currentColor"/><circle cx="28" cy="24" r="1.2" fill="currentColor"/><path d="M22 30h4l-2 2z" fill="currentColor"/></svg>`,
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    x: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    cam: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
    alert: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex-shrink:0;margin-top:2px"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>',
    print: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/></svg>',
    pen: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h16"/><path d="M14.5 4.5l5 5L9 20H4v-5z"/></svg>',
    tabs: {
      cages: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
      dogs: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2.2"/><path d="M5.8 16c.6-1.5 1.8-2.3 3.2-2.3s2.6.8 3.2 2.3"/><path d="M15 10h3.5M15 14h2.5"/></svg>',
      overview: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 20h18"/><path d="M6.5 16v-5M12 16V5M17.5 16v-8"/></svg>',
      care: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4"/><path d="M12 9v6M9 12h6"/></svg>',
      usage: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.2 20.2a4.7 4.7 0 0 1-6.6-6.6l9.8-9.8a4.7 4.7 0 0 1 6.6 6.6z"/><path d="M8.5 8.7l6.8 6.8"/></svg>',
    },
  };

  // ---------- 狀態 ----------
  const S = { data: null, offline: false, phase: 'splash', loginMsg: '' };
  const ui = {
    area: 'A區', sheet: null, sheetArea: null, pending: null,
    dogArea: '全部', dogQuery: '', photoIdx: 0, allLogs: false, formErr: '',
    careMode: 'batch', careText: '', careDate: today(), carePick: null, careQuery: '',
    printQuery: '', printId: null, editCare: null, useArea: '全區', useFilter: '全部', useQuery: '', batchW: false, wEdits: {},
  };

  // ---------- 工具 ----------
  function today() { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function esc(s) { return String(s === undefined || s === null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function areaOf(c) { if (!c) return '未分配'; if (/^[ABCD]\d/.test(c)) return c[0] + '區'; return c; }
  function isPig(d) { return d.breed === '麝香豬'; }
  function inCare(d) { return !d.leave; }
  function num(w) { const n = parseFloat(w); return isNaN(n) ? null : n; }
  function ageOf(born) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(born || '')) return null;
    const [y, m, d] = born.split('-').map(Number); const t = new Date();
    let a = t.getFullYear() - y; if (t.getMonth() + 1 < m || (t.getMonth() + 1 === m && t.getDate() < d)) a--;
    return Math.max(0, a);
  }
  function sizeOf(w) { const n = num(w); if (n === null) return ''; return n < 4 ? '迷你型犬' : n <= 10 ? '小型犬' : n <= 25 ? '中型犬' : n <= 45 ? '大型犬' : '巨型犬'; }
  function dogs() { return S.data ? S.data.dogs : []; }
  function dogById(id) { return dogs().find(d => d.id === id); }
  function photoIds(d) { return String(d.photos || '').split(',').filter(Boolean); }
  function photoUrl(id) { return (S.data.demoPhotos && S.data.demoPhotos[id]) || ('https://drive.google.com/thumbnail?id=' + encodeURIComponent(id) + '&sz=w1000'); }
  function tint(id) { return TINTS[(parseInt(String(id).replace(/\D/g, ''), 10) || 0) % 5]; }
  function canEdit() { return S.data && S.data.me.role !== 'viewer' && !S.offline; }
  function fmtDate(s) { return String(s || '').replace(/-/g, '/'); }
  function careOf(id) { return S.data.care.filter(c => c.dogId === id).sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id)); }
  function cmpCage(a, b) {
    const ia = ALL_CAGES.indexOf(a.cage), ib = ALL_CAGES.indexOf(b.cage);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib) || a.name.localeCompare(b.name, 'zh-Hant');
  }
  // 一錠除（口服蚤劑）：依「服用月份」判斷本月是否要吃
  function oralInfo(d) {
    if (d.fleaType !== '口服') return null;
    const ms = String(d.fleaMonths || '').split(/[、,，\s]+/).map(Number).filter(n => n >= 1 && n <= 12).sort((x, y) => x - y);
    if (!ms.length) return { state: 'none', text: '口服' };
    const cur = new Date().getMonth() + 1;
    if (ms.indexOf(cur) >= 0) return { state: 'due', text: '一錠除 ✓' };
    return { state: 'wait', text: '下次 ' + (ms.find(m => m > cur) || ms[0]) + '月' };
  }
  function usage(d) {
    const u = usageBase(d); const o = oralInfo(d);
    if (o) { u.flea = o.text; u.fleaState = o.state; }
    return u;
  }
  function usageBase(d) {
    if (d.abx && isPig(d)) return { flea: '—', heart: '—', worm: null, abx: d.abx, kbt: '—' };
    const w = num(d.weight);
    if (w === null) return { flea: '—', heart: '—', worm: null, abx: d.abx || '—', kbt: '—' };
    return {
      flea: w <= 10 ? '小' : w < 20 ? '中' : '大',
      heart: w < 9 ? '4' : w < 19 ? '2' : w < 29 ? '0' : w < 39 ? '0+4' : '0+2',
      worm: w < 5 ? 0.5 : w < 10 ? 1 : w < 15 ? 1.5 : w < 20 ? 2 : w < 25 ? 2.5 : w < 30 ? 3 : w < 35 ? 3.5 : 4,
      abx: d.abx || (w < 10 ? '1小' : w < 20 ? '1大' : w < 30 ? '1大1小' : '2大'),
      kbt: w < 10 ? '0.5' : w < 20 ? '1' : w < 30 ? '1.5' : w < 40 ? '2' : '—',
    };
  }
  function thumbHtml(d, size) {
    const ids = photoIds(d); const t = tint(d.id);
    if (ids.length) return `<div class="thumb" style="width:${size}px;height:${size}px"><img src="${esc(photoUrl(ids[0]))}" alt="" loading="lazy"></div>`;
    return `<div class="thumb" style="width:${size}px;height:${size}px;background:${t[0]};color:${t[1]}">${I.dog(Math.round(size * 0.55))}</div>`;
  }

  // ---------- 訊息 ----------
  let toastTimer;
  function toast(msg, isErr) {
    const old = document.querySelector('.toast'); if (old) old.remove();
    const el = document.createElement('div'); el.className = 'toast' + (isErr ? ' err' : ''); el.setAttribute('role', 'status'); el.textContent = msg;
    document.body.appendChild(el); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), isErr ? 4500 : 2200);
  }
  function loading(on) {
    let el = document.querySelector('.loading');
    if (on && !el) { el = document.createElement('div'); el.className = 'loading'; el.innerHTML = '<div class="spinner" role="progressbar" aria-label="處理中"></div>'; $app.appendChild(el); }
    if (!on && el) el.remove();
  }

  async function act(action, payload, okMsg) {
    loading(true);
    try {
      const data = await A.call(action, payload);
      S.data = data; S.offline = false;
      if (okMsg) toast(okMsg);
      return data;
    } catch (e) {
      if (e.code === 'AUTH') { S.phase = 'login'; S.loginMsg = e.message; render(); }
      throw e;
    } finally { loading(false); }
  }

  // ---------- 路由 ----------
  function route() {
    const p = (location.hash || '#/cages').slice(2).split('/');
    return { tab: p[0] || 'cages', id: p[1], sub: p[2] };
  }
  function go(h) { if (location.hash === h) render(); else location.hash = h; }

  // ---------- 畫面：共用 ----------
  function tabbar(active) {
    const tabs = [['cages', '籠位'], ['dogs', '個資'], ['overview', '總攬'], ['care', '照護'], ['usage', '用量']];
    return `<nav class="tabbar" aria-label="主選單">${tabs.map(([k, l]) => `<a href="#/${k}" class="${k === active ? 'on' : ''}" ${k === active ? 'aria-current="page"' : ''}><span>${I.tabs[k]}</span>${l}</a>`).join('')}</nav>`;
  }
  function offlineBar() { return S.offline ? '<div class="offline">目前離線，顯示上次同步的資料（無法修改）</div>' : ''; }
  function chip(label, on, act, extra) { return `<button class="chip${on ? ' on' : ''}" data-act="${act}" data-val="${esc(label)}">${esc(label)}${extra || ''}</button>`; }

  // ---------- 開場與登入 ----------
  function splashView() {
    return `<div class="screen"><div class="splash">
      <div class="moon-wrap"><div class="moon"><div class="shade"></div></div><img class="moon-logo" src="${LOGO}" alt="月園流浪動物照護協會"></div>
      <div class="org"><b>月園流浪動物照護協會</b><span class="sub">犬隻照護紀錄</span></div>
    </div></div>`;
  }
  function loginView() {
    return `<div class="screen"><div class="login"><div class="deco" aria-hidden="true"></div>
      <div class="mid"><img src="${LOGO}" alt="月園流浪動物照護協會 LOGO">
        <div class="stack" style="align-items:center;gap:8px"><h1 style="font-size:24px;letter-spacing:.06em">月園流浪動物照護協會</h1><span class="sub" style="font-size:15px">犬隻照護紀錄・夥伴專用</span></div>
      </div>
      ${S.loginMsg ? `<div class="alert" style="margin:0 0 14px;align-self:stretch" role="alert">${I.alert}<span>${esc(S.loginMsg)}</span></div>` : ''}
      ${A.DEMO
        ? `<button class="btn dark block" data-act="demoLogin">進入示範模式</button><p class="sub" style="text-align:center;margin:14px 0 0">尚未設定 Google 登入，目前使用示範資料，修改不會被儲存</p>`
        : `<div class="gbtn" id="gbtn"></div><p class="sub" style="text-align:center;margin:14px 0 0">僅限受邀成員使用・權限由管理員設定</p>`}
    </div></div>`;
  }
  let gisLoaded = false;
  function mountGoogle() {
    const el = document.getElementById('gbtn'); if (!el) return;
    const init = () => {
      google.accounts.id.initialize({ client_id: A.clientId, auto_select: true, cancel_on_tap_outside: false, callback: async r => { loading(true); try { await A.loginWithGoogle(r.credential); S.loginMsg = ''; boot(); } catch (e) { S.loginMsg = e.message; render(); } finally { loading(false); } } });
      google.accounts.id.renderButton(el, { theme: 'filled_black', size: 'large', shape: 'rectangular', text: 'signin_with', locale: 'zh-TW', width: Math.min(el.clientWidth || 320, 400) });
      google.accounts.id.prompt();
    };
    if (window.google && google.accounts) return init();
    if (gisLoaded) return;
    gisLoaded = true;
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.onload = init;
    s.onerror = () => { S.loginMsg = '無法載入 Google 登入，請檢查網路'; gisLoaded = false; render(); };
    document.head.appendChild(s);
  }

  // ---------- 籠位 ----------
  function cagesView() {
    const live = dogs().filter(inCare);
    const total = live.length;
    const areas = AREAS.slice(); if (live.some(d => areaOf(d.cage) === '未分配')) areas.push('未分配');
    const cageList = (ui.area === '未分配' ? [''] : CAGES[ui.area] || []).slice();
    live.forEach(d => { if (areaOf(d.cage) === ui.area && d.cage && cageList.indexOf(d.cage) < 0) cageList.push(d.cage); });
    const edit = canEdit();
    const cards = cageList.map(c => {
      const ds = live.filter(d => (d.cage || '') === c).sort((a, b) => a.name.localeCompare(b.name, 'zh-Hant'));
      return `<div class="cage-card"><div class="title-row"><b style="font-size:16px">${esc(c || '未分配')}</b><span class="sub">${ds.length ? ds.length + ' 隻' : '空籠'}</span></div>
        ${ds.length ? `<div class="row wrap" style="gap:6px">${ds.map(d => `<button class="name-btn ${d.sex === '公' ? 'm' : 'f'}" data-act="cageDog" data-id="${d.id}">${esc(d.name)}<small>${esc(isPig(d) ? '豬' : d.sex)}</small></button>`).join('')}</div>` : ''}
      </div>`;
    }).join('');
    return `<div class="screen">${offlineBar()}
      <div class="top">
        <div class="title-row"><div class="stack" style="gap:2px"><span class="sub">全區犬隻</span><div class="row" style="align-items:baseline;gap:6px"><span class="big-num">${total}</span><span class="sub" style="font-size:15px">隻</span></div></div>
          <img src="${LOGO}" alt="月園" style="width:52px;height:52px"></div>
        <div class="chips">${areas.map(a => chip(a, a === ui.area, 'area', `<span class="count">${live.filter(d => areaOf(d.cage) === a).length}</span>`)).join('')}</div>
      </div>
      <div class="scroll" data-keep="cages"><div class="pad stack" style="padding-bottom:20px">
        <span class="sub" style="font-size:12px">${edit ? '點犬隻名字即可更換籠位' : '點犬隻名字查看資料'}</span>${cards}
      </div></div>
      ${tabbar('cages')}${ui.sheet ? cageSheet() : ''}</div>`;
  }
  function cageSheet() {
    const d = dogById(ui.sheet); if (!d) return '';
    const list = CAGES[ui.sheetArea] || [];
    return `<div class="overlay" data-act="closeSheet"><div class="sheet" data-stop role="dialog" aria-modal="true" aria-label="更換籠位">
      <span class="grab" aria-hidden="true"></span>
      <div class="title-row"><div class="stack" style="gap:2px"><b style="font-size:20px">更換籠位・${esc(d.name)}</b><span class="sub">目前在 ${esc(d.cage || '未分配')}，選擇新的籠位</span></div>
        <a class="sub" href="#/dogs/${d.id}" data-act="closeSheetLink">查看資料</a></div>
      <div class="chips">${AREAS.map(a => `<button class="chip sm${a === ui.sheetArea ? ' on' : ''}" data-act="sheetArea" data-val="${a}">${a}</button>`).join('')}</div>
      <div class="cage-grid">${list.map(c => `<button class="${c === d.cage ? 'cur' : c === ui.pending ? 'sel' : ''}" data-act="pendCage" data-val="${esc(c)}" ${c === d.cage ? 'aria-disabled="true"' : ''}>${esc(c)}</button>`).join('')}</div>
      <div class="row" style="gap:10px"><button class="btn ghost" style="flex:1" data-act="closeSheet">取消</button><button class="btn primary" style="flex:1" data-act="confirmCage" ${ui.pending ? '' : 'disabled'}>確認更換</button></div>
    </div></div>`;
  }

  // ---------- 個資 ----------
  function filteredDogs() {
    const q = ui.dogQuery.trim().toLowerCase();
    return dogs().filter(d => (ui.dogArea === '已離所' ? !inCare(d) : inCare(d) && (ui.dogArea === '全部' || areaOf(d.cage) === ui.dogArea)))
      .filter(d => !q || d.name.toLowerCase().includes(q) || String(d.cage).toLowerCase().includes(q) || (q.length >= 6 && String(d.chip).includes(q)))
      .sort(cmpCage);
  }
  function dogItems() {
    const list = filteredDogs();
    if (!list.length) return '<div class="empty">找不到符合的犬隻</div>';
    return list.map(d => {
      const a = ageOf(d.born); const w = num(d.weight);
      const parts = isPig(d) ? [d.sex, a !== null ? a + ' 歲' : '年齡待補', '麝香豬', w === null ? '體重待估' : w + ' kg'] : [d.sex || '性別待補', a !== null ? a + ' 歲' : '年齡待補', w !== null ? w + ' kg' : '體重待補'];
      const size = isPig(d) ? '<span class="badge pig">豬</span>' : w === null ? '<span class="badge warn">待補</span>' : `<span class="badge">${sizeOf(w).replace('型犬', '型')}</span>`;
      const status = d.leave ? `<span class="badge mute">${esc(d.leave)}</span>` : size;
      return `<a class="dog-row" href="#/dogs/${d.id}" style="text-decoration:none;color:inherit">${thumbHtml(d, 56)}
        <div class="info"><div class="row"><span class="nm">${esc(d.name)}</span><span class="tag-cage">${esc(d.cage || '未分配')}</span></div><span class="sub">${esc(parts.join('・'))}</span></div>${status}</a>`;
    }).join('');
  }
  function dogsView() {
    const total = dogs().filter(inCare).length;
    const chips = ['全部', 'A區', 'B區', 'C區', 'K', '冷氣房', '二倉', 'D區', 'WC', '已離所'];
    return `<div class="screen">${offlineBar()}
      <div class="top">
        <div class="title-row"><div class="stack" style="gap:2px"><h1>個資</h1><span class="sub" id="dogCount">顯示 ${filteredDogs().length} 隻・在園 ${total} 隻</span></div>
          <div class="row" style="gap:8px"><a class="btn outline small" href="#/print" style="text-decoration:none">${I.print}列印</a>${canEdit() ? `<a class="btn primary small" href="#/dogs/new" style="text-decoration:none">${I.plus}新增犬隻</a>` : ''}</div></div>
        <label class="search">${I.search}<span class="sr-only">搜尋犬隻</span><input id="dogSearch" value="${esc(ui.dogQuery)}" placeholder="搜尋姓名、籠位或晶片" autocomplete="off"></label>
        <div class="chips">${chips.map(c => chip(c, c === ui.dogArea, 'dogArea')).join('')}</div>
      </div>
      <div class="scroll" data-keep="dogs"><div class="pad stack" id="dogList" style="gap:8px;padding-bottom:20px">${dogItems()}</div></div>
      ${tabbar('dogs')}</div>`;
  }
  function detailView(id) {
    const d = dogById(id);
    if (!d) return `<div class="screen"><div class="top"><a href="#/dogs" class="icon-btn" aria-label="返回">${I.back}</a></div><div class="empty">找不到這筆資料</div>${tabbar('dogs')}</div>`;
    const ids = photoIds(d); const t = tint(d.id);
    const pi = Math.min(ui.photoIdx, Math.max(0, ids.length - 1));
    const a = ageOf(d.born); const w = num(d.weight);
    const row = (k, v) => `<div class="kv"><span class="k">${k}</span><span class="v${v ? '' : ' miss'}">${v ? esc(v) : '未填寫'}</span></div>`;
    const logs = careOf(d.id); const shown = ui.allLogs ? logs : logs.slice(0, 5);
    return `<div class="screen">${offlineBar()}
      <div class="scroll" data-keep="detail"><div style="padding-bottom:24px">
        <div class="hero" style="background:${t[0]};color:${t[1]}">
          ${ids.length ? `<img class="hero-bg" src="${esc(photoUrl(ids[pi]))}" alt="" aria-hidden="true"><button class="hero-tap" data-act="viewPhoto" aria-label="放大查看照片"><img class="hero-img" src="${esc(photoUrl(ids[pi]))}" alt="${esc(d.name)} 的照片"></button>` : I.dog(110)}
          <a class="icon-btn back" href="#/dogs" aria-label="返回個資列表">${I.back}</a>
          <a class="icon-btn prt" href="#/print/${d.id}" aria-label="列印資料表">${I.print}</a>
          <span class="counter">${ids.length ? (pi + 1) + ' / ' + ids.length : '尚未上傳照片'}</span>
        </div>
        ${ids.length > 1 ? `<div class="thumbs">${ids.map((p, i) => `<button class="${i === pi ? 'on' : ''}" data-act="photo" data-val="${i}" aria-label="查看第 ${i + 1} 張照片"><img src="${esc(photoUrl(p))}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
        <div class="pad stack" style="gap:18px;padding-top:18px">
          <div class="row wrap" style="gap:10px"><h1 style="font-size:28px">${esc(d.name)}</h1><span class="tag-cage" style="font-size:13px;padding:3px 10px">${esc(d.cage || '未分配')}</span>
            ${d.leave ? `<span class="badge mute">${esc(d.leave)}</span>` : '<span class="badge ok">在園</span>'}</div>
          <div class="card" style="padding:4px 16px">
            ${row('籠位', d.cage)}${row('姓名', d.name)}${row('性別', d.sex)}${row('年齡', a !== null ? a + ' 歲' : '')}${row('出生年基準', fmtDate(d.born))}
            ${row('體重', w !== null ? w + ' kg' : isPig(d) ? '待估' : '')}${row('體型', isPig(d) ? '—' : sizeOf(w))}${row('毛色', d.color)}${row('品種', d.breed)}${row('血型', d.blood)}
            ${row('結紮', d.neuter)}${row('入園日期', fmtDate(d.joined))}${row('行為標籤', d.tags)}${row('離所原因', d.leave || '—（在園）')}
            ${row('晶片', d.chip)}${row('拾獲地點', d.found)}${row('飼料杯數', d.cups)}${row('特殊飼料', d.food)}${row('蚤劑方式', d.fleaType === '口服' ? '口服一錠除' + (d.fleaMonths ? '（' + d.fleaMonths + ' 月）' : '') : '滴劑')}
          </div>
          <div class="stack" style="gap:12px">
            <div class="title-row"><h2 style="font-size:17px">照護紀錄</h2><span class="sub">共 ${logs.length} 筆</span></div>
            ${logs.length ? shown.map(l => ui.editCare === l.id
              ? `<div class="timeline-item"><div class="rail"><span class="dot"></span><span class="ln"></span></div><div class="body" style="gap:10px">
                  <input class="input" type="date" id="ecDate" value="${esc(l.date)}" aria-label="日期">
                  <textarea class="textarea" id="ecText" aria-label="照護內容">${esc(l.text)}</textarea>
                  <div class="row" style="gap:8px"><button class="btn ghost" style="height:44px" data-act="cancelEditCare">取消</button><button class="btn ghost" style="height:44px;border-color:var(--warn-line);color:var(--warn)" data-act="delCare" data-id="${l.id}">刪除</button><button class="btn primary" style="height:44px;flex:1" data-act="saveCare" data-id="${l.id}">儲存</button></div></div></div>`
              : `<div class="timeline-item"><div class="rail"><span class="dot"></span><span class="ln"></span></div><div class="body"><span class="when row" style="justify-content:space-between"><span>${esc(fmtDate(l.date))}${l.by && l.by !== '匯入' ? '・' + esc(l.by) : ''}</span>${canEdit() ? `<button class="btn ghost" style="height:30px;padding:0 12px;font-size:12px;border-radius:15px" data-act="editCare" data-id="${l.id}">編輯</button>` : ''}</span><span class="txt">${esc(l.text)}</span></div></div>`).join('')
              : '<div class="empty" style="border:1px dashed var(--line-2);border-radius:14px;padding:20px">尚無照護紀錄</div>'}
            ${logs.length > 5 ? `<button class="btn ghost" data-act="toggleLogs">${ui.allLogs ? '收合' : '顯示全部 ' + logs.length + ' 筆'}</button>` : ''}
          </div>
          <span class="sub" style="font-size:12px">最後更新：${esc(d.updatedAt || '—')}${d.updatedBy ? '・' + esc(d.updatedBy) : ''}</span>
        </div>
      </div></div>
      ${canEdit() ? `<div class="bottom-bar"><button class="btn outline" data-act="careFor" data-id="${d.id}">新增紀錄</button><a class="btn primary" href="#/dogs/${d.id}/edit" style="text-decoration:none">編輯資料</a></div>` : tabbar('dogs')}
      ${ui.viewer && ids.length ? `<div class="viewer" role="dialog" aria-modal="true" aria-label="照片">
        <img src="${esc(photoUrl(ids[pi]))}" alt="${esc(d.name)} 的照片">
        <button class="icon-btn v-close" data-act="closeViewer" aria-label="關閉">${I.x}</button>
        ${ids.length > 1 ? `<button class="icon-btn v-prev" data-act="photo" data-val="${(pi + ids.length - 1) % ids.length}" aria-label="上一張">${I.back}</button><button class="icon-btn v-next" data-act="photo" data-val="${(pi + 1) % ids.length}" aria-label="下一張">${I.back}</button>` : ''}
        <span class="v-count">${pi + 1} / ${ids.length}</span>
      </div>` : ''}
    </div>`;
  }
  function formView(id) {
    const isNew = !id; const d = isNew ? { neuter: '已結紮' } : dogById(id);
    if (!d) return detailView(id);
    if (!canEdit()) return detailView(id);
    const tags = String(d.tags || '').split('、').filter(Boolean);
    const ids = isNew ? [] : photoIds(d);
    const pills = (group, list, cur, multi, warn) => list.map(v => `<button type="button" class="pill${warn ? ' warn' : ''}${(multi ? cur.indexOf(v) >= 0 : cur === v) ? ' on' : ''}" data-act="pick" data-group="${group}" data-multi="${multi ? 1 : ''}" data-val="${esc(v)}">${esc(v)}</button>`).join('');
    const seg = (group, list, cur) => `<div class="seg">${list.map(v => `<button type="button" class="${cur === v ? 'on' : ''}" data-act="pick" data-group="${group}" data-val="${esc(v)}">${esc(v)}</button>`).join('')}</div>`;
    const inp = (name, label, val, attrs) => `<label class="field">${label}<input class="input" name="${name}" value="${esc(val || '')}" ${attrs || ''}></label>`;
    const a = ageOf(d.born);
    return `<div class="screen">
      <div class="form-head"><button class="text-btn" data-act="cancelForm" data-id="${id || ''}">取消</button><span class="ttl">${isNew ? '新增犬隻' : '編輯・' + esc(d.name)}</span><button class="text-btn strong" data-act="saveForm" data-id="${id || ''}">儲存</button></div>
      <div id="formErr">${ui.formErr ? `<div class="alert" role="alert">${I.alert}<span>${esc(ui.formErr)}</span></div>` : ''}</div>
      <form class="scroll" id="dogForm" onsubmit="return false"><div class="pad stack" style="gap:20px;padding-top:18px;padding-bottom:40px">
        <div class="stack"><span class="sub">照片</span>
          ${isNew ? '<span class="sub" style="font-size:12px">儲存後即可上傳照片</span>' : `<div class="grid4">
            ${ids.map((p, i) => `<div class="photo-tile"><img src="${esc(photoUrl(p))}" alt="第 ${i + 1} 張照片"><button type="button" class="x" data-act="delPhoto" data-id="${d.id}" data-val="${esc(p)}" aria-label="刪除照片">${I.x}</button>${i === 0 ? '<span class="cover">封面</span>' : `<button type="button" class="cover" data-act="coverPhoto" data-id="${d.id}" data-val="${esc(p)}">設為封面</button>`}</div>`).join('')}
            <button type="button" class="add-tile" data-act="addPhoto" data-id="${d.id}">${I.cam}新增</button></div>
            <span class="sub" style="font-size:12px">可從相簿選擇或直接拍照，上傳前會自動壓縮</span>`}
        </div>
        <div class="grid2">
          <label class="field">籠位<select class="select" name="cage"><option value="">未分配</option>${ALL_CAGES.map(c => `<option ${c === d.cage ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
          ${inp('name', '姓名', d.name, 'placeholder="犬隻姓名" required autocomplete="off"')}
        </div>
        <div class="stack" style="gap:6px"><span class="sub">性別</span>${seg('sex', ['公', '母'], d.sex)}</div>
        <div class="grid2">
          <div class="field">年齡（自動計算）<div class="readout" id="ageOut">${a !== null ? a + ' 歲' : '—'}</div></div>
          ${inp('born', '出生年基準', d.born, 'type="date" data-live="age"')}
          ${inp('weight', '體重 (kg)', d.weight, 'inputmode="decimal" placeholder="例如：18" data-live="size"')}
          <div class="field">體型（依體重）<div class="readout teal" id="sizeOut">${isPig(d) ? '—（豬）' : sizeOf(d.weight) || '—'}</div></div>
        </div>
        ${inp('color', '毛色', d.color, 'placeholder="例如：黃白、黑、虎斑"')}
        <div class="stack" style="gap:8px"><span class="sub">品種</span><div class="row wrap">${pills('breed', BREEDS, d.breed || '', false)}</div></div>
        ${inp('blood', '血型', d.blood, 'placeholder="例如：DEA 1.1 陽性"')}
        <div class="grid2">
          <div class="stack" style="gap:6px"><span class="sub">結紮</span>${seg('neuter', ['已結紮', '未結紮'], d.neuter)}</div>
          ${inp('joined', '入園日期', d.joined, 'type="date"')}
        </div>
        <div class="stack" style="gap:8px"><span class="sub">行為標籤（可多選）</span><div class="row wrap">${pills('tags', GOOD_TAGS, tags, true)}</div><div class="row wrap">${pills('tags', WARN_TAGS, tags, true, true)}</div></div>
        <div class="stack" style="gap:8px"><span class="sub">離所原因</span><div class="row wrap">${pills('leave', ['無（在園）'].concat(LEAVES), d.leave || '無（在園）', false)}</div></div>
        ${inp('chip', '晶片', d.chip, 'inputmode="numeric" placeholder="15 碼晶片號碼" autocomplete="off"')}
        ${inp('found', '拾獲地點', d.found, 'placeholder="例如：大里區工業路附近"')}
        <div class="stack" style="gap:8px"><span class="sub">蚤劑方式</span>${seg('fleaType', ['滴劑', '口服'], d.fleaType === '口服' ? '口服' : '滴劑')}<span class="sub" style="font-size:12px">口服 = 一錠除，依服用月份提醒</span></div>
        <div class="stack" id="monthsBox" style="gap:8px;display:${d.fleaType === '口服' ? 'flex' : 'none'}"><span class="sub">服用月份（可多選）</span><div class="row wrap">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(m => `<button type="button" class="pill${String(d.fleaMonths || '').split(/[、,，\s]+/).indexOf(String(m)) >= 0 ? ' on' : ''}" data-act="pick" data-group="fleaMonths" data-multi="1" data-val="${m}">${m}月</button>`).join('')}</div></div>
        <div class="grid2">${inp('cups', '飼料杯數', d.cups, 'inputmode="text" autocomplete="off" placeholder="例如：1/2、1+1/2"')}${inp('food', '特殊飼料', d.food, 'placeholder="例如：低脂腸胃"')}</div>
        ${inp('abx', '抗生素（手動指定，可留空自動計算）', d.abx, 'placeholder="例如：8大"')}
        <label class="field">新增照護紀錄（可留空）<textarea class="textarea" name="note" placeholder="例如：十合一、狂犬。"></textarea></label>
      </div></form>
    </div>`;
  }
  function readForm() {
    const f = document.getElementById('dogForm'); const v = n => (f.elements[n] ? f.elements[n].value.trim() : '');
    const pick = g => Array.from(f.querySelectorAll(`[data-group="${g}"].on`)).map(b => b.dataset.val);
    const leave = pick('leave')[0] || '';
    return {
      cage: v('cage'), name: v('name'), sex: pick('sex')[0] || '', born: v('born'), weight: v('weight'), color: v('color'), blood: v('blood'),
      breed: pick('breed')[0] || '', neuter: pick('neuter')[0] || '', joined: v('joined'), tags: pick('tags').join('、'),
      leave: leave.indexOf('無') === 0 ? '' : leave, chip: v('chip').replace(/\s/g, ''), found: v('found'), cups: v('cups'), food: v('food'), abx: v('abx'), note: v('note'),
      fleaType: pick('fleaType')[0] === '口服' ? '口服' : '', fleaMonths: pick('fleaType')[0] === '口服' ? pick('fleaMonths').map(Number).sort((x, y) => x - y).join('、') : '',
    };
  }
  function localDupCheck(rec, id) {
    const others = dogs().filter(d => d.id !== id); const errs = [];
    if (!rec.name) errs.push('請填寫姓名');
    const dn = rec.name && others.find(d => d.name.trim().toLowerCase() === rec.name.toLowerCase());
    if (dn) errs.push('資料重複：姓名「' + rec.name + '」已存在（' + (dn.cage || '未分配') + '）');
    const dc = rec.chip && others.find(d => String(d.chip).trim() === rec.chip);
    if (dc) errs.push('資料重複：晶片號碼已登記給「' + dc.name + '」（' + (dc.cage || '未分配') + '）');
    if (rec.weight && num(rec.weight) === null) errs.push('體重請輸入數字');
    if (rec.fleaType === '口服' && !rec.fleaMonths) errs.push('請選擇一錠除的服用月份');
    return errs.join('\n');
  }
  function showFormErr(msg) {
    ui.formErr = msg;
    const el = document.getElementById('formErr'); if (el) el.innerHTML = msg ? `<div class="alert" role="alert">${I.alert}<span>${esc(msg)}</span></div>` : '';
  }

  // ---------- 總攬 ----------
  function overviewView() {
    const all = dogs(); const live = all.filter(inCare);
    const cnt = r => all.filter(d => d.leave === r).length;
    const stats = [['寄養', cnt('寄養')], ['豬隻', live.filter(isPig).length], ['已送養', cnt('送養')], ['離所', all.filter(d => d.leave).length]];
    let old = 0, adult = 0, pup = 0, unk = 0;
    live.forEach(d => { const a = ageOf(d.born); if (a === null) unk++; else if (a >= 10) old++; else if (a >= 1) adult++; else pup++; });
    const byDog = {};
    S.data.weights.forEach(w => { (byDog[w.dogId] = byDog[w.dogId] || []).push(w); });
    const abn = [];
    live.forEach(d => {
      const ws = (byDog[d.id] || []).filter(w => num(w.weight) !== null).sort((a, b) => (a.date + a.id).localeCompare(b.date + b.id));
      if (ws.length < 2) return;
      const last = num(ws[ws.length - 2].weight), now = num(ws[ws.length - 1].weight); const diff = Math.round((now - last) * 10) / 10;
      if (Math.abs(diff) >= 3) abn.push({ d, last, now, diff });
    });
    abn.sort(cmpCage.bind(null) && ((a, b) => cmpCage(a.d, b.d)));
    const seg = (n, c) => n ? `<div style="flex:${n};background:${c};min-width:6px"></div>` : '';
    return `<div class="screen">${offlineBar()}
      <div class="scroll"><div class="pad stack" style="gap:14px;padding-top:calc(var(--safe-t) + 20px);padding-bottom:24px">
        <div class="title-row"><h1>總攬</h1><span class="sub">同步於 ${esc(S.data.serverTime || '')}</span></div>
        <div class="hero-stat"><div class="stack" style="gap:2px"><span style="font-size:13px;opacity:.85">總隻數（在園）</span><div class="row" style="align-items:baseline;gap:6px"><b style="font-size:44px;line-height:1.1">${live.length}</b><span>隻</span></div></div><div style="width:64px;height:64px;border-radius:50%;background:var(--moon)"></div></div>
        <div class="grid4">${stats.map(([k, n]) => `<div class="mini-stat"><b>${n}</b><span>${k}</span></div>`).join('')}</div>
        <div class="card p stack" style="gap:14px"><h2>年齡分布</h2>
          <div class="bar" role="img" aria-label="老犬 ${old} 隻、成犬 ${adult} 隻、幼犬 ${pup} 隻">${seg(old, '#D9824A')}${seg(adult, '#1F6F66')}${seg(pup, '#E8C25C')}</div>
          <div class="grid3">${[['老犬 ≥10歲', old, '#D9824A'], ['成犬 1–9歲', adult, '#1F6F66'], ['幼犬 <1歲', pup, '#E8C25C']].map(([k, n, c]) => `<div class="stack" style="gap:2px"><span class="sub" style="font-size:12px"><span class="legend-dot" style="background:${c}"></span> ${k}</span><b style="font-size:20px">${n}</b></div>`).join('')}</div>
          ${unk ? `<span class="sub" style="font-size:12px;color:var(--warn)">另有 ${unk} 隻缺少出生年基準</span>` : ''}
        </div>
        <div class="card p stack" style="gap:12px"><h2>異常體重</h2><span class="sub" style="font-size:12px">與上次紀錄相比增減 3 公斤（含）以上</span>
          ${abn.length ? `<div class="wtable head"><span>籠位</span><span>姓名</span><span class="r">上次</span><span class="r">本次</span><span class="r">差異</span></div>
            ${abn.map(x => `<a class="wtable" href="#/dogs/${x.d.id}" style="text-decoration:none;color:inherit"><b>${esc(x.d.cage)}</b><span>${esc(x.d.name)}</span><span class="r dim">${x.last}</span><span class="r">${x.now}</span><b class="r" style="color:${x.diff > 0 ? 'var(--warn)' : 'var(--male)'}">${x.diff > 0 ? '+' : '−'}${Math.abs(x.diff)}</b></a>`).join('')}`
            : '<div class="empty" style="padding:16px 0">目前沒有體重異常的犬隻</div>'}
        </div>
      </div></div>${tabbar('overview')}</div>`;
  }

  // ---------- 照護 ----------
  function careView() {
    const live = dogs().filter(inCare); const edit = canEdit(); const batch = ui.careMode === 'batch';
    const picked = ui.carePick ? dogById(ui.carePick) : null;
    const batches = S.data.batches || [];
    return `<div class="screen">${offlineBar()}
      <div class="scroll"><div class="pad stack" style="gap:16px;padding-top:calc(var(--safe-t) + 20px);padding-bottom:24px">
        <h1>照護</h1>
        <div class="seg"><button class="${batch ? 'on' : ''}" data-act="careMode" data-val="batch">全部犬隻</button><button class="${batch ? '' : 'on'}" data-act="careMode" data-val="single">單一犬隻</button></div>
        ${!edit ? `<div class="alert" style="margin:0">${I.alert}<span>${S.offline ? '離線中無法新增紀錄' : '你的權限為「檢視」，無法新增紀錄'}</span></div>` : ''}
        <div class="card p stack" style="gap:14px">
          ${batch ? `<div class="row" style="padding:10px 12px;border-radius:12px;background:var(--teal-tint);color:var(--teal-dark);font-size:14px;font-weight:500">${I.alert}<span>將同時新增到全部 ${live.length} 隻在園犬隻</span></div>`
            : picked ? `<div class="stack" style="gap:8px"><span class="sub">犬隻</span><div class="row" style="height:48px;border-radius:12px;background:var(--ink);color:#fff;justify-content:space-between;padding:0 6px 0 14px"><b style="font-weight:500">${esc(picked.name)}・${esc(picked.cage)}</b><button class="icon-btn" style="width:36px;height:36px;background:rgba(255,255,255,.15);color:#fff;box-shadow:none" data-act="clearPick" aria-label="重新選擇犬隻">${I.x}</button></div></div>`
            : `<div class="stack" style="gap:8px"><span class="sub">犬隻</span><label class="search">${I.search}<span class="sr-only">搜尋姓名</span><input id="careSearch" value="${esc(ui.careQuery)}" placeholder="搜尋姓名，例如：阿傑" autocomplete="off"></label><div class="row wrap" id="careMatches" style="gap:6px">${careMatches()}</div></div>`}
          <label class="field">日期<input class="input" type="date" id="careDate" value="${esc(ui.careDate)}"></label>
          <div class="stack" style="gap:8px"><span class="sub">內容</span>
            <div class="row wrap" style="gap:6px">${QUICK.map(q => `<button class="chip sm" style="border-style:dashed" data-act="quick" data-val="${esc(q)}">＋ ${esc(q)}</button>`).join('')}</div>
            <textarea class="textarea" id="careText" placeholder="輸入照護內容">${esc(ui.careText)}</textarea></div>
          <button class="btn primary block" data-act="submitCare" ${edit ? '' : 'disabled'}>${batch ? '一鍵新增至 ' + live.length + ' 隻' : '新增紀錄'}</button>
        </div>
        <div class="stack"><h2>最近一鍵新增</h2>
          ${batches.length ? batches.map(b => `<div class="card row" style="padding:12px 14px;gap:12px"><div class="stack" style="flex:1;gap:2px"><span style="font-size:15px;font-weight:500;${b.revoked ? 'color:var(--faint);text-decoration:line-through' : ''}">${esc(b.text)}</span><span class="sub" style="font-size:12px">${esc(fmtDate(b.date))}・${esc(b.count)} 隻・${esc(b.by)}${b.revoked ? '・已撤回' : ''}</span></div>
            ${edit ? `<button class="btn ghost" style="height:36px;padding:0 14px;font-size:13px;${b.revoked ? '' : 'border-color:var(--warn-line);color:var(--warn)'}" data-act="revoke" data-id="${b.id}" data-val="${b.revoked ? '' : '1'}">${b.revoked ? '復原' : '撤回'}</button>` : ''}</div>`).join('')
            : '<div class="empty" style="padding:16px 0">還沒有一鍵新增的紀錄</div>'}
        </div>
      </div></div>${tabbar('care')}</div>`;
  }
  function careMatches() {
    const q = ui.careQuery.trim().toLowerCase(); if (!q) return '<span class="sub" style="font-size:12px">輸入姓名後選擇犬隻</span>';
    const m = dogs().filter(d => d.name.toLowerCase().includes(q)).slice(0, 10);
    return m.length ? m.map(d => `<button class="name-btn" data-act="pickDog" data-id="${d.id}">${esc(d.name)}・${esc(d.cage || '未分配')}</button>`).join('') : '<span class="sub" style="font-size:12px">找不到這個名字</span>';
  }

  // ---------- 用量 ----------
  const COLS = { '籠位': ['cage', 48], '姓名': ['name', 64], '體重': ['weight', 48], '飼料杯數': ['cups', 64], '特殊飼料': ['food', 84], '蚤劑': ['flea', 40], '心絲蟲': ['heart', 52], '抗生素': ['abx', 60], '內蟲逃': ['worm', 52], 'KBT': ['kbt', 40] };
  const SETS = { '全部': Object.keys(COLS), '特殊飼料': ['籠位', '姓名', '飼料杯數', '特殊飼料'], '體重': ['籠位', '姓名', '體重'], '蚤心逃': ['籠位', '姓名', '蚤劑', '心絲蟲', '內蟲逃'], '抗生KBT': ['籠位', '姓名', '抗生素', 'KBT'] };
  function usageDogs() { return dogs().filter(inCare).filter(d => ui.useArea === '全區' || areaOf(d.cage) === ui.useArea).sort(cmpCage); }
  function usageTable() {
    const q = ui.useQuery.trim().toLowerCase();
    const list = usageDogs().filter(d => !q || d.name.toLowerCase().includes(q));
    if (ui.batchW) {
      const tpl = 'grid-template-columns:46px minmax(0,1fr) 46px 76px 50px';
      return `<div class="tbl"><div class="tr th" style="${tpl}"><span>籠位</span><span>姓名</span><span class="r">上次</span><span>本次</span><span class="r">差異</span></div>
        ${list.map(d => { const v = ui.wEdits[d.id] || ''; const df = wDiff(d, v); return `<div class="tr${df.big ? ' big' : ''}" style="${tpl}" data-row="${d.id}"><b>${esc(d.cage)}</b><span>${esc(d.name)}</span><span class="r dim">${num(d.weight) === null ? (isPig(d) ? '待估' : '—') : num(d.weight)}</span><input data-w="${d.id}" value="${esc(v)}" inputmode="decimal" enterkeyhint="next" placeholder="kg" aria-label="${esc(d.name)} 本次體重"><b class="r" data-diff="${d.id}" style="font-size:13px;color:${df.big ? 'var(--warn)' : 'var(--muted)'}">${df.text}</b></div>`; }).join('')}</div>`;
    }
    const cols = SETS[ui.useFilter];
    const rows = ui.useFilter === '特殊飼料' ? list.filter(d => String(d.food || '').trim()) : list;
    const showDot = cols.indexOf('蚤劑') < 0;
    const rest = cols.slice(2);
    const innerW = rest.reduce((n, c) => n + COLS[c][1], 0) + rest.length * 8 + 14;
    const rcell = (d, u, c) => {
      const k = COLS[c][0]; let t = k in u ? u[k] : d[k];
      if (k === 'weight' && num(d.weight) === null) t = isPig(d) ? '待估' : '';
      if (t === null || t === undefined || t === '') t = '—';
      const cls = k === 'flea' && u.fleaState === 'due' ? 'oral-due' : (t === '—' || t === '待估' || (k === 'flea' && u.fleaState === 'wait')) ? 'dim' : '';
      return `<span class="${cls}" style="width:${COLS[c][1]}px">${esc(t)}</span>`;
    };
    const left = d => { const o = showDot ? oralInfo(d) : null; return `<a class="rw" href="#/dogs/${d.id}"><span class="c1">${esc(d.cage)}</span><span class="c2">${esc(d.name)}${o ? `<i class="od ${o.state === 'due' ? 'due' : 'wait'}"></i>` : ''}</span></a>`; };
    // 左側欄寬依全部犬隻名字、籠位實際長度計算，剛好放得下不遮字
    const tw = (t, extra) => Math.ceil(Array.from(String(t || '')).reduce((n, ch) => n + (ch.charCodeAt(0) > 255 ? 14.5 : 8.6), 0)) + (extra || 0);
    const w1 = Math.max(tw('籠位'), ...dogs().filter(inCare).map(d => tw(d.cage) + 2)) + 2;
    const w2 = Math.max(tw('姓名'), ...dogs().filter(inCare).map(d => tw(d.name) + (d.fleaType === '口服' ? 12 : 0))) + 4;
    return `<div class="ptbl" style="--c1:${w1}px;--c2:${w2}px"><div class="ph">
        <div class="pl"><span class="c1">籠位</span><span class="c2">姓名</span></div>
        <div class="pr" id="phR"><div class="pin" style="width:${innerW}px">${rest.map(c => `<span style="width:${COLS[c][1]}px">${c}</span>`).join('')}</div></div>
      </div>
      <div class="pb">
        <div class="pl">${rows.map(left).join('')}</div>
        <div class="pr sx" id="pbR"><div class="pin" style="width:${innerW}px">${rows.map(d => { const u = usage(d); return `<a class="rw" href="#/dogs/${d.id}">${rest.map(c => rcell(d, u, c)).join('')}</a>`; }).join('')}</div></div>
      </div>
      ${rows.length ? '' : `<div class="empty">${ui.useFilter === '特殊飼料' && !q ? '目前沒有犬隻使用特殊飼料' : '找不到符合的犬隻'}</div>`}</div>`;
  }
  function wDiff(d, v) {
    const n = num(v), o = num(d.weight);
    if (v === '' || n === null || o === null) return { text: '', big: false };
    const df = Math.round((n - o) * 10) / 10;
    return { text: (df > 0 ? '+' : df < 0 ? '−' : '') + Math.abs(df), big: Math.abs(df) >= 3 };
  }
  function filledCount() { return Object.keys(ui.wEdits).filter(k => ui.wEdits[k] !== '' && num(ui.wEdits[k]) !== null).length; }
  function usageView() {
    const list = usageDogs(); const fc = { 小: 0, 中: 0, 大: 0 }, hc = { 0: 0, 2: 0, 4: 0 }; let whole = 0, half = 0;
    list.forEach(d => { const u = usage(d); if (u.flea in fc) fc[u.flea]++; if (u.heart !== '—') u.heart.split('+').forEach(k => hc[k]++); if (u.worm) { whole += Math.floor(u.worm); if (u.worm % 1) half++; } });
    const oralDue = list.filter(d => (oralInfo(d) || {}).state === 'due').length;
    const hasOral = list.some(d => d.fleaType === '口服');
    const legend = hasOral && !ui.batchW && SETS[ui.useFilter].indexOf('蚤劑') < 0 ? '<div class="legend-line"><i class="od due"></i>一錠除・本月服用<i class="od wait" style="margin-left:12px"></i>一錠除・本月不用</div>' : '';
    const areas = ['全區'].concat(AREAS);
    const vals = arr => `<div class="vals">${arr.map(([k, n]) => `<div><b>${n}</b><span>${k}</span></div>`).join('')}</div>`;
    return `<div class="screen">${offlineBar()}
      <div class="top" style="padding-bottom:10px"><div class="title-row"><h1>用量</h1><span class="sub">${esc(ui.useArea)}・${list.length} 隻</span></div>
        <div class="chips">${areas.map(a => `<button class="chip sm${a === ui.useArea ? ' on' : ''}" data-act="useArea" data-val="${a}">${a}</button>`).join('')}</div></div>
      <div class="pad" style="flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;padding-bottom:12px">
        <div class="g4">
          <div class="sum-card"><span class="h">除蚤滴劑</span>${vals([['小', fc.小], ['中', fc.中], ['大', fc.大]])}</div>
          <div class="sum-card"><span class="h">心絲蟲膠囊</span>${vals([['0號', hc[0]], ['2號', hc[2]], ['4號', hc[4]]])}</div>
          <div class="sum-card"><span class="h">內蟲逃</span>${vals([['整顆', whole], ['半顆', half]])}</div>
          <div class="sum-card${oralDue ? ' oral' : ''}"><span class="h">一錠除</span>${vals([[(new Date().getMonth() + 1) + '月服用', oralDue]])}</div>
        </div>
        ${ui.batchW ? `<div class="title-row" style="flex-shrink:0;font-size:13px"><b>批次更新體重・依籠位排序</b><span class="sub">已填 <span id="wFilled">${filledCount()}</span> / ${list.length}</span></div>` : `
        <label class="search" style="height:44px">${I.search}<span class="sr-only">搜尋姓名</span><input id="useSearch" value="${esc(ui.useQuery)}" placeholder="搜尋姓名" autocomplete="off"></label>
        <div class="chips">${Object.keys(SETS).map(f => `<button class="chip sm${f === ui.useFilter ? ' on' : ''}" data-act="useFilter" data-val="${f}">${f}</button>`).join('')}</div>
        ${legend}
        ${ui.useFilter === '體重' && canEdit() ? `<button class="btn soft block" style="flex-shrink:0;height:46px" data-act="startBatchW">${I.pen}批次更新體重（${list.length} 隻）</button>` : ''}`}
        <div class="table-box" id="useTable">${usageTable()}</div>
        ${ui.batchW ? `<div class="row" style="gap:10px;flex-shrink:0"><button class="btn ghost" style="flex:1" data-act="cancelBatchW">取消</button><button class="btn primary" style="flex:1" data-act="saveBatchW" id="wSave" ${filledCount() ? '' : 'disabled'}>儲存 <span id="wSaveN">${filledCount()}</span> 隻</button></div>` : ''}
      </div>${ui.batchW ? '' : tabbar('usage')}</div>`;
  }

  // ---------- 繪製 ----------
  let lastKey = '';

  // ---------- 列印資料表（A4 雙面）----------
  const PS_TAGS = GOOD_TAGS.concat(WARN_TAGS);
  const PS_LEAVES = ['在園'].concat(LEAVES);
  let printToken = 0;
  function printMatches() {
    const q = ui.printQuery.trim().toLowerCase(); if (!q) return [];
    return dogs().filter(d => String(d.name || '').toLowerCase().indexOf(q) >= 0 || String(d.cage || '').toLowerCase() === q || (q.length >= 6 && String(d.chip || '').indexOf(q) >= 0)).sort(cmpCage).slice(0, 12);
  }
  function printMatchesHtml() {
    const m = printMatches();
    if (!ui.printQuery.trim()) return '<span class="sub">輸入姓名、籠位或晶片，帶出該犬隻的資料表。</span>';
    if (!m.length) return '<span class="sub">找不到符合的犬隻</span>';
    return m.map(d => `<button class="name-btn${d.id === ui.printId ? ' on' : ''}" data-act="printPick" data-id="${d.id}">${esc(d.name)}・${esc(d.cage || (d.leave || '未分配'))}</button>`).join('');
  }
  function printView(id) {
    if (id && dogById(id)) { ui.printId = id; ui.printQuery = dogById(id).name; }
    else if (id) ui.printId = null;
    return `<div class="screen pscreen">
      <div class="top no-print">
        <div class="title-row"><div class="row" style="gap:10px"><a class="icon-btn" href="${ui.printId ? '#/dogs/' + ui.printId : '#/dogs'}" aria-label="返回">${I.back}</a><div class="stack" style="gap:0"><h1 style="font-size:22px">列印資料表</h1><span class="sub" id="pvInfo">A4 雙面</span></div></div>
          <button class="btn primary small" id="prBtn" data-act="doPrint" ${ui.printId ? '' : 'disabled'}>${I.print}列印</button></div>
        <label class="search">${I.search}<span class="sr-only">搜尋犬隻</span><input id="printSearch" value="${esc(ui.printQuery)}" placeholder="輸入犬隻姓名" autocomplete="off" enterkeyhint="search"></label>
        <div class="row wrap" id="printMatches" style="gap:6px">${printMatchesHtml()}</div>
      </div>
      <div class="scroll pv-scroll"><div class="pv-stage" id="pvStage"></div></div>
    </div>`;
  }
  function onPrintSearch(v) {
    ui.printQuery = v;
    const m = printMatches();
    const exact = m.filter(d => d.name === v.trim());
    const pick = m.length === 1 ? m[0] : exact.length === 1 ? exact[0] : null;
    if (pick) { selectPrint(pick.id, true); return; }
    if (ui.printId) { ui.printId = null; history.replaceState(null, '', '#/print'); lastKey = '#/print'; buildPrint(); }
    document.getElementById('printMatches').innerHTML = printMatchesHtml();
  }
  function selectPrint(id, silent) {
    ui.printId = id; const d = dogById(id); if (!d) return;
    ui.printQuery = d.name;
    history.replaceState(null, '', '#/print/' + id); lastKey = '#/print/' + id;
    const inp = document.getElementById('printSearch'); if (inp && !silent) inp.value = d.name;
    document.getElementById('printMatches').innerHTML = printMatchesHtml();
    buildPrint();
  }
  function psField(label, val, extra) {
    const has = String(val || '').trim() !== '';
    return `<div class="ps-f ${has ? 'on' : 'off'}"${extra || ''}><span class="k">${label}</span><span class="v">${has ? esc(val) : ''}</span></div>`;
  }
  function psChecks(list, onFn, extras) {
    return list.concat(extras).map(t => `<span class="ps-ck">${onFn(t) ? '☑' : '☐'} ${esc(t)}</span>`).join('');
  }
  function psLogoHead(title, name) {
    return title
      ? `<div class="ps-head"><img src="${LOGO}" alt=""><span class="ps-title">${esc(title)}</span><span class="ps-nm">${esc(name)}</span></div>`
      : `<div class="ps-head"><img src="${LOGO}" alt=""><div class="ps-org"><b>社團法人臺中市月園流浪動物照護協會</b><span>犬隻檔案</span></div></div>`;
  }
  function psFront(d) {
    const ids = photoIds(d); const w = num(d.weight);
    const tags = String(d.tags || '').split(/[、,，\s]+/).filter(Boolean);
    const extraTags = tags.filter(t => PS_TAGS.indexOf(t) < 0);
    const leave = d.leave || '';
    const extraLeave = leave && PS_LEAVES.indexOf(leave) < 0 ? [leave] : [];
    const photo = ids.length ? `<img src="${esc(photoUrl(ids[0]))}" alt="">` : `<div class="ph">${I.dog(72)}<span>尚無照片</span></div>`;
    return `<section class="sheet front">
      ${psLogoHead('', '')}
      <div class="ps-top">
        <div class="ps-photo">${photo}</div>
        <div class="ps-info">
          <h1>${esc(d.name)}</h1>
          <div class="ps-pills">${d.sex ? `<span>${esc(d.sex)}</span>` : ''}${d.neuter ? `<span>${esc(d.neuter)}</span>` : ''}</div>
          <div class="ps-grid">
            ${psField('出生年基準', d.born ? fmtDate(d.born) : '')}${psField('體型', isPig(d) ? '' : sizeOf(w))}
            ${psField('毛色', d.color)}${psField('品種', d.breed)}
            ${d.joined ? psField('入園日期', fmtDate(d.joined)) : '<div class="ps-f off"><span class="k">入園日期</span><span class="v blank">　　年　　月　　日</span></div>'}${psField('拾獲地點', d.found)}
            ${psField('血型', d.blood)}${psField('晶片', d.chip, ' style="letter-spacing:.02em"')}
          </div>
        </div>
      </div>
      <div class="ps-cards">
        <div class="ps-card" style="flex:1.5"><span class="h">行為標籤</span><div class="ck">${psChecks(PS_TAGS, t => tags.indexOf(t) >= 0, extraTags)}</div></div>
        <div class="ps-card" style="flex:1"><span class="h">離所原因</span><div class="ck">${psChecks(PS_LEAVES, t => t === '在園' ? !leave : t === leave, extraLeave)}</div></div>
      </div>
      <div class="ps-ch"><span>照護紀錄</span></div>
      <div class="ps-rows"></div>
      <div class="ps-foot"><span class="pg"></span></div>
    </section>`;
  }
  function psCont(d) {
    return `<section class="sheet cont">${psLogoHead('照護紀錄（續）', d.name)}<div class="ps-rows"></div><div class="ps-foot"><span class="pg"></span></div></section>`;
  }
  function psRow(l) {
    return `<div class="ps-row"><span class="dt">${l ? esc(fmtDate(l.date)) : ''}</span><span class="tx">${l ? esc(l.text) : ''}</span></div>`;
  }
  function fitPrint() {
    const st = document.getElementById('pvStage'); if (!st) return;
    st.style.setProperty('--k', Math.min(1, Math.max(0.2, (st.clientWidth - 24) / 794)));
  }
  async function buildPrint() {
    const stage = document.getElementById('pvStage'); if (!stage) return;
    const tok = ++printToken;
    const d = ui.printId ? dogById(ui.printId) : null;
    const btn = document.getElementById('prBtn'); if (btn) btn.disabled = !d;
    const info = document.getElementById('pvInfo');
    if (!d) { stage.innerHTML = '<div class="empty" style="padding:40px 20px">請先搜尋並選擇犬隻</div>'; if (info) info.textContent = 'A4 雙面'; return; }
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) { /* ignore */ } }
    if (tok !== printToken) return;
    stage.innerHTML = '';
    fitPrint();
    const pages = [];
    const addPage = (html) => {
      const wrap = document.createElement('div'); wrap.className = 'pv-page';
      wrap.innerHTML = `<div class="pv-scale">${html}</div>`; stage.appendChild(wrap);
      const sheet = wrap.querySelector('.sheet'); pages.push({ sheet, rows: sheet.querySelector('.ps-rows') }); return pages[pages.length - 1];
    };
    const logs = careOf(d.id).slice().reverse();       // 由舊至新
    let cur = addPage(psFront(d));
    const over = (pg) => pg.rows.scrollHeight > pg.rows.clientHeight + 1;
    logs.forEach(l => {
      cur.rows.insertAdjacentHTML('beforeend', psRow(l));
      if (over(cur) && cur.rows.children.length > 1) {
        cur.rows.lastElementChild.remove();
        cur = addPage(psCont(d)); cur.rows.insertAdjacentHTML('beforeend', psRow(l));
      }
    });
    const fillBlank = (pg) => { for (let i = 0; i < 40; i++) { pg.rows.insertAdjacentHTML('beforeend', psRow(null)); if (over(pg)) { pg.rows.lastElementChild.remove(); break; } } };
    fillBlank(cur);
    while (pages.length < 2 || pages.length % 2 === 1) { cur = addPage(psCont(d)); fillBlank(cur); }
    pages.forEach((pg, i) => { pg.sheet.querySelector('.pg').textContent = (i + 1) + ' / ' + pages.length; });
    if (info) info.textContent = `A4 雙面・共 ${pages.length} 頁（${pages.length / 2} 張）・紀錄 ${logs.length} 筆`;
  }
  function printNow() {
    const d = ui.printId ? dogById(ui.printId) : null; if (!d) return;
    const old = document.title; document.title = '犬隻資料表_' + d.name;
    const back = () => { document.title = old; window.removeEventListener('afterprint', back); };
    window.addEventListener('afterprint', back);
    setTimeout(() => { window.print(); setTimeout(back, 1500); }, 50);
  }
  window.addEventListener('resize', fitPrint);

  function render() {
    if (S.phase === 'splash') { $app.innerHTML = splashView(); return; }
    if (S.phase === 'login') { $app.innerHTML = loginView(); if (!A.DEMO) mountGoogle(); return; }
    $app.classList.toggle('wide', (location.hash || '').indexOf('#/print') === 0);
    const r = route(); const key = location.hash;
    const keepEl = $app.querySelector('[data-keep]'); const keep = keepEl && key === lastKey ? keepEl.scrollTop : 0;
    let html;
    if (r.tab === 'dogs' && r.id === 'new') html = formView(null);
    else if (r.tab === 'dogs' && r.id && r.sub === 'edit') html = formView(r.id);
    else if (r.tab === 'dogs' && r.id) html = detailView(r.id);
    else if (r.tab === 'print') html = printView(r.id);
    else html = ({ cages: cagesView, dogs: dogsView, overview: overviewView, care: careView, usage: usageView }[r.tab] || cagesView)();
    $app.innerHTML = html;
    const k2 = $app.querySelector('[data-keep]'); if (k2 && keep) k2.scrollTop = keep;
    lastKey = key;
    if (r.tab === 'print') buildPrint();
  }

  // ---------- 事件 ----------
  $app.addEventListener('click', async (e) => {
    if (e.target.closest('[data-stop]') && !e.target.closest('[data-act]:not(.overlay)')) return;
    const el = e.target.closest('[data-act]'); if (!el) return;
    if (el.classList.contains('overlay') && e.target !== el) return;
    const a = el.dataset.act, v = el.dataset.val, id = el.dataset.id;
    try {
      switch (a) {
        case 'demoLogin': boot(); break;
        case 'area': ui.area = v; render(); break;
        case 'cageDog': {
          if (!canEdit()) { go('#/dogs/' + id); break; }
          const d = dogById(id); ui.sheet = id; ui.sheetArea = AREAS.indexOf(areaOf(d.cage)) >= 0 ? areaOf(d.cage) : 'A區'; ui.pending = null; render(); break;
        }
        case 'closeSheet': ui.sheet = null; render(); break;
        case 'closeSheetLink': ui.sheet = null; break;
        case 'sheetArea': ui.sheetArea = v; render(); break;
        case 'pendCage': { const d = dogById(ui.sheet); if (v !== d.cage) { ui.pending = v; render(); } break; }
        case 'confirmCage': {
          const d = dogById(ui.sheet); const to = ui.pending; ui.sheet = null;
          await act('moveCage', { id: d.id, cage: to }, `${d.name} 已移到 ${to}`); render(); break;
        }
        case 'editCare': ui.editCare = id; render(); break;
        case 'cancelEditCare': ui.editCare = null; render(); break;
        case 'saveCare': {
          const t = document.getElementById('ecText').value.trim(); const dt = document.getElementById('ecDate').value;
          if (!t) { toast('請輸入照護內容', true); break; }
          if (!dt) { toast('請選擇日期', true); break; }
          await act('updateCare', { id, date: dt, text: t }, '已更新'); ui.editCare = null; render(); break;
        }
        case 'delCare':
          if (!confirm('確定要刪除這筆照護紀錄嗎？')) break;
          await act('deleteCare', { id }, '已刪除'); ui.editCare = null; render(); break;
        case 'doPrint': printNow(); break;
        case 'printPick': selectPrint(id, false); break;
        case 'dogArea': ui.dogArea = v; render(); break;
        case 'photo': ui.photoIdx = Number(v); render(); break;
        case 'viewPhoto': ui.viewer = true; render(); break;
        case 'closeViewer': ui.viewer = false; render(); break;
        case 'toggleLogs': ui.allLogs = !ui.allLogs; render(); break;
        case 'careFor': ui.careMode = 'single'; ui.carePick = id; go('#/care'); break;
        case 'pick': {
          const group = el.dataset.group, multi = el.dataset.multi;
          const sibs = el.closest('form').querySelectorAll(`[data-group="${group}"]`);
          if (multi) el.classList.toggle('on');
          else if (el.classList.contains('on') && group === 'breed') el.classList.remove('on');
          else { sibs.forEach(b => b.classList.remove('on')); el.classList.add('on'); }
          if (group === 'fleaType') document.getElementById('monthsBox').style.display = v === '口服' ? 'flex' : 'none';
          if (group === 'breed') document.getElementById('sizeOut').textContent = v === '麝香豬' && el.classList.contains('on') ? '—（豬）' : (sizeOf(document.querySelector('[name=weight]').value) || '—');
          showFormErr(''); break;
        }
        case 'cancelForm': ui.formErr = ''; go(id ? '#/dogs/' + id : '#/dogs'); break;
        case 'saveForm': {
          const rec = readForm(); const err = localDupCheck(rec, id || null);
          if (err) { showFormErr(err); break; }
          if (id) rec.id = id;
          try {
            const data = await act('saveDog', rec, id ? '已儲存' : '已新增 ' + rec.name);
            ui.formErr = ''; ui.photoIdx = 0; go('#/dogs/' + data.savedId);
          } catch (ex) { showFormErr(ex.message); }
          break;
        }
        case 'addPhoto': { const inp = document.getElementById('photoInput'); inp.dataset.dog = id; inp.value = ''; inp.click(); break; }
        case 'delPhoto': if (confirm('確定要刪除這張照片嗎？')) { await act('deletePhoto', { dogId: id, fileId: v }, '已刪除照片'); render(); } break;
        case 'coverPhoto': await act('setCover', { dogId: id, fileId: v }, '已設為封面'); render(); break;
        case 'careMode': saveCareInputs(); ui.careMode = v; render(); break;
        case 'clearPick': saveCareInputs(); ui.carePick = null; render(); break;
        case 'pickDog': saveCareInputs(); ui.carePick = id; ui.careQuery = ''; render(); break;
        case 'quick': { const t = document.getElementById('careText'); t.value = (t.value.trim() ? t.value.trim() + ' ' : '') + v; ui.careText = t.value; break; }
        case 'submitCare': {
          saveCareInputs(); const text = ui.careText.trim();
          if (!text) { toast('請輸入照護內容', true); break; }
          if (!ui.careDate) { toast('請選擇日期', true); break; }
          if (ui.careMode === 'batch') {
            const n = dogs().filter(inCare).length;
            if (!confirm(`確定要新增「${text}」到全部 ${n} 隻犬隻嗎？`)) break;
            await act('addBatchCare', { date: ui.careDate, text }, `已新增到 ${n} 隻犬隻`);
          } else {
            if (!ui.carePick) { toast('請先選擇犬隻', true); break; }
            const d = dogById(ui.carePick);
            await act('addCare', { dogId: ui.carePick, date: ui.careDate, text }, `已新增 ${d.name} 的紀錄`);
          }
          ui.careText = ''; render(); break;
        }
        case 'revoke': {
          if (v && !confirm('撤回後，這次新增到所有犬隻的紀錄都會隱藏，確定嗎？')) break;
          await act('setBatchRevoked', { batchId: id, revoked: !!v }, v ? '已撤回' : '已復原'); render(); break;
        }
        case 'useArea': ui.useArea = v; render(); break;
        case 'useFilter': ui.useFilter = v; render(); break;
        case 'startBatchW': ui.batchW = true; ui.wEdits = {}; render(); break;
        case 'cancelBatchW': if (!filledCount() || confirm('放棄這次輸入的體重？')) { ui.batchW = false; ui.wEdits = {}; render(); } break;
        case 'saveBatchW': {
          const items = Object.keys(ui.wEdits).filter(k => num(ui.wEdits[k]) !== null).map(k => ({ id: k, weight: ui.wEdits[k] }));
          if (!items.length) break;
          await act('batchWeights', { date: today(), items }, `已更新 ${items.length} 隻的體重`);
          ui.batchW = false; ui.wEdits = {}; render(); break;
        }
      }
    } catch (ex) { if (ex.code !== 'AUTH') toast(ex.message || '發生錯誤', true); render(); }
  });

  function saveCareInputs() {
    const t = document.getElementById('careText'); if (t) ui.careText = t.value;
    const d = document.getElementById('careDate'); if (d) ui.careDate = d.value;
  }

  $app.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'printSearch') onPrintSearch(t.value);
    else if (t.id === 'dogSearch') { ui.dogQuery = t.value; document.getElementById('dogList').innerHTML = dogItems(); document.getElementById('dogCount').textContent = `顯示 ${filteredDogs().length} 隻・在園 ${dogs().filter(inCare).length} 隻`; }
    else if (t.id === 'careSearch') { ui.careQuery = t.value; document.getElementById('careMatches').innerHTML = careMatches(); }
    else if (t.id === 'careText') ui.careText = t.value;
    else if (t.id === 'useSearch') { ui.useQuery = t.value; document.getElementById('useTable').innerHTML = usageTable(); }
    else if (t.dataset.w) {
      ui.wEdits[t.dataset.w] = t.value.trim();
      const d = dogById(t.dataset.w); const df = wDiff(d, t.value.trim());
      const cell = document.querySelector(`[data-diff="${t.dataset.w}"]`); cell.textContent = df.text; cell.style.color = df.big ? 'var(--warn)' : 'var(--muted)';
      document.querySelector(`[data-row="${t.dataset.w}"]`).classList.toggle('big', df.big);
      const n = filledCount(); document.getElementById('wFilled').textContent = n; document.getElementById('wSaveN').textContent = n; document.getElementById('wSave').disabled = !n;
    } else if (t.dataset.live === 'age') { const a = ageOf(t.value); document.getElementById('ageOut').textContent = a !== null ? a + ' 歲' : '—'; }
    else if (t.dataset.live === 'size') {
      const pig = document.querySelector('[data-group="breed"][data-val="麝香豬"].on');
      document.getElementById('sizeOut').textContent = pig ? '—（豬）' : (sizeOf(t.value) || '—'); showFormErr('');
    } else if (t.closest && t.closest('#dogForm')) showFormErr('');
  });
  $app.addEventListener('scroll', (e) => { if (e.target.id === 'pbR') { const h = document.getElementById('phR'); if (h) h.scrollLeft = e.target.scrollLeft; } }, true);
  $app.addEventListener('change', (e) => { if (e.target.id === 'careDate') ui.careDate = e.target.value; });
  $app.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.w) {
      e.preventDefault(); const all = Array.from(document.querySelectorAll('[data-w]')); const i = all.indexOf(e.target);
      if (all[i + 1]) all[i + 1].focus(); else e.target.blur();
    }
  });

  document.getElementById('photoInput').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []); const dogId = e.target.dataset.dog; if (!files.length || !dogId) return;
    try {
      for (const f of files) {
        const dataUrl = await compress(f);
        await act('uploadPhoto', { dogId, dataUrl }, null);
      }
      toast(files.length > 1 ? `已上傳 ${files.length} 張照片` : '已上傳照片'); render();
    } catch (ex) { if (ex.code !== 'AUTH') toast(ex.message || '上傳失敗', true); render(); }
  });
  function compress(file) {
    return new Promise((resolve, reject) => {
      const img = new Image(); const url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1280; const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); resolve(c.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('無法讀取這張照片')); };
      img.src = url;
    });
  }

  window.addEventListener('hashchange', () => {
    ui.sheet = null; ui.editCare = null;
    const r = route();
    ui.viewer = false;
    if (!(r.tab === 'dogs' && r.id)) { ui.photoIdx = 0; ui.allLogs = false; }
    if (r.sub !== 'edit' && r.id !== 'new') ui.formErr = '';
    if (r.tab !== 'usage') ui.batchW = false;
    if (S.phase === 'app') render();
  });

  // ---------- 啟動 ----------
  async function boot() {
    loading(true);
    try {
      S.data = await A.call('bootstrap'); S.offline = false; S.phase = 'app';
      if (!location.hash || location.hash === '#') location.hash = '#/cages';
    } catch (e) {
      const cache = A.loadCache();
      if (e.code === 'NETWORK' && cache) { S.data = cache; S.offline = true; S.phase = 'app'; }
      else { S.phase = 'login'; S.loginMsg = e.code === 'AUTH' && !A.getToken() && !S.loginMsg ? '' : e.message; A.clearToken && e.code !== 'NETWORK' && A.clearToken(); }
    } finally { loading(false); render(); }
  }

  render();
  const splashDone = new Promise(r => setTimeout(r, 3200));
  splashDone.then(() => {
    if (!A.DEMO && A.getToken()) boot();
    else if (!A.DEMO && !A.getToken() && !navigator.onLine && A.loadCache()) { S.data = A.loadCache(); S.offline = true; S.phase = 'app'; if (!location.hash) location.hash = '#/cages'; render(); }
    else { S.phase = 'login'; render(); }
  });

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
})();
