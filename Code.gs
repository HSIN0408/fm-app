/**
 * 月園流浪動物照護協會・犬隻資料 API
 * 貼到「月園犬隻資料庫」試算表的 擴充功能 → Apps Script 裡。
 * 部署方式：部署 → 新增部署作業 → 類型「網頁應用程式」
 *          執行身分：我　｜　存取權：所有人
 */

// ===== 1. 只需要改這裡 =====
const CONFIG = {
  // Google Cloud 建立的「OAuth 用戶端 ID」（網頁應用程式），結尾是 .apps.googleusercontent.com
  CLIENT_ID: '請貼上你的OAuth用戶端ID.apps.googleusercontent.com',
  // 照片存放的雲端硬碟資料夾名稱（第一次上傳時自動建立）
  PHOTO_FOLDER_NAME: '月園犬隻照片',
};

// ===== 2. 以下不需要修改 =====
const SHEET = { dogs: '犬隻', care: '照護紀錄', weights: '體重紀錄', users: '權限', batches: '批次紀錄' };

const FIELDS = {
  dogs: { id: 'ID', cage: '籠位', name: '姓名', sex: '性別', born: '出生年基準', weight: '體重', color: '毛色', breed: '品種',
    neuter: '結紮', joined: '入園日期', tags: '行為標籤', leave: '離所原因', chip: '晶片', found: '拾獲地點',
    cups: '飼料杯數', food: '特殊飼料', abx: '抗生素覆寫', fleaType: '蚤劑方式', fleaMonths: '服用月份', photos: '照片', updatedAt: '更新時間', updatedBy: '更新者' },
  care: { id: 'ID', dogId: '犬隻ID', date: '日期', text: '內容', batchId: '批次ID', by: '建立者', at: '建立時間', revoked: '已撤回' },
  weights: { id: 'ID', dogId: '犬隻ID', date: '日期', weight: '體重', by: '建立者', at: '建立時間' },
  users: { email: 'Email', name: '姓名', role: '角色' },
  batches: { id: 'ID', date: '日期', text: '內容', count: '隻數', by: '建立者', at: '建立時間', revoked: '已撤回' },
};

const ROLE = { '管理員': 'admin', '編輯': 'editor', '檢視': 'viewer' };
const EDITABLE_DOG_FIELDS = ['cage', 'name', 'sex', 'born', 'weight', 'color', 'breed', 'neuter', 'joined', 'tags', 'leave', 'chip', 'found', 'cups', 'food', 'abx', 'fleaType', 'fleaMonths'];

function doGet() {
  return ContentService.createTextOutput('月園犬隻資料 API 運作中');
}

function doPost(e) {
  let out;
  try {
    const req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const user = authenticate_(req.token);
    const handler = ACTIONS[req.action];
    if (!handler) throw apiError_('BAD_ACTION', '未知的操作：' + req.action);
    out = { ok: true, data: handler(req.data || {}, user) };
  } catch (err) {
    out = { ok: false, code: err.code || 'ERROR', error: err.message || String(err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

// ---------- 驗證與權限 ----------
function apiError_(code, message) { const e = new Error(message); e.code = code; return e; }

function authenticate_(token) {
  if (!token) throw apiError_('AUTH', '請先登入');
  const cache = CacheService.getScriptCache();
  const key = 'tok_' + Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, token)).slice(0, 43);
  let email = cache.get(key);
  if (!email) {
    const res = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) throw apiError_('AUTH', '登入已過期，請重新登入');
    const p = JSON.parse(res.getContentText());
    if (p.aud !== CONFIG.CLIENT_ID) throw apiError_('AUTH', '登入驗證失敗（用戶端 ID 不符）');
    if (String(p.email_verified) !== 'true') throw apiError_('AUTH', '此 Google 帳號的 Email 尚未驗證');
    const ttl = Math.min(Number(p.exp) - Math.floor(Date.now() / 1000), 3000);
    if (ttl <= 0) throw apiError_('AUTH', '登入已過期，請重新登入');
    email = String(p.email).toLowerCase();
    cache.put(key, email, ttl);
  }
  const u = readTable_('users').find(r => String(r.email).trim().toLowerCase() === email);
  if (!u || !ROLE[String(u.role).trim()]) throw apiError_('FORBIDDEN', '此帳號（' + email + '）沒有使用權限，請聯絡管理員');
  return { email: email, name: String(u.name || email), role: ROLE[String(u.role).trim()] };
}

function requireEdit_(user) {
  if (user.role === 'viewer') throw apiError_('FORBIDDEN', '你的權限為「檢視」，無法新增或修改資料');
}

// ---------- 試算表工具 ----------
function sheet_(name) {
  const sh = SpreadsheetApp.getActive().getSheetByName(SHEET[name]);
  if (!sh) throw apiError_('SETUP', '找不到工作表「' + SHEET[name] + '」');
  return sh;
}

// 後來新增的欄位：舊試算表沒有時，自動補在最右邊
const OPTIONAL_COLS = { dogs: ['fleaType', 'fleaMonths'] };

function headerMap_(sh, name) {
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
  const map = {};
  Object.keys(FIELDS[name]).forEach(k => {
    let idx = headers.indexOf(FIELDS[name][k]);
    if (idx < 0) {
      if (OPTIONAL_COLS[name] && OPTIONAL_COLS[name].indexOf(k) >= 0) {
        const col = headers.length + 1;
        if (col > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), 1);
        sh.getRange(1, col, sh.getMaxRows(), 1).setNumberFormat('@');
        sh.getRange(1, col).setValue(FIELDS[name][k]);
        headers.push(FIELDS[name][k]);
        idx = headers.length - 1;
      } else {
        throw apiError_('SETUP', '工作表「' + SHEET[name] + '」缺少欄位「' + FIELDS[name][k] + '」');
      }
    }
    map[k] = idx;
  });
  return { map: map, width: headers.length };
}

function readTable_(name) {
  const sh = sheet_(name);
  const hm = headerMap_(sh, name);
  const n = sh.getLastRow() - 1;
  if (n < 1) return [];
  const vals = sh.getRange(2, 1, n, hm.width).getDisplayValues();
  const rows = [];
  vals.forEach((v, i) => {
    const o = { _row: i + 2 };
    Object.keys(hm.map).forEach(k => {
      let x = String(v[hm.map[k]]).trim();
      // 直接在試算表輸入的日期（例如 2026/1/5）統一成 2026-01-05
      const m = x.match(/^(\d{4})[\/.-](\d{1,2})[\/.-](\d{1,2})$/);
      if (m) x = m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
      o[k] = x;
    });
    if (o.id || o.email) rows.push(o);
  });
  return rows;
}

function toRow_(name, hm, obj) {
  const row = new Array(hm.width).fill('');
  Object.keys(hm.map).forEach(k => { row[hm.map[k]] = obj[k] === undefined || obj[k] === null ? '' : String(obj[k]); });
  return row;
}

function appendRows_(name, objs) {
  if (!objs.length) return;
  const sh = sheet_(name);
  const hm = headerMap_(sh, name);
  const rng = sh.getRange(sh.getLastRow() + 1, 1, objs.length, hm.width);
  rng.setNumberFormat('@');
  rng.setValues(objs.map(o => toRow_(name, hm, o)));
}

function updateRow_(name, rowNum, obj) {
  const sh = sheet_(name);
  const hm = headerMap_(sh, name);
  const rng = sh.getRange(rowNum, 1, 1, hm.width);
  const cur = rng.getDisplayValues()[0];
  Object.keys(obj).forEach(k => { if (hm.map[k] !== undefined) cur[hm.map[k]] = obj[k] === undefined || obj[k] === null ? '' : String(obj[k]); });
  rng.setNumberFormat('@');
  rng.setValues([cur]);
}

function nextId_(rows, prefix, digits) {
  let max = 0;
  rows.forEach(r => { const n = parseInt(String(r.id).replace(prefix, ''), 10); if (n > max) max = n; });
  return prefix + String(max + 1).padStart(digits, '0');
}

function now_() { return Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm'); }
function today_() { return Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd'); }
function clean_(o) { const c = Object.assign({}, o); delete c._row; return c; }

function withLock_(fn) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { return fn(); } finally { lock.releaseLock(); }
}

function validDate_(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(s || ''))) throw apiError_('INVALID', '日期格式不正確');
  return s;
}

// ---------- 資料讀取 ----------
function snapshot_(user) {
  return {
    me: user,
    dogs: readTable_('dogs').map(clean_),
    care: readTable_('care').filter(r => !r.revoked).map(clean_),
    weights: readTable_('weights').map(clean_),
    batches: readTable_('batches').map(clean_).reverse().slice(0, 30),
    serverTime: now_(),
  };
}

// ---------- 操作 ----------
const ACTIONS = {
  bootstrap: function (d, user) { return snapshot_(user); },

  saveDog: function (d, user) {
    requireEdit_(user);
    return withLock_(function () {
      const dogs = readTable_('dogs');
      const name = String(d.name || '').trim();
      const chip = String(d.chip || '').trim();
      if (!name) throw apiError_('INVALID', '請填寫姓名');
      const others = dogs.filter(x => x.id !== d.id);
      const errs = [];
      const dn = others.find(x => String(x.name).trim().toLowerCase() === name.toLowerCase());
      if (dn) errs.push('資料重複：姓名「' + name + '」已存在（' + (dn.cage || '未分配') + '）');
      const dc = chip ? others.find(x => String(x.chip).trim() === chip) : null;
      if (dc) errs.push('資料重複：晶片號碼已登記給「' + dc.name + '」（' + (dc.cage || '未分配') + '）');
      if (errs.length) throw apiError_('DUP', errs.join('\n'));
      if (d.weight !== '' && d.weight !== undefined && isNaN(parseFloat(d.weight))) throw apiError_('INVALID', '體重請輸入數字');

      const rec = {};
      EDITABLE_DOG_FIELDS.forEach(k => { if (d[k] !== undefined) rec[k] = Array.isArray(d[k]) ? d[k].join('、') : String(d[k]).trim(); });
      rec.name = name; rec.chip = chip;
      rec.updatedAt = now_(); rec.updatedBy = user.name;

      let id = d.id, oldWeight = null;
      if (id) {
        const cur = dogs.find(x => x.id === id);
        if (!cur) throw apiError_('NOT_FOUND', '找不到這筆犬隻資料，可能已被刪除');
        oldWeight = cur.weight;
        updateRow_('dogs', cur._row, rec);
      } else {
        id = nextId_(dogs, 'D', 4);
        rec.id = id; rec.photos = '';
        appendRows_('dogs', [rec]);
      }
      if (rec.weight !== undefined && rec.weight !== '' && String(rec.weight) !== String(oldWeight)) {
        appendRows_('weights', [{ id: nextId_(readTable_('weights'), 'W', 4), dogId: id, date: today_(), weight: rec.weight, by: user.name, at: now_() }]);
      }
      const note = String(d.note || '').trim();
      if (note) {
        appendRows_('care', [{ id: nextId_(readTable_('care'), 'C', 5), dogId: id, date: d.noteDate ? validDate_(d.noteDate) : today_(), text: note, batchId: '', by: user.name, at: now_(), revoked: '' }]);
      }
      const snap = snapshot_(user);
      snap.savedId = id;
      return snap;
    });
  },

  moveCage: function (d, user) {
    requireEdit_(user);
    return withLock_(function () {
      const cur = readTable_('dogs').find(x => x.id === d.id);
      if (!cur) throw apiError_('NOT_FOUND', '找不到這筆犬隻資料');
      updateRow_('dogs', cur._row, { cage: String(d.cage || ''), updatedAt: now_(), updatedBy: user.name });
      return snapshot_(user);
    });
  },

  addCare: function (d, user) {
    requireEdit_(user);
    const text = String(d.text || '').trim();
    if (!text) throw apiError_('INVALID', '請輸入照護內容');
    return withLock_(function () {
      if (!readTable_('dogs').some(x => x.id === d.dogId)) throw apiError_('NOT_FOUND', '找不到這隻犬隻');
      appendRows_('care', [{ id: nextId_(readTable_('care'), 'C', 5), dogId: d.dogId, date: validDate_(d.date), text: text, batchId: '', by: user.name, at: now_(), revoked: '' }]);
      return snapshot_(user);
    });
  },

  addBatchCare: function (d, user) {
    requireEdit_(user);
    const text = String(d.text || '').trim();
    if (!text) throw apiError_('INVALID', '請輸入照護內容');
    const date = validDate_(d.date);
    return withLock_(function () {
      const targets = readTable_('dogs').filter(x => !x.leave);
      const batches = readTable_('batches');
      const bid = nextId_(batches, 'B', 4);
      const care = readTable_('care');
      let n = parseInt(nextId_(care, 'C', 5).slice(1), 10);
      const at = now_();
      appendRows_('care', targets.map(t => ({ id: 'C' + String(n++).padStart(5, '0'), dogId: t.id, date: date, text: text, batchId: bid, by: user.name, at: at, revoked: '' })));
      appendRows_('batches', [{ id: bid, date: date, text: text, count: targets.length, by: user.name, at: at, revoked: '' }]);
      return snapshot_(user);
    });
  },

  setBatchRevoked: function (d, user) {
    requireEdit_(user);
    return withLock_(function () {
      const flag = d.revoked ? '是' : '';
      const b = readTable_('batches').find(x => x.id === d.batchId);
      if (!b) throw apiError_('NOT_FOUND', '找不到這筆批次紀錄');
      updateRow_('batches', b._row, { revoked: flag });
      const sh = sheet_('care');
      const hm = headerMap_(sh, 'care');
      const n = sh.getLastRow() - 1;
      if (n > 0) {
        const bCol = sh.getRange(2, hm.map.batchId + 1, n, 1).getDisplayValues();
        const rCol = sh.getRange(2, hm.map.revoked + 1, n, 1);
        const vals = rCol.getDisplayValues().map((r, i) => [bCol[i][0] === d.batchId ? flag : r[0]]);
        rCol.setNumberFormat('@');
        rCol.setValues(vals);
      }
      return snapshot_(user);
    });
  },

  batchWeights: function (d, user) {
    requireEdit_(user);
    const items = (d.items || []).filter(it => it.id && it.weight !== '' && !isNaN(parseFloat(it.weight)));
    if (!items.length) throw apiError_('INVALID', '沒有可儲存的體重');
    const date = d.date ? validDate_(d.date) : today_();
    return withLock_(function () {
      const sh = sheet_('dogs');
      const hm = headerMap_(sh, 'dogs');
      const n = sh.getLastRow() - 1;
      const all = sh.getRange(2, 1, n, hm.width).getDisplayValues();
      const byId = {};
      all.forEach((r, i) => { byId[r[hm.map.id]] = i; });
      const at = now_();
      items.forEach(it => {
        const i = byId[it.id];
        if (i === undefined) return;
        all[i][hm.map.weight] = String(parseFloat(it.weight));
        all[i][hm.map.updatedAt] = at;
        all[i][hm.map.updatedBy] = user.name;
      });
      const cols = ['weight', 'updatedAt', 'updatedBy'];
      cols.forEach(k => {
        const rng = sh.getRange(2, hm.map[k] + 1, n, 1);
        rng.setNumberFormat('@');
        rng.setValues(all.map(r => [r[hm.map[k]]]));
      });
      let w = parseInt(nextId_(readTable_('weights'), 'W', 4).slice(1), 10);
      appendRows_('weights', items.filter(it => byId[it.id] !== undefined).map(it => ({ id: 'W' + String(w++).padStart(4, '0'), dogId: it.id, date: date, weight: String(parseFloat(it.weight)), by: user.name, at: at })));
      return snapshot_(user);
    });
  },

  uploadPhoto: function (d, user) {
    requireEdit_(user);
    const m = /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(String(d.dataUrl || ''));
    if (!m) throw apiError_('INVALID', '照片格式不支援');
    return withLock_(function () {
      const cur = readTable_('dogs').find(x => x.id === d.dogId);
      if (!cur) throw apiError_('NOT_FOUND', '找不到這隻犬隻');
      const blob = Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], cur.id + '_' + Date.now() + '.jpg');
      const file = photoFolder_().createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      const ids = String(cur.photos || '').split(',').filter(Boolean);
      ids.push(file.getId());
      updateRow_('dogs', cur._row, { photos: ids.join(','), updatedAt: now_(), updatedBy: user.name });
      return snapshot_(user);
    });
  },

  deletePhoto: function (d, user) {
    requireEdit_(user);
    return withLock_(function () {
      const cur = readTable_('dogs').find(x => x.id === d.dogId);
      if (!cur) throw apiError_('NOT_FOUND', '找不到這隻犬隻');
      const ids = String(cur.photos || '').split(',').filter(Boolean);
      if (ids.indexOf(d.fileId) < 0) throw apiError_('NOT_FOUND', '找不到這張照片');
      updateRow_('dogs', cur._row, { photos: ids.filter(x => x !== d.fileId).join(','), updatedAt: now_(), updatedBy: user.name });
      try { DriveApp.getFileById(d.fileId).setTrashed(true); } catch (e) { /* 檔案已不存在 */ }
      return snapshot_(user);
    });
  },

  setCover: function (d, user) {
    requireEdit_(user);
    return withLock_(function () {
      const cur = readTable_('dogs').find(x => x.id === d.dogId);
      if (!cur) throw apiError_('NOT_FOUND', '找不到這隻犬隻');
      const ids = String(cur.photos || '').split(',').filter(Boolean).filter(x => x !== d.fileId);
      ids.unshift(d.fileId);
      updateRow_('dogs', cur._row, { photos: ids.join(','), updatedAt: now_(), updatedBy: user.name });
      return snapshot_(user);
    });
  },
};

function photoFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PHOTO_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* 重新建立 */ } }
  const it = DriveApp.getFoldersByName(CONFIG.PHOTO_FOLDER_NAME);
  const folder = it.hasNext() ? it.next() : DriveApp.createFolder(CONFIG.PHOTO_FOLDER_NAME);
  props.setProperty('PHOTO_FOLDER_ID', folder.getId());
  return folder;
}

/** 第一次請手動執行這個函式：授權並檢查設定是否正確 */
function 檢查設定() {
  Object.keys(SHEET).forEach(k => headerMap_(sheet_(k), k));
  const users = readTable_('users');
  photoFolder_();
  UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=x', { muteHttpExceptions: true });
  const ok = CONFIG.CLIENT_ID.indexOf('請貼上') < 0;
  Logger.log('工作表欄位：正常');
  Logger.log('犬隻：' + readTable_('dogs').length + ' 筆；權限名單：' + users.length + ' 人');
  Logger.log('照片資料夾：' + CONFIG.PHOTO_FOLDER_NAME);
  Logger.log(ok ? 'CLIENT_ID：已設定' : '⚠️ 尚未填入 CLIENT_ID');
}
