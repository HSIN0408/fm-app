// 與後端溝通：正式模式呼叫 Apps Script；示範模式在瀏覽器記憶體裡模擬同樣的操作
(function () {
  const cfg = window.FM_CONFIG || {};
  const DEMO = !cfg.API_URL || !cfg.GOOGLE_CLIENT_ID;
  const TOKEN_KEY = 'fm_session';
  const CACHE_KEY = 'fm_snapshot';

  function apiError(code, message) { const e = new Error(message); e.code = code; return e; }

  // ---------- 登入憑證 ----------
  // 用 Google 登入一次後，後端會發一張長效通行證（約 90 天，使用中自動續期），存在手機裡，之後打開就不用再登入
  function getToken() {
    try {
      const t = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null');
      if (t && t.exp * 1000 > Date.now() + 60000) return t.token;
    } catch (e) { /* ignore */ }
    return null;
  }
  function setSession(token, exp) { try { localStorage.setItem(TOKEN_KEY, JSON.stringify({ token, exp })); localStorage.removeItem('fm_token'); } catch (e) { /* ignore */ } }
  function clearToken() { try { localStorage.removeItem(TOKEN_KEY); } catch (e) { /* ignore */ } }
  async function loginWithGoogle(credential) {
    let res;
    try { res = await fetch(cfg.API_URL, { method: 'POST', body: JSON.stringify({ action: 'login', token: credential, data: {} }) }); }
    catch (e) { throw apiError('NETWORK', '連線失敗，請檢查網路'); }
    let json;
    try { json = await res.json(); } catch (e) { throw apiError('NETWORK', '伺服器回應異常，請稍後再試'); }
    if (!json.ok) throw apiError(json.code, json.error);
    setSession(json.data.session, json.data.exp);
  }

  function saveCache(snap) { try { localStorage.setItem(CACHE_KEY, JSON.stringify(snap)); } catch (e) { /* 容量不足時略過 */ } }
  function loadCache() { try { return JSON.parse(localStorage.getItem(CACHE_KEY) || 'null'); } catch (e) { return null; } }

  async function realCall(action, data) {
    const token = getToken();
    if (!token) throw apiError('AUTH', '請先登入');
    let res;
    try {
      res = await fetch(cfg.API_URL, { method: 'POST', body: JSON.stringify({ action, token, data: data || {} }) });
    } catch (e) {
      throw apiError('NETWORK', '連線失敗，請檢查網路');
    }
    let json;
    try { json = await res.json(); } catch (e) { throw apiError('NETWORK', '伺服器回應異常，請稍後再試'); }
    if (!json.ok) {
      if (json.code === 'AUTH') clearToken();
      throw apiError(json.code, json.error);
    }
    if (json.session) setSession(json.session.token, json.session.exp);
    if (json.data && json.data.dogs) saveCache(json.data);
    return json.data;
  }

  // ---------- 示範模式 ----------
  const demo = { db: null, photos: {}, n: 0 };
  const role = new URLSearchParams(location.search).get('role') === 'viewer' ? 'viewer' : 'admin';
  const ME = { email: 'demo@example.com', name: role === 'viewer' ? '示範檢視者' : '示範管理員', role };
  const MAP = {
    dogs: { ID: 'id', 籠位: 'cage', 姓名: 'name', 性別: 'sex', 出生年基準: 'born', 體重: 'weight', 毛色: 'color', 品種: 'breed', 結紮: 'neuter', 入園日期: 'joined', 行為標籤: 'tags', 離所原因: 'leave', 晶片: 'chip', 拾獲地點: 'found', 飼料杯數: 'cups', 特殊飼料: 'food', 抗生素覆寫: 'abx', 蚤劑方式: 'fleaType', 服用月份: 'fleaMonths', 血型: 'blood', 照片: 'photos', 更新時間: 'updatedAt', 更新者: 'updatedBy' },
    care: { ID: 'id', 犬隻ID: 'dogId', 日期: 'date', 內容: 'text', 批次ID: 'batchId', 建立者: 'by', 建立時間: 'at', 已撤回: 'revoked' },
    weights: { ID: 'id', 犬隻ID: 'dogId', 日期: 'date', 體重: 'weight', 建立者: 'by', 建立時間: 'at' },
  };
  function conv(rows, map) { return rows.map(r => { const o = {}; Object.keys(map).forEach(k => { o[map[k]] = r[k] === undefined || r[k] === null ? '' : String(r[k]); }); return o; }); }
  function nowStr() { const d = new Date(); return today() + ' ' + d.toTimeString().slice(0, 5); }
  function today() { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
  function nextId(rows, prefix, digits) { let m = 0; rows.forEach(r => { const n = parseInt(String(r.id).slice(prefix.length), 10); if (n > m) m = n; }); return prefix + String(m + 1).padStart(digits, '0'); }
  async function loadDemo() {
    if (demo.db) return;
    let raw; try { raw = await (await fetch('demo-data.json')).json(); } catch (e) { throw apiError('INVALID', '找不到示範資料。正式使用前，請先完成設定教學的步驟五'); }
    demo.db = { dogs: conv(raw.dogs, MAP.dogs), care: conv(raw.care, MAP.care), weights: conv(raw.weights, MAP.weights), batches: [] };
  }
  function snap() {
    const db = demo.db;
    return JSON.parse(JSON.stringify({ me: ME, dogs: db.dogs, care: db.care.filter(c => !c.revoked), weights: db.weights, batches: db.batches.slice().reverse().slice(0, 30), serverTime: nowStr(), demoPhotos: demo.photos }));
  }
  function needEdit() { if (ME.role === 'viewer') throw apiError('FORBIDDEN', '你的權限為「檢視」，無法新增或修改資料'); }
  const DEMO_ACTIONS = {
    bootstrap: () => snap(),
    saveDog: (d) => {
      needEdit();
      const db = demo.db; const name = String(d.name || '').trim(); const chip = String(d.chip || '').trim();
      if (!name) throw apiError('INVALID', '請填寫姓名');
      const others = db.dogs.filter(x => x.id !== d.id); const errs = [];
      const dn = others.find(x => x.name.trim().toLowerCase() === name.toLowerCase());
      if (dn) errs.push('資料重複：姓名「' + name + '」已存在（' + (dn.cage || '未分配') + '）');
      const dc = chip ? others.find(x => String(x.chip).trim() === chip) : null;
      if (dc) errs.push('資料重複：晶片號碼已登記給「' + dc.name + '」（' + (dc.cage || '未分配') + '）');
      if (errs.length) throw apiError('DUP', errs.join('\n'));
      const fields = ['cage', 'name', 'sex', 'born', 'weight', 'color', 'breed', 'neuter', 'joined', 'tags', 'leave', 'chip', 'found', 'cups', 'food', 'abx', 'fleaType', 'fleaMonths', 'blood'];
      const rec = {}; fields.forEach(k => { if (d[k] !== undefined) rec[k] = Array.isArray(d[k]) ? d[k].join('、') : String(d[k]).trim(); });
      rec.name = name; rec.chip = chip; rec.updatedAt = nowStr(); rec.updatedBy = ME.name;
      let id = d.id, oldW = null;
      if (id) { const cur = db.dogs.find(x => x.id === id); oldW = cur.weight; Object.assign(cur, rec); }
      else { id = nextId(db.dogs, 'D', 4); db.dogs.push(Object.assign({ id, photos: '' }, rec)); }
      if (rec.weight && rec.weight !== oldW) db.weights.push({ id: nextId(db.weights, 'W', 4), dogId: id, date: today(), weight: rec.weight, by: ME.name, at: nowStr() });
      if (String(d.note || '').trim()) db.care.push({ id: nextId(db.care, 'C', 5), dogId: id, date: d.noteDate || today(), text: d.note.trim(), batchId: '', by: ME.name, at: nowStr(), revoked: '' });
      const s = snap(); s.savedId = id; return s;
    },
    moveCage: (d) => { needEdit(); const cur = demo.db.dogs.find(x => x.id === d.id); cur.cage = d.cage; cur.updatedAt = nowStr(); return snap(); },
    addCare: (d) => { needEdit(); if (!String(d.text || '').trim()) throw apiError('INVALID', '請輸入照護內容'); demo.db.care.push({ id: nextId(demo.db.care, 'C', 5), dogId: d.dogId, date: d.date, text: d.text.trim(), batchId: '', by: ME.name, at: nowStr(), revoked: '' }); return snap(); },
    updateCare: (d) => { needEdit(); const t = String(d.text || '').trim(); if (!t) throw apiError('INVALID', '請輸入照護內容'); const c = demo.db.care.find(x => x.id === d.id && !x.revoked); if (!c) throw apiError('NOT_FOUND', '找不到這筆照護紀錄'); c.date = d.date; c.text = t; return snap(); },
    deleteCare: (d) => { needEdit(); const c = demo.db.care.find(x => x.id === d.id && !x.revoked); if (!c) throw apiError('NOT_FOUND', '找不到這筆照護紀錄'); c.revoked = '刪除'; return snap(); },
    addBatchCare: (d) => {
      needEdit(); const db = demo.db; const text = String(d.text || '').trim(); if (!text) throw apiError('INVALID', '請輸入照護內容');
      const targets = db.dogs.filter(x => !x.leave); const bid = nextId(db.batches, 'B', 4); let n = parseInt(nextId(db.care, 'C', 5).slice(1), 10);
      targets.forEach(t => db.care.push({ id: 'C' + String(n++).padStart(5, '0'), dogId: t.id, date: d.date, text, batchId: bid, by: ME.name, at: nowStr(), revoked: '' }));
      db.batches.push({ id: bid, date: d.date, text, count: String(targets.length), by: ME.name, at: nowStr(), revoked: '' }); return snap();
    },
    setBatchRevoked: (d) => { needEdit(); const db = demo.db; const f = d.revoked ? '是' : ''; db.batches.find(b => b.id === d.batchId).revoked = f; db.care.forEach(c => { if (c.batchId === d.batchId && !(c.revoked === '刪除' && !f)) c.revoked = f; }); return snap(); },
    batchWeights: (d) => {
      needEdit(); const db = demo.db; const items = (d.items || []).filter(it => it.weight !== '' && !isNaN(parseFloat(it.weight)));
      if (!items.length) throw apiError('INVALID', '沒有可儲存的體重');
      let n = parseInt(nextId(db.weights, 'W', 4).slice(1), 10);
      items.forEach(it => { const dog = db.dogs.find(x => x.id === it.id); if (!dog) return; dog.weight = String(parseFloat(it.weight)); db.weights.push({ id: 'W' + String(n++).padStart(4, '0'), dogId: it.id, date: d.date || today(), weight: dog.weight, by: ME.name, at: nowStr() }); });
      return snap();
    },
    uploadPhoto: (d) => { needEdit(); const dog = demo.db.dogs.find(x => x.id === d.dogId); const pid = 'demo' + (++demo.n); demo.photos[pid] = d.dataUrl; dog.photos = dog.photos.split(',').filter(Boolean).concat(pid).join(','); return snap(); },
    deletePhoto: (d) => { needEdit(); const dog = demo.db.dogs.find(x => x.id === d.dogId); dog.photos = dog.photos.split(',').filter(x => x && x !== d.fileId).join(','); return snap(); },
    setCover: (d) => { needEdit(); const dog = demo.db.dogs.find(x => x.id === d.dogId); const ids = dog.photos.split(',').filter(x => x && x !== d.fileId); ids.unshift(d.fileId); dog.photos = ids.join(','); return snap(); },
  };
  async function demoCall(action, data) {
    await loadDemo();
    await new Promise(r => setTimeout(r, 250));
    return DEMO_ACTIONS[action](data || {});
  }

  window.FMApi = {
    DEMO,
    call: (action, data) => (DEMO ? demoCall(action, data) : realCall(action, data)),
    getToken, loginWithGoogle, clearToken, loadCache,
    clientId: cfg.GOOGLE_CLIENT_ID,
  };
})();
