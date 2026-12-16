/* دفتر حسابات الورشة — الواجهة */
'use strict';
(() => {
// ================= أدوات =================
const $ = (s, r = document) => r.querySelector(s);
function h(tag, a, ...kids) {
  const el = document.createElement(tag);
  if (a) for (const [k, v] of Object.entries(a)) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else if (k === 'html') el.innerHTML = v;
    else if (k === 'value') el.value = v; else if (k === 'checked') el.checked = !!v; else el.setAttribute(k, v === true ? '' : v);
  }
  const add = k => { if (k == null || k === false) return; if (Array.isArray(k)) k.forEach(add); else el.appendChild(k instanceof Node ? k : document.createTextNode(String(k))); };
  kids.forEach(add); return el;
}
const P = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z', users: 'M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 10a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm13 9v-1a4 4 0 0 0-3-3.9M16 4.1a3 3 0 0 1 0 5.8',
  ops: 'M9 5h10M9 12h10M9 19h10M4 5h.01M4 12h.01M4 19h.01', pay: 'M3 7h18v10H3zM3 11h18M7 15h3', chart: 'M4 20V10m6 10V4m6 16v-7m4 7H2',
  plus: 'M12 5v14M5 12h14', search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zm9 3l-4.5-4.5', gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1.3l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2.2-1.3L14.4 3h-4l-.3 2.4a7.6 7.6 0 0 0-2.2 1.3l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.6l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2.2 1.3l.3 2.4h4l.3-2.4a7.6 7.6 0 0 0 2.2-1.3l2.4 1 2-3.4-2-1.6c.1-.4.1-.9.1-1.3z',
  log: 'M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z', more: 'M5 12h.01M12 12h.01M19 12h.01', money: 'M12 2v20m5-17H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
  due: 'M12 9v4m0 4h.01M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z', work: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  print: 'M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z', xls: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13l4 5m0-5l-4 5',
  edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', trash: 'M3 6h18M8 6V4h8v2m-9 0l1 14h8l1-14', out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14l5-5-5-5m5 5H9', back: 'M5 12h14M12 5l7 7-7 7',
  team: 'M4 14a8 8 0 0 1 16 0v1H4zM12 6V4M9 7V5.5M15 7V5.5M7 19h10M8 15v4m8-4v4', bank: 'M3 10l9-6 9 6M5 10v8m4.7-8v8m4.6-8v8M19 10v8M3 21h18M3 18h18'
};
const ic = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', P[n]); s.appendChild(p); return s; };
const AR = '٠١٢٣٤٥٦٧٨٩';
const digits = s => String(s == null ? '' : s).replace(/[٠-٩]/g, d => AR.indexOf(d)).replace(/[٫]/g, '.').replace(/[,،\s]/g, '');
const toP = s => { s = digits(s); if (s === '') return null; const n = Number(s); if (!isFinite(n) || n < 0) return NaN; return Math.round(n * 100); };
const fm = p => (Number(p || 0) / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });
const M = (p, cls) => h('span', { class: 'num money' + (cls ? ' ' + cls : '') }, fm(p));
const TZ = 'Africa/Cairo';
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const dshow = d => d ? d.slice(8, 10) + '/' + d.slice(5, 7) + '/' + d.slice(0, 4) : '';
const tshow = iso => { if (!iso) return ''; const o = {}; for (const x of new Intl.DateTimeFormat('en-GB', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(iso))) o[x.type] = x.value; return '\u2066' + o.day + '/' + o.month + '/' + o.year + ' ' + o.hour + ':' + o.minute + '\u2069'; };   // ٢٤ ساعة، ومعزول عشان ميتقلبش جوه النص العربي
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
const norm = s => digits(String(s || '')).toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
const match = (q, ...xs) => { q = norm(q).trim(); if (!q) return true; return q.split(/\s+/).every(w => xs.some(x => norm(x).includes(w))); };
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };

function toast(msg, kind) { let t = $('.toast'); if (!t) { t = h('div', { class: 'toast' }); document.body.appendChild(t); } const x = h('div', { class: kind || '' }, msg); t.appendChild(x); setTimeout(() => x.remove(), kind === 'err' ? 5000 : 2800); }
let openModals = 0;
function modal({ title, body, foot, wide, onClose }) {
  const close = () => { ov.remove(); openModals--; document.removeEventListener('keydown', esc); onClose && onClose(); };
  const esc = e => { if (e.key === 'Escape') close(); };
  const md = h('div', { class: 'md' + (wide ? ' wide' : '') }, h('div', { class: 'mh' }, h('h2', {}, title), h('button', { class: 'x', type: 'button', 'aria-label': 'إغلاق', onclick: close }, '×')), h('div', { class: 'mb' }, body), foot ? h('div', { class: 'mf' }, foot) : null);
  const ov = h('div', { class: 'ov', onmousedown: e => { if (e.target === ov) close(); } }, md);
  document.body.appendChild(ov); openModals++; document.addEventListener('keydown', esc);
  setTimeout(() => { const f = md.querySelector('.mb input:not([type=checkbox]):not([readonly]), .mb select, .mb textarea'); if (f && window.innerWidth > 900 && !md.contains(document.activeElement)) f.focus(); }, 60);
  return { close, md };
}
// زر بحالة انتظار (يمنع الضغط مرتين)
function busyBtn(label, cls, fn) {
  const b = h('button', { class: 'btn ' + (cls || ''), type: 'button' }, label);
  b.addEventListener('click', async () => { if (b.disabled) return; b.disabled = true; const old = b.textContent; b.textContent = 'جارٍ الحفظ…'; try { await fn(); } catch (e) { toast(e.message, 'err'); } finally { b.disabled = false; b.textContent = old; } });
  return b;
}
const fld = (label, input, opt) => h('div', { class: 'f' + (opt && opt.full ? ' full' : '') }, h('label', {}, label, opt && opt.hint ? h('i', {}, ' ' + opt.hint) : null), input);
const inp = (a) => h('input', Object.assign({ type: 'text', autocomplete: 'off' }, a || {}));
const moneyInp = (v, a) => inp(Object.assign({ inputmode: 'decimal', placeholder: '0', value: v == null || v === '' ? '' : String(v / 100) }, a || {}));
// خانة تاريخ بنظام يوم/شهر/سنة (مش الشكل الأمريكي): بتكتب أو تختار من التقويم
const rangeBad = (f, t) => f && t && f > t ? '⚠️ تاريخ «من» بعد تاريخ «إلى» — اعكسهم' : null;
const isoToDmy = v => v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v.slice(8, 10) + '/' + v.slice(5, 7) + '/' + v.slice(0, 4) : '';
function dmyToIso(t) {
  t = digits(t).replace(/[.\-\\ ]/g, '/'); if (!t) return '';
  { const ym = t.match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/); if (ym) t = ym[3] + '/' + ym[2] + '/' + ym[1]; }
  let m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4})$/) || (/^\d{8}$/.test(t) ? [0, t.slice(0, 2), t.slice(2, 4), t.slice(4)] : null) || (/^\d{6}$/.test(t) ? [0, t.slice(0, 2), t.slice(2, 4), t.slice(4)] : null);
  if (!m) return null; let [, d, mo, y] = m; d = +d; mo = +mo; y = +y; if (y < 100) y += 2000;
  const dt = new Date(Date.UTC(y, mo - 1, d)); if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d || y < 2000 || y > 2100) return null;
  return y + '-' + String(mo).padStart(2, '0') + '-' + String(d).padStart(2, '0');
}
function dateInp(o) {
  o = o || {}; let iso = o.value || '';
  const t = h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', placeholder: 'يوم/شهر/سنة', value: isoToDmy(iso), dir: 'ltr', class: 'dtxt' });
  const nat = h('input', { type: 'date', value: iso, tabindex: '-1', 'aria-hidden': 'true', class: 'dnat' });
  const btn = h('span', { class: 'dbtn', title: 'اختار من التقويم' }, '📅', nat);
  const w = h('div', { class: 'dinp' }, t, btn);
  const fire = () => { w.classList.remove('bad'); if (o.onchange) o.onchange({ target: w }); if (o.oninput) o.oninput({ target: w }); };
  const fromText = final => { const v = dmyToIso(t.value); if (v === null) { if (final) w.classList.add('bad'); return; } if (v !== iso) { iso = v; nat.value = v; fire(); } if (final) { t.value = isoToDmy(iso); w.classList.remove('bad'); } };
  t.addEventListener('input', () => { const raw = digits(t.value); if (/^\d{2}$/.test(raw) || /^\d{2}\/\d{2}$/.test(raw)) { if (t.value.length > (t._l || 0)) t.value = raw + '/'; } t._l = t.value.length; fromText(false); });
  t.addEventListener('blur', () => fromText(true));
  nat.addEventListener('change', () => { iso = nat.value; t.value = isoToDmy(iso); fire(); });
  Object.defineProperty(w, 'value', { get: () => { const v = dmyToIso(t.value); return v === null ? '' : (v || ''); }, set: v => { iso = v || ''; t.value = isoToDmy(iso); nat.value = iso; } });
  w.isValid = () => dmyToIso(t.value) !== null;
  return w;
}
function confirmDlg(msg, okText, danger) { return new Promise(res => { let done = false; const m = modal({ title: 'تأكيد', body: h('p', { style: { margin: 0, fontSize: '1.05rem' } }, msg), onClose: () => { if (!done) res(false); }, foot: [h('button', { class: 'btn ' + (danger ? 'bad' : 'pri'), onclick: () => { done = true; m.close(); res(true); } }, okText || 'تأكيد'), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] }); }); }
function reasonDlg(title, msg) { return new Promise(res => { let done = false; const ta = h('textarea', { placeholder: 'مثال: اتسجلت بالغلط' }); const m = modal({ title, body: [msg ? h('p', { class: 'mut', style: { marginTop: 0 } }, msg) : null, fld('السبب', ta)], onClose: () => { if (!done) res(null); }, foot: [h('button', { class: 'btn bad', onclick: () => { if (!ta.value.trim()) return toast('اكتب السبب', 'err'); done = true; m.close(); res(ta.value.trim()); } }, 'تأكيد الحذف'), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] }); }); }

// ================= الاتصال بالسيرفر =================
let TOKEN = localStorage.getItem('lg_token') || '';
async function api(method, path, body) {
  let r; try { r = await fetch(path, { method, headers: Object.assign({ 'Content-Type': 'application/json' }, TOKEN ? { Authorization: 'Bearer ' + TOKEN } : {}), body: body ? JSON.stringify(body) : undefined }); }
  catch (e) { throw new Error('مفيش اتصال بالسيرفر. اتأكد من النت وحاول تاني'); }
  let j = {}; try { j = await r.json(); } catch (e) { }
  if (r.status === 401 && TOKEN && !/login|setup/.test(path)) { logout(); throw new Error(j.error || 'انتهت الجلسة'); }
  if (!r.ok) throw new Error(j.error || ('خطأ ' + r.status));
  return j;
}
function logout() { TOKEN = ''; localStorage.removeItem('lg_token'); D = null; location.hash = '#/'; render(); }

// ================= البيانات والحسابات =================
let D = null, CUST = new Map(), S = new Map(), OPV = new Map(), USERS = new Map(), TOT = {};
const me = () => D && D.me; const isMgr = () => me() && me().role === 'manager';
const can = w => isMgr() || (me() && (w === 'edit' ? me().can_edit !== false : w === 'delete' ? !!me().can_delete : w === 'reports' ? me().can_reports !== false : true));
const uname = id => (USERS.get(id) || {}).name || '—';
async function load() { D = await api('GET', '/api/data'); compute(); }
let ACC = new Map(), ATYPES = new Map();
const acctName = a => a ? ((ATYPES.get(a) || {}).name || 'حساب') : 'الشغل';
const oDir = o => o.dir || 'out', pDir = p => p.dir || 'in';
const newStat = last => ({ work: 0, took: 0, paid: 0, paidOut: 0, bal: 0, last: last || '', ops: [], pays: [], credit: 0 });
function stat(cid, a) { let m = ACC.get(cid); if (!m) { m = new Map(); ACC.set(cid, m); } let x = m.get(a || 0); if (!x) { x = newStat(); m.set(a || 0, x); } return x; }
const custAccts = cid => [...(ACC.get(cid) || new Map()).keys()].filter(a => a === 0 || stat(cid, a).ops.length || stat(cid, a).pays.length || ((CUST.get(cid) || {}).accts || []).includes(a)).sort((x, y) => x - y);
const custDue = cid => custAccts(cid).reduce((t, a) => t + Math.max(stat(cid, a).bal, 0), 0);
// عميل «متعدد الحسابات»: عنده حساب غير الشغل، أو حاجات اتاخدت منه، أو دفعات اتدفعتله
const isMulti = cid => custAccts(cid).length > 1 || stat(cid, 0).took > 0 || stat(cid, 0).paidOut > 0;
function compute() {
  CUST = new Map(); S = new Map(); OPV = new Map(); ACC = new Map(); USERS = new Map(D.users.map(u => [u.id, u])); ATYPES = new Map((D.acct_types || []).map(t => [t.id, t]));
  for (const c of D.customers) if (!c.deleted) { CUST.set(c.id, c); ACC.set(c.id, new Map([[0, newStat(c.created_at ? c.created_at.slice(0, 10) : '')]])); for (const a of c.accts || []) if (ATYPES.has(a)) stat(c.id, a); }
  const ops = D.ops.filter(o => !o.deleted && CUST.has(o.customer)).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const pays = D.payments.filter(p => !p.deleted && CUST.has(p.customer)).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  for (const o of ops) { const x = stat(o.customer, o.acct); x.ops.push(o); if (oDir(o) === 'in') x.took += o.total; else x.work += o.total; if (o.date > x.last) x.last = o.date; OPV.set(o.id, { paid: 0, rem: o.total }); }
  const unl = new Map();
  for (const p of pays) { const x = stat(p.customer, p.acct); x.pays.push(p); if (pDir(p) === 'out') x.paidOut += p.amount; else x.paid += p.amount; if (p.date > x.last) x.last = p.date;
    if (p.op && OPV.has(p.op)) { const v = OPV.get(p.op); v.paid += p.amount; v.rem -= p.amount; } else { const k = p.customer + '|' + (p.acct || 0) + '|' + pDir(p); unl.set(k, (unl.get(k) || 0) + p.amount); } }
  for (const [cid, m] of ACC) for (const [a, x] of m) {
    for (const d of ['in', 'out']) { let u = unl.get(cid + '|' + a + '|' + d) || 0; for (const o of x.ops) { if ((oDir(o) === 'out') !== (d === 'in')) continue; const v = OPV.get(o.id); const t = Math.min(Math.max(v.rem, 0), u); v.paid += t; v.rem -= t; u -= t; } if (d === 'in') x.credit = u; }
    x.bal = x.work - x.took - x.paid + x.paidOut;
  }
  for (const cid of CUST.keys()) S.set(cid, stat(cid, 0));
  TOT = { customers: CUST.size, work: 0, paid: 0, due: 0, credit: 0, debtors: 0 };
  for (const [cid, m] of ACC) { let d = 0; for (const x of m.values()) { TOT.work += x.work; TOT.paid += x.paid; if (x.bal > 0) d += x.bal; else TOT.credit -= x.bal; } TOT.due += d; if (d > 0) TOT.debtors++; }
}
// اسم العميل + الحساب والاتجاه (للعملاء متعددي الحسابات بس)
const sg = o => oDir(o) === 'in' ? -1 : 1;
const custLbl = (x, isPay) => CUST.get(x.customer).name + ((x.acct || 0) ? ' — ' + acctName(x.acct) : '') + (isPay ? (pDir(x) === 'out' ? ' (دفعتله)' : '') : (oDir(x) === 'in' ? ' (أخدت منه)' : ''));
const itemsText = o => o.items.map(i => i.desc + (i.qty !== 1 ? ' ×' + i.qty : '')).join('، ');
const balBadge = b => b > 0 ? h('span', { class: 'badge b-bad' }, 'عليه ', M(b)) : b < 0 ? h('span', { class: 'badge b-ok' }, 'له ', M(-b)) : h('span', { class: 'badge b-mut' }, 'خالص');

// ================= التصدير والطباعة =================
const crcT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = crcT[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(files) {
  const enc = new TextEncoder(); const chunks = [], central = []; let off = 0;
  for (const [name, content] of files) {
    const nb = enc.encode(name), data = enc.encode(content), crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30)); lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint32(14, crc, true); lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, nb.length, true);
    chunks.push(new Uint8Array(lh.buffer), nb, data);
    const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, nb.length, true); ch.setUint32(42, off, true);
    central.push(new Uint8Array(ch.buffer), nb); off += 30 + nb.length + data.length;
  }
  const csz = central.reduce((a, b) => a + b.length, 0); const end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, csz, true); end.setUint32(16, off, true);
  return new Blob([...chunks, ...central, new Uint8Array(end.buffer)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const xesc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const colName = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
function xlsx(name, rows, file) {
  let sd = ''; rows.forEach((r, ri) => { sd += `<row r="${ri + 1}">`; r.forEach((v, ci) => { const ref = colName(ci) + (ri + 1); if (typeof v === 'number' && isFinite(v)) sd += `<c r="${ref}"><v>${v}</v></c>`; else if (v != null && v !== '') sd += `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xesc(v)}</t></is></c>`; }); sd += '</row>'; });
  const cols = '<cols>' + (rows[0] || []).map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${i === 0 ? 14 : 22}" customWidth="1"/>`).join('') + '</cols>';
  const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews>${cols}<sheetData>${sd}</sheetData></worksheet>`;
  const blob = zipStore([
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xesc(name.slice(0, 31).replace(/[\\/?*\[\]:]/g, ' '))}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>'],
    ['xl/worksheets/sheet1.xml', sheet]]);
  download((file || 'report') + '-' + today() + '.xlsx', blob);
}
function download(name, blob) { const a = h('a', { href: URL.createObjectURL(blob), download: name.replace(/[\\/:*?"<>|]/g, '-') }); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000); }
// rep = { title, sub, cols:[{h, n?}], rows:[[...]], foot:[...], summary:[[label,value]] }
function printReport(rep, pdf) {
  const st = D.settings || {}; const pr = $('#print'); pr.innerHTML = '';
  pr.appendChild(h('div', { class: 'ph' }, h('div', {}, h('h1', {}, st.company || 'الورشة'), h('div', {}, [st.phone, st.address].filter(Boolean).join(' — '))), h('div', { style: { textAlign: 'left' } }, h('h2', {}, rep.title), h('div', {}, rep.sub || ''), h('div', { style: { fontSize: '9pt' } }, 'طُبع: ' + tshow(new Date().toISOString())))));
  if (rep.summary) pr.appendChild(h('div', { class: 'psum' }, rep.summary.map(([l, v]) => h('div', {}, l + ': ', v))));
  pr.appendChild(h('table', {}, h('thead', {}, h('tr', {}, rep.cols.map(c => h('th', {}, c.h)))), h('tbody', {}, rep.rows.map(r => h('tr', {}, r.map((v, i) => h('td', { style: rep.cols[i].n ? { textAlign: 'left' } : null }, typeof v === 'number' && rep.cols[i].n ? fm(v) : v))))), rep.foot ? h('tfoot', {}, h('tr', {}, rep.foot.map((v, i) => h('td', { style: rep.cols[i] && rep.cols[i].n ? { textAlign: 'left' } : null }, typeof v === 'number' ? fm(v) : v)))) : null));
  if (pdf) toast('من نافذة الطباعة اختار «Save as PDF / حفظ كملف PDF»', 'ok');
  setTimeout(() => window.print(), pdf ? 600 : 50);
}

// ================= PDF حقيقي (بيشتغل على الآيفون كتطبيق) =================
// بنرسم الصفحات على Canvas (المتصفح بيكتب العربي صح)، ونحطها في ملف PDF ونشاركه
const PW = 1240, PH = 1754, MG = 72, FONT = '"Segoe UI","Noto Naskh Arabic","Geeza Pro","Noto Sans Arabic",Tahoma,Arial,sans-serif';
function wrapText(ctx, text, maxW) { const out = []; String(text == null ? '' : text).split('\n').forEach((para, pi) => { const words = para.split(/\s+/).filter(Boolean); let line = ''; if (!words.length) { out.push({ t: '', sub: pi > 0 }); return; } for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { out.push({ t: line, sub: pi > 0 }); line = w; } else line = t; } out.push({ t: line, sub: pi > 0 }); }); return out; }
function renderDoc(doc) {
  const pages = []; let c, x, y; const W = PW - 2 * MG;
  const newPage = () => { c = document.createElement('canvas'); c.width = PW; c.height = PH; x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, PW, PH); x.textBaseline = 'top'; pages.push(c); y = MG; };
  const font = (sz, b) => { x.font = (b ? '700 ' : '400 ') + sz + 'px ' + FONT; };
  const txt = (t, px, py, align, sz, b, col, ltr) => { font(sz, b); x.fillStyle = col || '#111'; x.direction = ltr ? 'ltr' : 'rtl'; x.textAlign = align; x.fillText(t, px, py); };
  const st = D.settings || {};
  newPage();
  // الرأس
  txt(st.company || 'الورشة', PW - MG, y, 'right', 42, true); txt(doc.title || '', MG, y + 4, 'left', 34, true, '#1e1b4b');
  y += 56; const contact = [st.phone, st.address].filter(Boolean).join(' — '); if (contact) txt(contact, PW - MG, y, 'right', 22, false, '#444');
  if (doc.sub) txt(doc.sub, MG, y, 'left', 22, false, '#444');
  y += 36; x.fillStyle = '#4f46e5'; x.fillRect(MG, y, W, 4); y += 22;
  for (const line of doc.meta || []) { const b0 = line.startsWith('*'); txt(b0 ? line.slice(1) : line, PW - MG, y, 'right', 24, b0, '#111'); y += 36; }
  if ((doc.meta || []).length) y += 6;
  const ensure = (hgt, redraw) => { if (y + hgt > PH - MG - 50) { newPage(); if (redraw) redraw(); } };
  for (const b of doc.blocks || []) {
    if (b.type === 'title') { ensure(60); txt(b.text, PW - MG, y + 6, 'right', 26, true, '#1e1b4b'); y += 46; continue; }
    if (b.type === 'kv') { ensure(70); font(26, true); let px = PW - MG; x.fillStyle = '#f1f5ff'; x.fillRect(MG, y, W, 60); for (const [l, v] of b.items) { const t = l + ': ' + v; txt(t, px - 16, y + 16, 'right', 26, true, '#111'); font(26, true); px -= x.measureText(t).width + 60; } y += 78; continue; }
    if (b.type === 'text') { font(22); for (const ln of wrapText(x, b.text, W)) { ensure(34); txt(ln.t, PW - MG, y, 'right', 22, false, '#333'); y += 32; } y += 10; continue; }
    if (b.type === 'table') {
      const cols = b.cols; const numW = 165, fixed = cols.filter(k => k.n || k.w).reduce((a, k) => a + (k.w || numW), 0); const flex = cols.filter(k => !k.n && !k.w).length || 1; const fw = Math.max(120, (W - fixed) / flex);
      const widths = cols.map(k => k.w || (k.n ? numW : fw)); const sc = W / widths.reduce((a, v) => a + v, 0); for (let i = 0; i < widths.length; i++) widths[i] *= sc;
      const drawRow = (cells, opt) => {
        font(opt.sz || 22, opt.bold); const lines = cells.map((v, i) => cols[i].n ? [{ t: v === '' || v == null ? '' : (typeof v === 'number' ? fm(v) : String(v)) }] : wrapText(x, v, widths[i] - 24));
        const lh = (opt.sz || 22) + 12; const hgt = Math.max(...lines.map(l => l.length)) * lh + 18;
        ensure(hgt, opt.head ? null : drawHead);
        if (opt.bg) { x.fillStyle = opt.bg; x.fillRect(MG, y, W, hgt); }
        let rx = PW - MG; cells.forEach((v, i) => { const w = widths[i]; lines[i].forEach((ln, li) => { const yy = y + 9 + li * lh; if (cols[i].n) txt(ln.t, rx - w + 12, yy, 'left', opt.sz || 22, opt.bold, typeof v === 'number' && v < 0 ? '#b91c1c' : '#111', true); else txt(ln.t, rx - 12, yy, 'right', ln.sub ? (opt.sz || 22) - 3 : (opt.sz || 22), opt.bold && !ln.sub, ln.sub ? '#666' : '#111'); }); x.strokeStyle = '#d4d8e3'; x.lineWidth = 1.5; x.strokeRect(rx - w, y, w, hgt); rx -= w; });
        y += hgt;
      };
      const drawHead = () => drawRow(cols.map(k => k.h), { bold: true, bg: '#eef0fb', head: true, sz: 21 });
      ensure(120); drawHead(); b.rows.forEach(r => drawRow(r, {})); if (b.foot) drawRow(b.foot, { bold: true, bg: '#f5f7ff' }); y += 24; continue;
    }
  }
  if (doc.footer) { ensure(40); txt(doc.footer, PW - MG, y + 6, 'right', 18, false, '#777'); }
  pages.forEach((pg, i) => { x = pg.getContext('2d'); txt('صفحة ' + (i + 1) + ' من ' + pages.length + '   —   ' + tshow(new Date().toISOString()), PW / 2, PH - MG + 10, 'center', 18, false, '#888'); });
  return pages;
}
function pdfBlob(canvases) {
  const enc = new TextEncoder(); const parts = []; let len = 0; const offs = [];
  const push = v => { const b = typeof v === 'string' ? enc.encode(v) : v; parts.push(b); len += b.length; };
  const obj = (n, f) => { offs[n] = len; push(n + ' 0 obj\n'); f(); push('\nendobj\n'); };
  const N = canvases.length; push('%PDF-1.4\n');
  obj(1, () => push('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => push('<< /Type /Pages /Count ' + N + ' /Kids [' + canvases.map((_, i) => (3 + 3 * i) + ' 0 R').join(' ') + '] >>'));
  canvases.forEach((cv, i) => {
    const d = atob(cv.toDataURL('image/jpeg', 0.9).split(',')[1]); const jpg = new Uint8Array(d.length); for (let k = 0; k < d.length; k++) jpg[k] = d.charCodeAt(k);
    const cont = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
    obj(3 + 3 * i, () => push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ' + (5 + 3 * i) + ' 0 R >> >> /Contents ' + (4 + 3 * i) + ' 0 R >>'));
    obj(4 + 3 * i, () => push('<< /Length ' + cont.length + ' >>\nstream\n' + cont + '\nendstream'));
    obj(5 + 3 * i, () => { push('<< /Type /XObject /Subtype /Image /Width ' + cv.width + ' /Height ' + cv.height + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + jpg.length + ' >>\nstream\n'); push(jpg); push('\nendstream'); });
  });
  const total = 3 + 3 * N, xref = len; push('xref\n0 ' + total + '\n0000000000 65535 f \n'); for (let n = 1; n < total; n++) push(String(offs[n]).padStart(10, '0') + ' 00000 n \n');
  push('trailer\n<< /Size ' + total + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF');
  return new Blob(parts, { type: 'application/pdf' });
}
// بيعمل الملف ويفتح قايمة المشاركة (واتساب / طباعة / حفظ). لو الجهاز مش بيدعم المشاركة بينزّل الملف
async function sharePdf(doc, name) {
  let blob; try { blob = pdfBlob(renderDoc(doc)); } catch (e) { toast('مقدرتش أعمل الملف: ' + e.message, 'err'); return; }
  window.__lastPdf = blob; const file = new File([blob], name, { type: 'application/pdf' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: doc.title }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  download(name, blob); toast('اتنزل ملف PDF', 'ok');
}
const docFromRep = rep => ({ title: rep.title, sub: rep.sub, meta: [], blocks: [rep.summary ? { type: 'kv', items: rep.summary } : null, { type: 'table', cols: rep.cols, rows: rep.rows, foot: rep.foot }].filter(Boolean) });
const iosApp = () => isIOS && standalone();
const repXlsx = rep => xlsx(rep.title, [rep.cols.map(c => c.h)].concat(rep.rows.map(r => r.map((v, i) => typeof v === 'number' && rep.cols[i].n ? v / 100 : v))).concat(rep.foot ? [rep.foot.map(v => typeof v === 'number' ? v / 100 : v)] : []), rep.file);
const repBtns = repFn => h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => { const r = repFn(); if (iosApp()) sharePdf(docFromRep(r), (r.file || 'report') + '.pdf'); else printReport(r); } }, ic('print'), 'طباعة'), h('button', { class: 'btn sm', onclick: () => { const r = repFn(); sharePdf(docFromRep(r), (r.file || 'report') + '-' + today() + '.pdf'); } }, 'PDF'), h('button', { class: 'btn sm', onclick: () => repXlsx(repFn()) }, ic('xls'), 'Excel'));


// ================= الفواتير والواتساب =================
P.wa = 'M3 21l1.65-4.8A8.5 8.5 0 1 1 7.8 19.6zM8.8 8.2c.2-.5.5-.5.8-.5h.5c.2 0 .4 0 .6.5l.7 1.6c.1.2.1.4 0 .6l-.5.7c-.1.2-.1.3 0 .5.6 1 1.4 1.8 2.4 2.4.2.1.4.1.5 0l.7-.6c.2-.2.4-.2.6-.1l1.6.8c.3.1.4.3.4.5 0 .4-.2 1.2-.8 1.6-.6.4-1.4.5-2.3.2a10 10 0 0 1-5.4-5c-.5-1-.4-2.1.2-3z';
const waPhone = ph => { let d = digits(ph); if (!d) return ''; if (d.startsWith('00')) d = d.slice(2); if (d.startsWith('+')) d = d.slice(1); if (/^01\d{9}$/.test(d)) d = '2' + d; else if (/^1\d{9}$/.test(d)) d = '20' + d; return d; };
function openWa(phone, text) { const n = waPhone(phone); const url = 'https://wa.me/' + n + '?text=' + encodeURIComponent(text); const w = window.open(url, '_blank'); if (!w) location.href = url; }
const LINE = '━━━━━━━━━━━━';
const payLabel = p => (p.box && boxName(p.box)) || (p.method === 'transfer' ? 'تحويل' : 'كاش');
function opPayments(o) {   // الدفعات اللي على العملية بتواريخها + اللي اتخصم من دفعات الحساب
  const linked = D.payments.filter(p => !p.deleted && p.op === o.id).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const v = OPV.get(o.id) || { paid: 0, rem: o.total }; const lsum = linked.reduce((a, p) => a + p.amount, 0);
  return { linked, fromAcc: Math.max(0, v.paid - lsum), paid: v.paid, rem: v.rem };
}
function invoiceText(o) {
  const c = CUST.get(o.customer); const st = D.settings || {}; const x = opPayments(o);
  const IN = oDir(o) === 'in';
  const L = ['*' + (st.company || 'الورشة') + '*', (IN ? 'استلام منك رقم ' : 'فاتورة رقم ') + o.no + ' — بتاريخ ' + dshow(o.date) + (o.acct ? ' — حساب ' + acctName(o.acct) : ''), 'العميل: ' + c.name, LINE];
  o.items.forEach(i => { L.push('• ' + dshow(i.date || o.date) + ' — ' + i.desc + (i.qty !== 1 ? ' (' + i.qty + ' × ' + fm(i.price) + ')' : '') + ' = ' + fm(i.total)); if (i.note) L.push('   📝 ' + i.note); });
  L.push(LINE, '*الإجمالي: ' + fm(o.total) + ' ج.م*');
  if (x.linked.length || x.fromAcc) { L.push((IN ? 'دفعنالك: ' : 'المدفوع: ') + fm(x.paid)); x.linked.forEach(p => L.push('   ' + dshow(p.date) + ' : ' + fm(p.amount) + ' (' + payLabel(p) + ')')); if (x.fromAcc) L.push('   من دفعات على الحساب: ' + fm(x.fromAcc)); }
  L.push(x.rem > 0 ? (IN ? '*الباقي ليك: ' : '*الباقي: ') + fm(x.rem) + ' ج.م*' : '*الفاتورة مدفوعة بالكامل ✅*');
  if (o.notes) L.push('ملاحظات: ' + o.notes);
  const s = stat(c.id, o.acct || 0); if (!IN && s.bal !== x.rem && s.bal > 0) L.push(LINE, 'إجمالي الباقي على حسابك' + (o.acct ? ' (' + acctName(o.acct) + ')' : '') + ': ' + fm(s.bal) + ' ج.م');
  if (st.phone) L.push('', 'للاستفسار: ' + st.phone);
  return L.join('\n');
}
function statementText(cid, acct) {
  acct = acct || 0; const c = CUST.get(cid); const s = stat(cid, acct); const st = D.settings || {}; const multi = isMulti(cid) || acct !== 0;
  const L = ['*' + (st.company || 'الورشة') + '*', '*كشف حساب: ' + c.name + (multi ? ' — ' + acctName(acct) : '') + '*', 'حتى ' + dshow(today()), LINE];
  const outs = s.ops.filter(o => oDir(o) === 'out'), ins = s.ops.filter(o => oDir(o) === 'in'), pin = s.pays.filter(p => pDir(p) === 'in'), pout = s.pays.filter(p => pDir(p) === 'out');
  const opLines = list => { if (!list.length) L.push('لا يوجد'); list.forEach(o => { L.push('*' + dshow(o.date) + '* — عملية ' + o.no + ' = ' + fm(o.total)); o.items.forEach(i => { L.push('   • ' + ((i.date && i.date !== o.date) ? dshow(i.date) + ' — ' : '') + i.desc + (i.qty !== 1 ? ' ×' + i.qty : '') + ' : ' + fm(i.total)); if (i.note) L.push('      📝 ' + i.note); }); }); };
  const payLines = list => { if (!list.length) L.push('لا يوجد'); list.forEach(p => L.push('*' + dshow(p.date) + '* — ' + fm(p.amount) + ' (' + payLabel(p) + ')' + (p.notes ? ' — ' + p.notes : ''))); };
  if (!multi) { L.push('🔧 الشغل والحاجات اللي اتاخدت:'); opLines(outs); L.push(LINE, '💵 الدفعات:'); payLines(pin); L.push(LINE, 'إجمالي الشغل: ' + fm(s.work) + ' ج.م', 'إجمالي المدفوع: ' + fm(s.paid) + ' ج.م'); }
  else {
    if (outs.length) { L.push('🔧 اللي أخدته مننا:'); opLines(outs); L.push(LINE); }
    if (ins.length) { L.push('📦 اللي أخدناه منك:'); opLines(ins); L.push(LINE); }
    if (pin.length) { L.push('💵 دفعات منك:'); payLines(pin); L.push(LINE); }
    if (pout.length) { L.push('💸 دفعات مننا ليك:'); payLines(pout); L.push(LINE); }
    if (s.work) L.push('اللي أخدته مننا: ' + fm(s.work) + ' ج.م'); if (s.took) L.push('اللي أخدناه منك: ' + fm(s.took) + ' ج.م'); if (s.paid) L.push('دفعت لنا: ' + fm(s.paid) + ' ج.م'); if (s.paidOut) L.push('دفعنالك: ' + fm(s.paidOut) + ' ج.م');
  }
  L.push(s.bal > 0 ? '*الباقي عليك: ' + fm(s.bal) + ' ج.م*' : s.bal < 0 ? '*ليك عندنا: ' + fm(-s.bal) + ' ج.م*' : '*الحساب خالص ✅*');
  if (st.phone) L.push('', 'للاستفسار: ' + st.phone);
  return L.join('\n');
}
function printInvoice(o, pdf) {
  const c = CUST.get(o.customer); const st = D.settings || {}; const x = opPayments(o); const pr = $('#print'); pr.innerHTML = '';
  pr.appendChild(h('div', { class: 'ph' }, h('div', {}, h('h1', {}, st.company || 'الورشة'), h('div', {}, [st.phone, st.address].filter(Boolean).join(' — '))), h('div', { style: { textAlign: 'left' } }, h('h2', {}, 'فاتورة رقم ' + o.no), h('div', {}, 'التاريخ: ' + dshow(o.date)))));
  pr.appendChild(h('div', { style: { margin: '8px 0 12px' } }, h('b', {}, 'العميل: ' + c.name), c.phone ? '   —   ' + c.phone : '', c.address ? h('div', {}, c.address) : null));
  pr.appendChild(h('table', {}, h('thead', {}, h('tr', {}, ['التاريخ', 'البيان', 'العدد', 'السعر', 'الإجمالي'].map(t => h('th', {}, t)))), h('tbody', {}, o.items.map(i => h('tr', {}, h('td', {}, dshow(i.date || o.date)), h('td', {}, i.desc, i.note ? h('div', { style: { fontSize: '9pt', color: '#555' } }, 'ملاحظات: ' + i.note) : null), h('td', { style: { textAlign: 'left' } }, String(i.qty)), h('td', { style: { textAlign: 'left' } }, fm(i.price)), h('td', { style: { textAlign: 'left' } }, fm(i.total))))), h('tfoot', {}, h('tr', {}, h('td', { colspan: 4 }, 'الإجمالي'), h('td', { style: { textAlign: 'left' } }, fm(o.total))))));
  if (x.linked.length || x.fromAcc) pr.appendChild(h('div', { style: { marginTop: '14px' } }, h('b', {}, 'الدفعات'), h('table', { style: { marginTop: '6px' } }, h('thead', {}, h('tr', {}, ['التاريخ', 'طريقة الدفع', 'المبلغ'].map(t => h('th', {}, t)))), h('tbody', {}, x.linked.map(p => h('tr', {}, h('td', {}, dshow(p.date)), h('td', {}, payLabel(p) + (p.notes ? ' — ' + p.notes : '')), h('td', { style: { textAlign: 'left' } }, fm(p.amount)))), x.fromAcc ? h('tr', {}, h('td', {}, '—'), h('td', {}, 'من دفعات على الحساب'), h('td', { style: { textAlign: 'left' } }, fm(x.fromAcc))) : null))));
  pr.appendChild(h('div', { class: 'psum', style: { marginTop: '14px', fontSize: '14pt' } }, h('div', {}, 'الإجمالي: ' + fm(o.total)), h('div', {}, 'المدفوع: ' + fm(x.paid)), h('div', {}, 'الباقي: ' + fm(x.rem))));
  if (o.notes) pr.appendChild(h('p', {}, 'ملاحظات: ' + o.notes));
  pr.appendChild(h('p', { style: { fontSize: '9pt', marginTop: '18px' } }, 'سجّلها ' + uname(o.created_by) + ' في ' + tshow(o.created_at) + ' — طُبعت ' + tshow(new Date().toISOString())));
  if (pdf) toast('من نافذة الطباعة اختار «حفظ كملف PDF»', 'ok'); setTimeout(() => window.print(), pdf ? 600 : 50);
}
const waPrev = txt => h('div', { class: 'wa-prev' }, txt.split('\n').map(line => h('div', {}, line.split(/(\*[^*\n]+\*)/).map(part => /^\*[^*]+\*$/.test(part) ? h('b', {}, part.slice(1, -1)) : part), line ? null : '\u00a0')));
function invoiceDoc(o) {
  const c = CUST.get(o.customer); const x = opPayments(o); const IN = oDir(o) === 'in';
  const blocks = [{ type: 'table', cols: [{ h: 'التاريخ', w: 150 }, { h: 'البيان' }, { h: 'العدد', n: 1, w: 100 }, { h: 'السعر', n: 1 }, { h: 'الإجمالي', n: 1 }], rows: o.items.map(i => [dshow(i.date || o.date), i.desc + (i.note ? '\nملاحظات: ' + i.note : ''), String(i.qty), i.price, i.total]), foot: ['', 'الإجمالي', '', '', o.total] }];
  if (x.linked.length || x.fromAcc) blocks.push({ type: 'title', text: IN ? 'الدفعات مننا' : 'الدفعات' }, { type: 'table', cols: [{ h: 'التاريخ', w: 170 }, { h: 'طريقة الدفع' }, { h: 'المبلغ', n: 1 }], rows: x.linked.map(p => [dshow(p.date), payLabel(p) + (p.notes ? ' — ' + p.notes : ''), p.amount]).concat(x.fromAcc ? [['—', 'من دفعات على الحساب', x.fromAcc]] : []) });
  blocks.push({ type: 'kv', items: [['الإجمالي', fm(o.total)], [IN ? 'دفعنا' : 'المدفوع', fm(x.paid)], [IN ? 'الباقي لك' : 'الباقي', fm(x.rem)]] });
  if (o.notes) blocks.push({ type: 'text', text: 'ملاحظات: ' + o.notes });
  return { title: (IN ? 'استلام رقم ' : 'فاتورة رقم ') + o.no, sub: 'التاريخ: ' + dshow(o.date) + (o.acct ? ' — حساب ' + acctName(o.acct) : ''), meta: ['*العميل: ' + c.name + (c.phone ? '   —   ' + c.phone : ''), c.address ? c.address : null].filter(Boolean), blocks, footer: 'سجّلها ' + uname(o.created_by) + ' في ' + tshow(o.created_at) };
}
function invoiceDlg(o) {
  const c = CUST.get(o.customer); const txt = invoiceText(o); const fname = 'invoice-' + o.no + '.pdf';
  const m = modal({ title: 'فاتورة رقم ' + o.no, body: [waPrev(txt), h('p', { class: 'small mut' }, '«ملف PDF» بيعمل الفاتورة ملف وتقدر تبعته على الواتساب أو تطبعه أو تحفظه.'), c.phone ? null : h('p', { class: 'small mut' }, 'العميل مالوش رقم متسجل، الواتساب هيفتح وتختار انت الشخص.')],
    foot: [h('button', { class: 'btn wa big', onclick: () => { openWa(c.phone, txt); m.close(); } }, ic('wa'), 'رسالة واتساب'), h('button', { class: 'btn pri big', onclick: () => sharePdf(invoiceDoc(o), fname) }, ic('xls'), 'ملف PDF'), iosApp() ? null : h('button', { class: 'btn', onclick: () => { m.close(); printInvoice(o); } }, ic('print'), 'طباعة')] });
}
function statementWaDlg(cid, acct) {
  const c = CUST.get(cid); const txt = statementText(cid, acct);
  const m = modal({ title: 'كشف حساب ' + c.name + (acct ? ' — ' + acctName(acct) : ''), body: [waPrev(txt), c.phone ? null : h('p', { class: 'small mut' }, 'العميل مالوش رقم متسجل، الواتساب هيفتح وتختار انت الشخص.')],
    foot: [h('button', { class: 'btn wa big', onclick: () => { openWa(c.phone, txt); m.close(); } }, ic('wa'), 'رسالة واتساب'), h('button', { class: 'btn pri big', onclick: () => { const r = stmtRep(cid, acct || 0, '', ''); const d = docFromRep(r); d.meta = ['*العميل: ' + c.name + (c.phone ? '   —   ' + c.phone : '')]; sharePdf(d, 'statement-' + cid + (acct ? '-' + acct : '') + '.pdf'); } }, ic('xls'), 'ملف PDF'), h('button', { class: 'btn', onclick: async () => { try { await navigator.clipboard.writeText(txt); toast('اتنسخ', 'ok'); } catch (e) { toast('مقدرتش أنسخ', 'err'); } } }, 'نسخ النص')] });
}
// ================= النوافذ: عميل / عملية / دفعة =================
function customerDlg(c, after, preset) {
  const name = inp({ value: c ? c.name : (preset || ''), placeholder: 'مثال: أحمد محمد' }), phone = inp({ value: c ? c.phone : '', inputmode: 'tel', placeholder: '01xxxxxxxxx' }), addr = inp({ value: c ? c.address : '' }), notes = h('textarea', { value: c ? c.notes : '' });
  const m = modal({ title: c ? 'تعديل بيانات العميل' : 'عميل جديد', body: h('div', { class: 'fg' }, fld('اسم العميل', name, { full: true }), fld('رقم الهاتف', phone, { hint: '(اختياري)' }), fld('العنوان', addr, { hint: '(اختياري)' }), fld('ملاحظات', notes, { full: true, hint: '(اختياري)' })),
    foot: [busyBtn(c ? 'حفظ التعديل' : 'إضافة العميل', 'pri big', async () => {
      if (!name.value.trim()) throw new Error('اكتب اسم العميل');
      const ph = digits(phone.value); if (ph && !c) { const dup = [...CUST.values()].find(x => digits(x.phone) === ph); if (dup && !(await confirmDlg('الرقم ده مسجل للعميل «' + dup.name + '». تضيف عميل جديد برضه؟', 'أيوه، أضف'))) return; }
      const body = { name: name.value, phone: phone.value, address: addr.value, notes: notes.value };
      const r = c ? await api('PUT', '/api/customers/' + c.id, body) : await api('POST', '/api/customers', body);
      m.close(); toast(c ? 'تم حفظ التعديل' : 'تم إضافة العميل', 'ok'); await load(); if (after) after(r.id); else if (!c) go('#/c/' + r.id); else render();
    }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
}
// اختيار عميل بالكتابة (أو إنشاء جديد بنفس الاسم)
function custPicker() {
  const lbl = c => c.name + (c.phone ? ' — ' + c.phone : '');
  const list = h('datalist', { id: 'cl' + Math.random().toString(36).slice(2) }, [...CUST.values()].map(c => h('option', { value: lbl(c) })));
  const i = inp({ list: list.id, placeholder: 'اكتب اسم العميل أو رقمه…' }); const hint = h('div', { class: 'small mut' }); const sug = h('div', { class: 'row', style: { gap: '6px', marginTop: '6px' } });
  // بيختار عميل موجود بس لو الاسم مطابق بالظبط (أو اخترته من الاقتراحات)، غير كده بيبقى عميل جديد
  const find = () => { const v = i.value.trim(); if (!v) return null; return [...CUST.values()].find(c => lbl(c) === v || norm(c.name).trim() === norm(v).trim() || (c.phone && digits(c.phone) === digits(v))) || null; };
  const upd = () => { const c = find(); const v = i.value.trim(); sug.innerHTML = '';
    hint.textContent = !v ? '' : c ? '✔ ' + c.name + ' — ' + (custDue(c.id) > 0 ? 'عليه ' + fm(custDue(c.id)) : 'مفيش عليه حاجة') : '＋ هيتضاف عميل جديد باسم «' + v + '»'; hint.style.color = c ? 'var(--ok)' : 'var(--pri)';
    if (v && !c) [...CUST.values()].filter(x => match(v, x.name, x.phone)).slice(0, 4).forEach(x => sug.appendChild(h('button', { class: 'btn sm', type: 'button', onclick: () => { i.value = lbl(x); upd(); i.dispatchEvent(new Event('change')); } }, 'تقصد: ' + x.name + '؟'))); };
  i.addEventListener('input', upd);
  return { el: h('div', {}, i, list, hint, sug), input: i, find, async get() { const c = find(); if (c) return c.id; const v = i.value.trim(); if (!v) throw new Error('اختار العميل'); const r = await api('POST', '/api/customers', { name: v }); return r.id; }, newName() { return find() ? null : i.value.trim(); } };
}
const acctOpts = (cur) => [h('option', { value: '0' }, 'الشغل')].concat([...ATYPES.values()].filter(t => t.active !== false || t.id === cur).map(t => h('option', { value: String(t.id) }, t.name)));
function opDlg(cid, op, opts) {
  opts = opts || {}; const gen = !!(op ? ((op.acct || 0) || oDir(op) === 'in' || isMulti(op.customer)) : (opts.gen || (cid && isMulti(cid))));
  const acctSel = h('select', {}, acctOpts(op ? op.acct || 0 : opts.acct || 0)); acctSel.value = String(op ? op.acct || 0 : opts.acct || 0);
  const dirSel = h('select', {}, h('option', { value: 'out' }, 'هو أخد مني (عليه)'), h('option', { value: 'in' }, 'أنا أخدت منه (ليه)')); dirSel.value = op ? oDir(op) : (opts.dir || 'out');
  const paidLbl = h('span', { class: 'mut small' }, 'دفع كام دلوقتي؟ (اختياري)'); dirSel.addEventListener('change', () => { paidLbl.textContent = dirSel.value === 'in' ? 'دفعتله كام دلوقتي؟ (اختياري)' : 'دفع كام دلوقتي؟ (اختياري)'; });
  if (dirSel.value === 'in') paidLbl.textContent = 'دفعتله كام دلوقتي؟ (اختياري)';
  const pick = !cid && !op ? custPicker() : null; const c = CUST.get(op ? op.customer : cid);
  const rowsBox = h('div', { class: 'irows' }); const totEl = h('b', {}, '0'); const remEl = h('b', {}, '0');
  const date = dateInp({ value: op ? op.date : today() }); const notes = h('textarea', { value: op ? op.notes : '', placeholder: 'اختياري' });
  const paid = moneyInp(''); const opBox = !op && BOXES().length ? boxSel(null, true) : null; if (opBox) opBox.style.marginTop = '6px'; const reason = inp({ placeholder: 'اختياري — مثال: السعر اتكتب غلط' });
  const lp = op ? D.payments.filter(p => !p.deleted && p.op === op.id).reduce((a, p) => a + p.amount, 0) : 0;
  const rows = [];
  const recalc = () => { let t = 0; for (const r of rows) { const q = Number(digits(r.q.value) || 1), pr = toP(r.p.value) || 0; const lt = isFinite(q) && q > 0 ? Math.round(q * pr) : 0; r.t.textContent = fm(lt); t += lt; } totEl.textContent = fm(t); const pd = op ? lp : (toP(paid.value) || 0); remEl.textContent = fm(t - pd); remEl.style.color = t - pd > 0 ? 'var(--bad)' : 'var(--ok)'; };
  const addRow = (it, focus) => {
    const idate = it && it.date ? it.date : date.value || today();
    const r = { touched: !!(it && it.date && op && it.date !== op.date), dt: dateInp({ value: idate }), nt: inp({ placeholder: 'ملاحظات البند (اختياري)', value: it ? it.note || '' : '', class: 'inote' }), d: inp({ placeholder: 'البيان — مثال: شد شاسيه', value: it ? it.desc : '' }), q: inp({ inputmode: 'decimal', value: it ? String(it.qty) : '1', class: 'q' }), p: moneyInp(it ? it.price : '', { class: 'p' }), t: h('span', { class: 'num t' }, '0') };
    const del = h('button', { class: 'btn sm ghost', type: 'button', title: 'حذف البند', 'aria-label': 'حذف البند', onclick: () => { if (rows.length === 1) { r.d.value = ''; r.p.value = ''; r.q.value = '1'; } else { rows.splice(rows.indexOf(r), 1); r.el.remove(); } recalc(); } }, '✕');
    r.dt.addEventListener('input', () => { r.touched = true; }, true); r.dt.addEventListener('change', () => { r.touched = true; });
    r.el = h('div', { class: 'irow' }, h('div', { class: 'id' }, r.d), h('div', { class: 'iq' }, h('small', { class: 'mut' }, 'العدد'), r.q), h('div', { class: 'ip' }, h('small', { class: 'mut' }, 'السعر'), r.p), h('div', { class: 'it2' }, h('small', { class: 'mut' }, 'الإجمالي'), r.t), del, h('div', { class: 'inn' }, h('div', { class: 'int' }, h('small', { class: 'mut' }, 'ملاحظات البند'), r.nt), h('div', { class: 'idt' }, h('small', { class: 'mut' }, 'تاريخ البند'), r.dt)));
    [r.q, r.p].forEach(x => x.addEventListener('input', recalc));
    r.p.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (rows[rows.length - 1] === r) addRow(null, true); else rows[rows.indexOf(r) + 1].d.focus(); } });
    rows.push(r); rowsBox.appendChild(r.el); if (focus) r.d.focus(); recalc();
  };
  (op ? op.items : [null]).forEach(it => addRow(it)); paid.addEventListener('input', recalc);
  // تاريخ الفاتورة بيمشي على البنود اللي ماتغيرش تاريخها
  let lastDate = date.value; const syncDates = () => { const v = date.value; if (!v) return; for (const r of rows) if (!r.touched && (r.dt.value === lastDate || !r.dt.value)) r.dt.value = v; lastDate = v; }; date.addEventListener('change', syncDates); date.querySelector('input').addEventListener('input', syncDates);
  const body = h('div', {},
    pick ? fld('العميل', pick.el) : h('div', { class: 'row', style: { marginBottom: '10px' } }, h('span', { class: 'mut' }, 'العميل:'), h('b', {}, c ? c.name : '')),
    h('div', { class: 'fg', style: { marginTop: '10px' } }, fld('التاريخ', date, { hint: op ? '' : '(تقدر تختار تاريخ قديم)' }), gen ? fld('الحساب', acctSel) : null, gen ? fld('مين أخد من مين؟', dirSel, { full: true }) : null),
    h('h4', { style: { margin: '16px 0 6px' } }, 'البنود — اكتب كل حاجة عملها أو أخدها'),
    rowsBox, h('button', { class: 'btn sm', type: 'button', style: { marginTop: '6px' }, onclick: () => addRow(null, true) }, ic('plus'), 'إضافة بند'),
    h('div', { class: 'totbox' }, h('div', {}, h('span', { class: 'mut small' }, 'إجمالي العملية'), totEl), op ? h('div', {}, h('span', { class: 'mut small' }, 'مدفوع عليها'), h('b', {}, fm(lp))) : h('div', {}, paidLbl, paid, opBox), h('div', {}, h('span', { class: 'mut small' }, 'الباقي'), remEl)),
    h('div', { class: 'fg', style: { marginTop: '12px' } }, fld('ملاحظات', notes, { full: true }), op ? fld('سبب التعديل', reason, { full: true }) : null));
  const m = modal({ title: op ? 'تعديل العملية رقم ' + op.no : 'عملية جديدة', wide: true, body,
    foot: [busyBtn(op ? 'حفظ التعديل' : 'حفظ العملية', 'pri big', async () => {
      if (!date.value) throw new Error('اكتب تاريخ العملية صح (يوم/شهر/سنة)'); if (rows.some(r => r.dt.querySelector('input').value && !r.dt.isValid())) throw new Error('في تاريخ بند مكتوب غلط (اكتبه يوم/شهر/سنة)');
      const items = rows.map(r => ({ desc: r.d.value.trim(), qty: digits(r.q.value) || 1, price: toP(r.p.value), date: r.dt.value || date.value, note: r.nt.value.trim() })).filter(i => i.desc || i.price);
      if (items.some(i => Number.isNaN(i.price))) throw new Error('في سعر مكتوب غلط'); if (!items.length) throw new Error('اكتب بند واحد على الأقل');
      const pd = toP(paid.value); if (Number.isNaN(pd)) throw new Error('المبلغ المدفوع غير صحيح');
      const payload = { date: date.value, items, notes: notes.value }; if (gen) { payload.acct = Number(acctSel.value); payload.dir = dirSel.value; }
      let id = cid;
      if (op) await api('PUT', '/api/ops/' + op.id, Object.assign(payload, { reason: reason.value }));
      else { if (pick) { const ex = pick.find(); if (!ex && !pick.newName()) throw new Error('اختار العميل أو اكتب اسمه'); id = ex ? ex.id : null; if (!ex) payload.new_customer = pick.newName(); } const r = await api('POST', '/api/ops', Object.assign(payload, { customer: id, paid: pd || 0 }, opBox && pd ? { box: opBox.value ? Number(opBox.value) : null } : {})); id = r.customer || id; toast('تم حفظ العملية رقم ' + r.no, 'ok'); }
      m.close(); if (op) toast('تم حفظ التعديل', 'ok'); if (gen && cid) cAcct = { cid, a: Number(acctSel.value) }; await load(); if (!op && pick) go('#/c/' + id); else render();
    }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
}
function payDlg(cid, pay, opId, opts) {
  opts = opts || {}; const opx = opId ? D.ops.find(o => o.id === opId) : null;
  const gen = !!(pay ? ((pay.acct || 0) || pDir(pay) === 'out' || isMulti(pay.customer)) : (opts.gen || (cid && isMulti(cid)) || (opx && ((opx.acct || 0) || oDir(opx) === 'in'))));
  const a0 = pay ? pay.acct || 0 : opx ? opx.acct || 0 : opts.acct || 0;
  const acctSel = h('select', {}, acctOpts(a0)); acctSel.value = String(a0);
  const dirSel = h('select', {}, h('option', { value: 'in' }, 'هو دفع لي'), h('option', { value: 'out' }, 'أنا دفعت له')); dirSel.value = pay ? pDir(pay) : opx ? (oDir(opx) === 'in' ? 'out' : 'in') : (opts.dir || 'in');
  const pick = !cid && !pay ? custPicker() : null; const c = CUST.get(pay ? pay.customer : cid);
  const amount = moneyInp(pay ? pay.amount : ''); const date = dateInp({ value: pay ? pay.date : today() }); const notes = inp({ value: pay ? pay.notes : '', placeholder: 'اختياري' });
  const method = h('select', {}, h('option', { value: 'cash' }, 'كاش'), h('option', { value: 'transfer' }, 'تحويل (بنك / محفظة)')); method.value = pay ? pay.method || 'cash' : 'cash';
  const useBox = BOXES().length > 0; const bxSel = useBox ? boxSel(pay ? (pay.box || '') : null, true) : null;
  const opSel = h('select'); const balEl = h('div', { class: 'small' }); const reason = inp({ placeholder: 'اختياري' }); let curId = c ? c.id : null;
  const fill = id => {
    curId = id; opSel.innerHTML = ''; opSel.appendChild(h('option', { value: '' }, 'على الحساب (يتخصم من الأقدم تلقائيًا)'));
    if (!id) { balEl.textContent = ''; return; } const s = stat(id, Number(acctSel.value)); const wantOp = dirSel.value === 'out' ? 'in' : 'out';
    for (const o of s.ops) { if (oDir(o) !== wantOp) continue; const v = OPV.get(o.id); const own = pay && pay.op === o.id ? pay.amount : 0; if (v.rem + own > 0 || o.id === opId) opSel.appendChild(h('option', { value: o.id }, 'عملية ' + o.no + ' — ' + dshow(o.date) + ' — باقي ' + fm(v.rem + own))); }
    opSel.value = pay ? (pay.op || '') : (opId || ''); if (opSel.value === '' && opSel.selectedIndex < 0) opSel.value = ''; balEl.innerHTML = ''; balEl.appendChild(h('span', {}, (gen ? 'حساب ' + acctName(Number(acctSel.value)) + ': ' : 'الحساب الحالي: '), balBadge(s.bal)));
  };
  if (pick) { const f2 = () => { const cc = pick.find(); fill(cc ? cc.id : null); }; pick.input.addEventListener('input', f2); pick.input.addEventListener('change', f2); }
  fill(c ? c.id : null); acctSel.addEventListener('change', () => fill(curId)); dirSel.addEventListener('change', () => fill(curId));
  const allBtn = h('button', { class: 'btn sm', type: 'button', onclick: () => { const id = curId; if (!id) return toast('اختار العميل الأول', 'err'); const v = opSel.value ? OPV.get(Number(opSel.value)).rem + (pay && pay.op === Number(opSel.value) ? pay.amount : 0) : (dirSel.value === 'out' ? -stat(id, Number(acctSel.value)).bal - (pay ? pay.amount : 0) : stat(id, Number(acctSel.value)).bal + (pay ? pay.amount : 0)); amount.value = v > 0 ? String(v / 100) : ''; } }, 'كل الباقي');
  const body = h('div', { class: 'fg' }, pick ? h('div', { class: 'full' }, fld('العميل', pick.el), balEl) : h('div', { class: 'full' }, h('b', {}, c.name), balEl),
    fld('المبلغ المدفوع', h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, amount, allBtn)), fld('التاريخ', date),
    gen ? fld('الحساب', acctSel) : null, gen ? fld('مين دفع لمين؟', dirSel) : null, fld('الدفعة دي على', opSel, { full: true }), useBox ? fld('الفلوس اتحطت في / اتدفعت من', bxSel) : fld('طريقة الدفع', method), fld('ملاحظات', notes), pay ? fld('سبب التعديل', reason, { full: true }) : null);
  const m = modal({ title: pay ? 'تعديل الدفعة رقم ' + pay.no : 'تسجيل دفعة', body,
    foot: [busyBtn(pay ? 'حفظ التعديل' : 'تسجيل الدفعة', 'ok big', async () => {
      if (!date.value) throw new Error('اكتب التاريخ صح (يوم/شهر/سنة)'); const a = toP(amount.value); if (!a) throw new Error('اكتب المبلغ'); if (Number.isNaN(a)) throw new Error('المبلغ غير صحيح');
      const payload = { amount: a, date: date.value, op: opSel.value ? Number(opSel.value) : null, method: method.value, notes: notes.value }; if (useBox) { payload.box = bxSel.value ? Number(bxSel.value) : null; delete payload.method; } if (gen) { payload.acct = Number(acctSel.value); payload.dir = dirSel.value; }
      let id = cid; if (pay) await api('PUT', '/api/payments/' + pay.id, Object.assign(payload, { reason: reason.value })); else { if (pick) id = await pick.get(); await api('POST', '/api/payments', Object.assign(payload, { customer: id })); }
      m.close(); toast(pay ? 'تم حفظ التعديل' : 'تم تسجيل الدفعة', 'ok'); if (gen && cid) cAcct = { cid, a: Number(acctSel.value) }; await load(); if (pick) go('#/c/' + id); else render();
    }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
}
async function delOp(o) { const r = await reasonDlg('حذف العملية رقم ' + o.no, 'العملية هتتشال من حساب العميل (' + fm(o.total) + ')، والحذف بيتسجل في سجل التعديلات باسمك.'); if (!r) return; try { await api('POST', '/api/ops/' + o.id + '/delete', { reason: r }); toast('تم الحذف', 'ok'); await load(); render(); } catch (e) { toast(e.message, 'err'); } }
async function delPay(p) { const r = await reasonDlg('حذف الدفعة رقم ' + p.no, 'المبلغ (' + fm(p.amount) + ') هيرجع على حساب العميل، والحذف بيتسجل في سجل التعديلات.'); if (!r) return; try { await api('POST', '/api/payments/' + p.id + '/delete', { reason: r }); toast('تم الحذف', 'ok'); await load(); render(); } catch (e) { toast(e.message, 'err'); } }
function newChooser() { const m = modal({ title: 'تسجيل جديد', body: h('div', { class: 'grid', style: { gap: '10px' } }, h('button', { class: 'btn pri big', onclick: () => { m.close(); opDlg(); } }, ic('work'), 'عملية جديدة (شغل / حاجة أخدها)'), h('button', { class: 'btn ok big', onclick: () => { m.close(); payDlg(); } }, ic('pay'), 'دفعة من عميل'), h('button', { class: 'btn big', onclick: () => { m.close(); customerDlg(); } }, ic('users'), 'عميل جديد')) }); }

// ================= الصفحات =================
const kpi = (label, val, sub, tone, icon, act, hint) => h(act ? 'button' : 'div', { class: 'card kpi t-' + tone + (act ? ' act' : ''), type: act ? 'button' : null, onclick: act || null, title: hint || null }, h('div', { class: 'ic' }, ic(icon)), h('div', { class: 'l' }, label), h('div', { class: 'v' }, val), sub ? h('div', { class: 's' }, sub) : null, act ? h('span', { class: 'go' }, (hint || 'عرض') + ' ←') : null);
function chartData() {
  const now = today(); const ms = []; let y = +now.slice(0, 4), mo = +now.slice(5, 7); for (let i = 0; i < 6; i++) { ms.unshift(y + '-' + String(mo).padStart(2, '0')); mo--; if (!mo) { mo = 12; y--; } }
  const w = new Map(ms.map(m => [m, 0])), p = new Map(ms.map(m => [m, 0]));
  // كل البنود بتاريخها (زي كشف الحساب)، وكل الحسابات. «أنا أخدت منه» و«أنا دفعتله» مش شغل ولا تحصيل
  for (const m of ACC.values()) for (const x of m.values()) { for (const o of x.ops) { if (oDir(o) === 'in') continue; for (const it of o.items) { const k = (it.date || o.date).slice(0, 7); if (w.has(k)) w.set(k, w.get(k) + it.total); } } for (const y2 of x.pays) { if (pDir(y2) === 'out') continue; const k = y2.date.slice(0, 7); if (p.has(k)) p.set(k, p.get(k) + y2.amount); } }
  return { ms, w, p };
}
function chart6() {
  const { ms, w, p } = chartData();
  const mx = Math.max(1, ...w.values(), ...p.values()); const sm = innerWidth < 600; const W = sm ? 420 : 900, Hh = sm ? 220 : 200, bw = sm ? 22 : 34;
  const short = v => { v = v / 100; return v >= 1e6 ? (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'م' : v >= 1e3 ? Math.round(v / 1e3) + 'ك' : String(Math.round(v)); };
  let svg = `<svg viewBox="0 0 ${W} ${Hh + 40}" role="img" aria-label="الشغل والتحصيل آخر 6 شهور"><defs><linearGradient id="gw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#818cf8"/><stop offset="1" stop-color="#4f46e5"/></linearGradient><linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#34d399"/><stop offset="1" stop-color="#059669"/></linearGradient></defs>`;
  for (let g = 0; g <= 4; g++) { const yy = 24 + (Hh - 24) * g / 4; svg += `<line x1="0" x2="${W}" y1="${yy}" y2="${yy}" stroke="#eef0f6" ${g === 4 ? '' : 'stroke-dasharray="4 6"'}/>`; }
  ms.forEach((m, i) => { const cx = W - (i + .5) * (W / 6); const a = w.get(m), b = p.get(m); const ha = Math.max((Hh - 24) * a / mx, a ? 3 : 0), hb = Math.max((Hh - 24) * b / mx, b ? 3 : 0);
    svg += `<rect x="${cx - bw - 3}" y="${Hh - ha}" width="${bw}" height="${ha}" rx="7" fill="url(#gw)"><title>شغل ${fm(a)}</title></rect><rect x="${cx + 3}" y="${Hh - hb}" width="${bw}" height="${hb}" rx="7" fill="url(#gp)"><title>تحصيل ${fm(b)}</title></rect>`;
    if (a) svg += `<text x="${cx - bw / 2 - 3}" y="${Hh - ha - 6}" text-anchor="middle" font-size="${sm ? 11 : 13}" font-weight="700" fill="#4f46e5">${short(a)}</text>`;
    if (b) svg += `<text x="${cx + bw / 2 + 3}" y="${Hh - hb - 6}" text-anchor="middle" font-size="${sm ? 11 : 13}" font-weight="700" fill="#059669">${short(b)}</text>`;
    svg += `<text x="${cx}" y="${Hh + 24}" text-anchor="middle" font-size="15" fill="#64748b">${MONTHS[+m.slice(5) - 1]}</text>`; });
  return h('div', { class: 'chart', html: svg + '</svg>' });
}
function quickSearch() {
  const res = h('div', { class: 'list' }); const box = h('input', { type: 'search', placeholder: 'ابحث عن عميل بالاسم أو رقم الهاتف…', autocomplete: 'off' });
  const draw = () => { res.innerHTML = ''; const q = box.value.trim(); if (!q) return; const m = [...CUST.values()].filter(c => match(q, c.name, c.phone)).slice(0, 6); if (!m.length) { res.appendChild(h('div', { class: 'it' }, h('span', { class: 'mut tx' }, 'مفيش عميل بالاسم ده.'), h('button', { class: 'btn sm pri', onclick: () => customerDlg(null, null, q) }, '＋ أضفه كعميل جديد'))); return; } m.forEach(c => res.appendChild(custItem(c))); };
  box.addEventListener('input', draw); box.addEventListener('keydown', e => { if (e.key === 'Enter') { const a = res.querySelector('a.it'); if (a) go(a.getAttribute('href')); } });
  return h('div', {}, h('div', { class: 'search' }, ic('search'), box), res);
}
const custItem = (c, extra) => { const s = S.get(c.id); return h('a', { class: 'it', href: '#/c/' + c.id, style: { color: 'inherit' } }, h('div', { class: 'av' }, c.name.trim()[0] || '؟'), h('div', { class: 'tx' }, h('b', {}, c.name), h('span', { class: 'small mut num' }, c.phone || '')), extra || balBadge(s.bal)); };
function pageDash() {
  const recent = [...D.ops.filter(o => !o.deleted && CUST.has(o.customer)).map(o => ({ k: 'op', at: o.created_at, x: o })), ...D.payments.filter(p => !p.deleted && CUST.has(p.customer)).map(p => ({ k: 'pay', at: p.created_at, x: p }))].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 8);
  const debt = [...CUST.values()].filter(c => custDue(c.id) > 0).sort((a, b) => custDue(b.id) - custDue(a.id)).slice(0, 8);
  return [
    h('div', { class: 'dash-hero' }, h('div', { class: 'dh-txt' }, h('div', { class: 'dh-date' }, new Intl.DateTimeFormat('ar-EG', { weekday: 'long', timeZone: TZ }).format(new Date()) + ' • ' + dshow(today())), h('h1', {}, 'أهلًا ' + (me().name || '') + ' 👋'), h('div', { class: 'dh-sub' }, (D.settings.company || 'الورشة') + ' — ' + (TOT.debtors ? TOT.debtors + ' عملاء عليهم فلوس' : 'كل الحسابات خالصة'))), h('div', { class: 'qa' }, h('button', { class: 'btn pri big', onclick: () => opDlg() }, ic('plus'), h('span', {}, 'تسجيل عملية')), h('button', { class: 'btn ok big', onclick: () => payDlg() }, ic('pay'), h('span', {}, 'تسجيل دفعة')), h('button', { class: 'btn big', onclick: () => customerDlg() }, ic('users'), h('span', {}, 'عميل جديد')))),
    canInstall() ? h('div', { class: 'card install-hint', style: { marginBottom: '16px' } }, h('div', { class: 'row' }, h('div', { class: 'sp' }, h('b', {}, 'استخدم الدفتر كتطبيق على موبايلك'), h('div', { class: 'small mut' }, 'أيقونة على الشاشة الرئيسية، ويفتح على طول من غير المتصفح.')), installBtn())) : null,
    h('div', { class: 'card', style: { marginBottom: '16px' } }, quickSearch()),
    (() => { const L = lateList(30); return L.length ? h('a', { class: 'card late-hint', href: '#/late', style: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px', color: 'inherit' } }, h('div', { class: 'av', style: { background: 'var(--amb-s)', color: 'var(--amb)' } }, ic('due')), h('div', { class: 'sp' }, h('b', {}, L.length + ' عميل متأخرين في الدفع أكتر من 30 يوم'), h('div', { class: 'small mut' }, 'إجمالي ' + fm(L.reduce((t, r) => t + r.bal, 0)) + ' ج.م — ابعتلهم تذكير واتساب')), h('span', { class: 'btn sm' }, 'عرض ←')) : null; })(),
    h('div', { class: 'grid g4' }, kpi('عدد العملاء', String(TOT.customers), TOT.debtors + ' عليهم فلوس', 'pri', 'users', () => { custF = 'all'; go('#/customers'); }, 'كل العملاء'), kpi('المستحق على العملاء', M(TOT.due), TOT.credit ? 'وعلينا ليهم ' + fm(TOT.credit) : 'الفلوس اللي لسه متدفعتش', 'bad', 'due', () => go('#/customers?f=debt'), 'مين عليه فلوس'), kpi('اللي اتحصّل', M(TOT.paid), 'كل الدفعات', 'ok', 'money', () => go('#/pays'), 'كل الدفعات'), kpi('قيمة الشغل المسجل', M(TOT.work), 'كل العمليات', 'sky', 'work', () => go('#/ops'), 'كل العمليات')),
    canMoney() && (BOXES().length || WORKERS().length) ? (() => { const L = liq(); return h('a', { class: 'card liq-strip', href: '#/cash' }, h('div', { class: 'ls-i' }, h('span', { class: 'small mut' }, 'الكاش'), M(L.cash)), h('div', { class: 'ls-i' }, h('span', { class: 'small mut' }, 'البنوك'), M(L.bank)), h('div', { class: 'ls-i' }, h('span', { class: 'small mut' }, 'في السوق'), M(L.due)), h('div', { class: 'ls-i' }, h('span', { class: 'small mut' }, 'أجور الأسبوع (لسه)'), M(L.wages)), h('div', { class: 'ls-i tot' }, h('span', { class: 'small' }, 'السيولة كلها'), M(L.total)), h('span', { class: 'go small' }, 'التفاصيل ←')); })() : null,
    h('div', { class: 'grid g2', style: { marginTop: '16px' } },
      h('div', { class: 'card dcard' }, h('h3', {}, h('span', { class: 'hic', style: { background: 'var(--pri-s)', color: 'var(--pri)' } }, ic('log')), 'آخر العمليات'), recent.length ? h('div', { class: 'list' }, recent.map(r => { const c = CUST.get(r.x.customer); return h('a', { class: 'it', href: '#/c/' + c.id, style: { color: 'inherit' } }, h('div', { class: 'av' + (r.k === 'pay' ? ' pay' : '') }, r.k === 'pay' ? ic('pay') : ic('work')), h('div', { class: 'tx' }, h('b', {}, c.name), h('span', { class: 'small mut' }, (r.x.acct ? acctName(r.x.acct) + ' • ' : '') + (r.k === 'op' ? (oDir(r.x) === 'in' ? 'أخدت منه ' : 'عملية ') + r.x.no + ': ' + itemsText(r.x) : (pDir(r.x) === 'out' ? 'دفعتله ' : 'دفعة ') + payLabel(r.x))), h('div', { class: 'small mut' }, dshow(r.x.date) + ' • ' + uname(r.x.created_by))), r.k === 'op' ? M(r.x.total) : M(r.x.amount, 'c-ok')); })) : h('div', { class: 'empty' }, 'لسه مفيش عمليات. ابدأ بـ «تسجيل عملية»')),
      h('div', { class: 'card dcard' }, h('h3', {}, h('span', { class: 'hic', style: { background: 'var(--bad-s)', color: 'var(--bad)' } }, ic('due')), 'عملاء عليهم فلوس', TOT.debtors ? h('span', { class: 'badge b-bad', style: { marginRight: 'auto' } }, String(TOT.debtors)) : null), debt.length ? h('div', { class: 'list' }, debt.map(c => custItem(c, h('span', { class: 'badge b-bad' }, 'عليه ', M(custDue(c.id)))))) : h('div', { class: 'empty' }, 'مفيش حد عليه فلوس 👌'), TOT.debtors > 8 ? h('a', { href: '#/customers?f=debt', class: 'btn sm', style: { marginTop: '8px' } }, 'عرض الكل (' + TOT.debtors + ')') : null)),
    h('div', { class: 'card dcard', style: { marginTop: '16px' } }, h('div', { class: 'row' }, h('h3', { style: { margin: 0 } }, h('span', { class: 'hic', style: { background: 'var(--sky-s)', color: 'var(--sky)' } }, ic('chart')), 'الشغل والتحصيل — آخر 6 شهور'), h('div', { class: 'sp' }), h('div', { class: 'legend' }, h('span', {}, h('i', { style: { background: '#6366f1' } }), 'قيمة الشغل'), h('span', {}, h('i', { style: { background: '#10b981' } }), 'المحصّل'))), chart6())
  ];
}
let custQ = '', custF = 'all';
function pageCustomers(qs) {
  if (qs.f) custF = qs.f === 'debt' ? 'debt' : 'all'; const box = h('div');
  const draw = () => { box.innerHTML = ''; const rows = [...CUST.values()].filter(c => match(custQ, c.name, c.phone, c.address) && (custF === 'all' || (custF === 'debt' && custDue(c.id) > 0))).sort((a, b) => custF === 'debt' ? S.get(b.id).bal - S.get(a.id).bal : (S.get(b.id).last || '').localeCompare(S.get(a.id).last || '') || b.id - a.id);
    if (!rows.length) { box.appendChild(h('div', { class: 'empty' }, CUST.size ? 'مفيش نتائج' : 'لسه مفيش عملاء. اضغط «عميل جديد»')); return; }
    const sum = rows.reduce((a, c) => a + Math.max(S.get(c.id).bal, 0), 0);
    box.appendChild(h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'العميل'), h('th', { class: 'hide-m' }, 'الهاتف'), h('th', { class: 'n hide-m' }, 'إجمالي الشغل'), h('th', { class: 'n hide-m' }, 'المدفوع'), h('th', { class: 'n' }, 'الباقي'), h('th', { class: 'hide-m' }, 'آخر تعامل'))),
      h('tbody', {}, rows.map(c => { const s = S.get(c.id); return h('tr', { class: 'click', onclick: () => go('#/c/' + c.id) }, h('td', {}, h('b', {}, c.name), h('div', { class: 'small mut num', style: { display: 'block' } }, c.phone || ''), custAccts(c.id).filter(a => a).map(a => { const x = stat(c.id, a); return h('div', { class: 'small', style: { display: 'block' } }, h('span', { class: 'badge ' + (x.bal > 0 ? 'b-bad' : x.bal < 0 ? 'b-amb' : 'b-mut') }, acctName(a) + ': ' + (x.bal > 0 ? 'عليه ' + fm(x.bal) : x.bal < 0 ? 'ليه ' + fm(-x.bal) : 'خالص'))); })), h('td', { class: 'hide-m cphone' }, h('span', { class: 'num' }, c.phone || '—')), h('td', { class: 'n hide-m' }, M(s.work)), h('td', { class: 'n hide-m' }, M(s.paid, 'c-ok')), h('td', { class: 'n' }, balBadge(s.bal)), h('td', { class: 'hide-m small' }, dshow(s.last))); })),
      h('tfoot', {}, h('tr', {}, h('td', {}, rows.length + ' عميل'), h('td', { class: 'hide-m' }), h('td', { class: 'hide-m' }), h('td', { class: 'hide-m' }), h('td', { class: 'n' }, M(sum)), h('td', { class: 'hide-m' }))))));
  };
  const s = h('input', { type: 'search', value: custQ, placeholder: 'بحث بالاسم أو الهاتف…', oninput: e => { custQ = e.target.value; draw(); } });
  const f = h('select', { onchange: e => { custF = e.target.value; draw(); }, style: { minHeight: '48px', borderRadius: '14px', border: '1px solid var(--line)', padding: '0 12px', background: '#fff' } }, h('option', { value: 'all' }, 'كل العملاء'), h('option', { value: 'debt' }, 'اللي عليهم فلوس')); f.value = custF;
  draw();
  return [h('div', { class: 'top' }, h('h1', {}, 'العملاء'), h('button', { class: 'btn pri big', onclick: () => customerDlg() }, ic('plus'), 'عميل جديد')), h('div', { class: 'row', style: { marginBottom: '14px' } }, h('div', { class: 'search' }, ic('search'), s), f), box];
}
let cTab = 'ops', cAcct = { cid: 0, a: 0 };
const goTab = k => { cTab = k; render(); setTimeout(() => { const t = document.querySelector('.main .tabs'); if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 60); };
function opCard(o) {
  const v = OPV.get(o.id) || { paid: 0, rem: o.total }; const edited = o.updated_at && o.updated_at !== o.created_at;
  const IN = oDir(o) === 'in';
  return h('div', { class: 'op' + (IN ? ' op-in' : '') + (o.review ? ' rv-op' : '') }, h('div', { class: 'hd' }, h('b', {}, (o.review ? '❗ ' : '') + 'عملية رقم ' + o.no), h('span', { class: 'mut' }, dshow(o.date)), o.review ? h('span', { class: 'badge b-amb', title: 'اتسجلت بالصوت' }, 'محتاجة وصف') : null, IN ? h('span', { class: 'badge b-amb' }, 'أنا أخدت منه') : null, h('div', { class: 'sp' }), v.rem > 0 ? h('span', { class: 'badge ' + (IN ? 'b-amb' : 'b-bad') }, IN ? 'باقي ليه ' : 'باقي ', M(v.rem)) : h('span', { class: 'badge b-ok' }, 'مدفوعة'),
    o.review && can('edit') ? h('button', { class: 'btn sm ok', onclick: () => markReviewed('ops', o) }, '✔ تمت المراجعة') : null, can('edit') ? h('button', { class: 'btn sm', onclick: () => opDlg(null, o) }, ic('edit'), 'تعديل') : null, can('delete') ? h('button', { class: 'btn sm bad', onclick: () => delOp(o) }, ic('trash')) : null),
    h('table', {}, h('thead', {}, h('tr', {}, h('th', { class: 'hide-m' }, 'التاريخ'), h('th', {}, 'البيان'), h('th', { class: 'n' }, 'العدد'), h('th', { class: 'n' }, 'السعر'), h('th', { class: 'n' }, 'الإجمالي'))), h('tbody', {}, o.items.map(i => h('tr', {}, h('td', { class: 'small hide-m' }, h('span', { class: 'num' }, dshow(i.date || o.date))), h('td', {}, h('div', { class: 'show-m small mut num' }, dshow(i.date || o.date)), i.desc, i.note ? h('div', { class: 'small mut inote-v' }, '📝 ' + i.note) : null), h('td', { class: 'n' }, h('span', { class: 'num' }, String(i.qty))), h('td', { class: 'n' }, M(i.price)), h('td', { class: 'n' }, M(i.total)))))),
    h('div', { class: 'ft' }, h('span', {}, 'الإجمالي: ', h('b', {}, M(o.total))), h('span', { class: 'c-ok' }, IN ? 'دفعتله: ' : 'المدفوع: ', h('b', {}, M(v.paid))), h('span', { class: v.rem > 0 ? (IN ? '' : 'c-bad') : '', style: IN && v.rem > 0 ? { color: 'var(--amb)' } : null }, IN ? 'الباقي ليه: ' : 'الباقي: ', h('b', {}, M(v.rem))), h('div', { class: 'sp' }),
      h('button', { class: 'btn sm wa', onclick: () => invoiceDlg(o) }, ic('wa'), 'الفاتورة'), v.rem > 0 ? h('button', { class: 'btn sm ok', onclick: () => payDlg(o.customer, null, o.id) }, IN ? 'ادفعله' : 'دفعة على العملية') : null),
    o.notes ? h('div', { class: 'small mut', style: { padding: '0 14px 10px' } }, '📝 ' + o.notes) : null,
    h('div', { class: 'small mut', style: { padding: '0 14px 10px' } }, 'سجّلها ' + uname(o.created_by) + ' • ' + tshow(o.created_at) + (edited ? ' — آخر تعديل: ' + uname(o.updated_by) + ' • ' + tshow(o.updated_at) : '')));
}
function statement(cid, from, to, acct) {
  const s = stat(cid, acct || 0); const ev = [];
  // كل بند في سطر لوحده بتاريخه وسعره، وكل دفعة في سطر لوحدها
  s.ops.forEach(o => { const IN = oDir(o) === 'in'; o.items.forEach((i, ix) => { const amt = i.total; ev.push({ d: i.date || o.date, id: o.id, k: 0, ix, desc: i.desc + '\n' + (IN ? 'أخدت منه — ' : '') + 'فاتورة ' + o.no + (i.note ? ' — ' + i.note : ''), qty: i.qty, price: i.price, dr: IN ? 0 : amt, cr: IN ? amt : 0 }); }); });
  s.pays.forEach(p => { const OUT = pDir(p) === 'out'; ev.push({ d: p.date, id: p.id, k: 1, ix: 0, desc: (OUT ? 'دفعتله' : 'دفعة') + ' (' + payLabel(p) + ')' + (p.notes ? '\n' + p.notes : ''), qty: '', price: '', dr: OUT ? p.amount : 0, cr: OUT ? 0 : p.amount }); });
  ev.sort((a, b) => a.d.localeCompare(b.d) || a.k - b.k || a.id - b.id || a.ix - b.ix);
  let open = 0; const rows = []; let bal = 0;
  for (const e of ev) { if (from && e.d < from) { open += e.dr - e.cr; continue; } if (to && e.d > to) continue; rows.push(e); }
  bal = open; for (const r of rows) { bal += r.dr - r.cr; r.bal = bal; }
  return { open, rows, close: bal, dr: rows.reduce((a, r) => a + r.dr, 0), cr: rows.reduce((a, r) => a + r.cr, 0) };
}
function stmtRep(id, A, from, to) { const c = CUST.get(id); const multi = isMulti(id) || A !== 0; const aName = acctName(A); const st = statement(id, from, to, A); return { file: 'statement-' + id + (A ? '-' + A : ''), title: 'كشف حساب: ' + c.name + (multi ? ' — ' + aName : ''), sub: (from || to) ? 'من ' + (dshow(from) || 'البداية') + ' إلى ' + (dshow(to) || dshow(today())) : 'كل التعاملات', summary: (multi ? [['عليه', fm(st.dr)], ['له', fm(st.cr)]] : [['إجمالي الشغل', fm(st.dr)], ['المدفوع', fm(st.cr)]]).concat([[st.close >= 0 ? 'المتبقي عليه' : 'ليه عندنا', fm(Math.abs(st.close))]]).concat(c.phone ? [['الهاتف', c.phone]] : []), cols: [{ h: 'التاريخ', w: 150 }, { h: 'البيان' }, { h: 'العدد', n: 1, w: 80 }, { h: 'السعر', n: 1, w: 130 }, { h: 'عليه', n: 1, w: 140 }, { h: multi ? 'له' : 'دفع', n: 1, w: 140 }, { h: 'الرصيد', n: 1, w: 150 }], rows: (from ? [['', 'رصيد سابق', '', '', '', '', st.open]] : []).concat(st.rows.map(r => [dshow(r.d), r.desc, r.qty === '' ? '' : String(r.qty), r.price === '' ? '' : r.price, r.dr || '', r.cr || '', r.bal])), foot: ['', 'الإجمالي', '', '', st.dr, st.cr, st.close] }; }
function pageCustomer(id) {
  const c = CUST.get(id); if (!c) return [h('div', { class: 'empty' }, 'العميل غير موجود. ', h('a', { href: '#/customers' }, 'رجوع للعملاء'))];
  const accts = custAccts(id); if (cAcct.cid !== id) cAcct = { cid: id, a: 0 };
  const A = cAcct.a; if (!accts.includes(A)) accts.push(A);
  const s = stat(id, A); const multi = isMulti(id) || A !== 0; const aName = acctName(A);
  const tabsBox = h('div');
  const tab = (k, t) => h('button', { class: cTab === k ? 'on' : '', onclick: () => { cTab = k; drawTab(); tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); }, 'data-k': k }, t);
  const tabs = h('div', { class: 'tabs' }, tab('ops', 'العمليات (' + s.ops.length + ')'), tab('pays', 'الدفعات (' + s.pays.length + ')'), tab('st', 'كشف الحساب'));
  let from = '', to = '';
  const stRep = () => stmtRep(id, A, from, to);
  const drawTab = () => {
    tabsBox.innerHTML = '';
    if (cTab === 'ops') { const list = s.ops.slice().reverse(); tabsBox.appendChild(list.length ? h('div', {}, list.map(opCard)) : h('div', { class: 'empty' }, 'مفيش عمليات في الحساب ده لسه. ', h('button', { class: 'btn pri', onclick: () => opDlg(id, null, { acct: A, gen: multi }) }, 'إضافة عملية'))); }
    if (cTab === 'pays') { const list = s.pays.slice().reverse(); const inSum = s.paid, outSum = s.paidOut;
      tabsBox.appendChild(list.length ? h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'رقم'), h('th', {}, 'التاريخ'), h('th', { class: 'n' }, 'المبلغ'), multi ? h('th', {}, 'مين دفع') : null, h('th', {}, 'على'), h('th', { class: 'hide-m' }, 'طريقة'), h('th', { class: 'hide-m' }, 'سجلها'), h('th', {}))),
        h('tbody', {}, list.map(p => { const o = p.op ? D.ops.find(x => x.id === p.op) : null; const OUT = pDir(p) === 'out'; return h('tr', { class: p.review ? 'rv' : '' }, h('td', {}, p.review ? '❗ ' : '', p.no, p.review && can('edit') ? h('button', { class: 'btn sm ok', style: { marginRight: '6px' }, title: 'تمت المراجعة', onclick: () => markReviewed('payments', p) }, '✔') : null), h('td', {}, dshow(p.date)), h('td', { class: 'n' }, M(p.amount, OUT ? 'c-bad' : 'c-ok')), multi ? h('td', {}, OUT ? h('span', { class: 'badge b-amb' }, 'أنا دفعتله') : h('span', { class: 'badge b-ok' }, 'هو دفعلي')) : null, h('td', { class: 'small' }, o ? 'عملية ' + o.no : 'الحساب', p.notes ? h('div', { class: 'mut' }, p.notes) : null), h('td', { class: 'hide-m' }, payLabel(p)), h('td', { class: 'hide-m small mut' }, uname(p.created_by)), h('td', {}, h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, can('edit') ? h('button', { class: 'btn sm', onclick: () => payDlg(null, p) }, ic('edit')) : null, can('delete') ? h('button', { class: 'btn sm bad', onclick: () => delPay(p) }, ic('trash')) : null))); })),
        h('tfoot', {}, h('tr', {}, h('td', {}, multi ? 'هو دفعلي' : 'الإجمالي'), h('td'), h('td', { class: 'n' }, M(inSum)), multi ? h('td') : null, h('td'), h('td', { class: 'hide-m' }), h('td', { class: 'hide-m' }), h('td')), multi && outSum ? h('tr', {}, h('td', {}, 'أنا دفعتله'), h('td'), h('td', { class: 'n' }, M(outSum)), h('td'), h('td'), h('td', { class: 'hide-m' }), h('td', { class: 'hide-m' }), h('td')) : null))) : h('div', { class: 'empty' }, 'مفيش دفعات لسه')); }
    if (cTab === 'st') {
      const f = dateInp({ value: from, onchange: e => { from = e.target.value; drawSt(); } }), t = dateInp({ value: to, onchange: e => { to = e.target.value; drawSt(); } }); const box = h('div');
      const drawSt = () => { box.innerHTML = ''; const r = stRep(); box.appendChild(h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, r.cols.map(x => h('th', { class: x.n ? 'n' : '' }, x.h)))), h('tbody', {}, r.rows.length ? r.rows.map(row => h('tr', {}, row.map((v, i) => h('td', { class: (r.cols[i].n ? 'n' : '') + (i === 2 || i === 3 ? ' hide-m-empty' : '') }, r.cols[i].n && v !== '' ? (typeof v === 'number' ? M(v, i === 6 && v > 0 ? 'c-bad' : '') : h('span', { class: 'num' }, v)) : typeof v === 'string' && v.includes('\n') ? [h('div', {}, v.split('\n')[0]), h('div', { class: 'small mut' }, v.split('\n').slice(1).join(' '))] : v)))) : h('tr', {}, h('td', { colspan: 7, class: 'empty' }, rangeBad(from, to) || 'مفيش حركة في الفترة دي'))), h('tfoot', {}, h('tr', {}, r.foot.map((v, i) => h('td', { class: r.cols[i].n ? 'n' : '' }, typeof v === 'number' ? M(v) : v))))))); };
      tabsBox.appendChild(h('div', { class: 'row filters', style: { marginBottom: '12px', alignItems: 'flex-end' } }, fld('من', f), fld('إلى', t), h('div', { class: 'sp' }), h('div', { class: 'row' }, h('button', { class: 'btn sm wa', onclick: () => statementWaDlg(id, A) }, ic('wa'), 'واتساب'), repBtns(stRep)))); tabsBox.appendChild(box); drawSt();
    }
  };
  drawTab();
  // شريط الحسابات: يظهر بس لو في أنواع حسابات متسجلة
  const freeTypes = [...ATYPES.values()].filter(t => t.active !== false && !accts.includes(t.id));
  const chip = a => { const x = stat(id, a); return h('button', { class: 'chip' + (a === A ? ' on' : ''), onclick: () => { cAcct = { cid: id, a }; cTab = 'ops'; render(); } }, h('b', {}, acctName(a)), x.bal > 0 ? h('span', { class: 'badge b-bad' }, 'عليه ', M(x.bal)) : x.bal < 0 ? h('span', { class: 'badge b-amb' }, 'ليه ', M(-x.bal)) : h('span', { class: 'badge b-mut' }, 'خالص')); };
  const openAcct = async a => { try { await api('POST', '/api/customers/' + id + '/accts', { acct: a }); cAcct = { cid: id, a }; cTab = 'ops'; await load(); render(); } catch (e) { toast(e.message, 'err'); } };
  const addAcct = () => { const nm = inp({ placeholder: 'مثال: حديد، أوراق، قلاب', style: { flex: '1', minWidth: '0' } }); const m = modal({ title: 'فتح حساب تاني لـ ' + c.name, body: h('div', { class: 'grid', style: { gap: '8px' } }, h('p', { class: 'mut small', style: { margin: 0 } }, 'كل حساب ليه عملياته ودفعاته ورصيده لوحده، ومش بيدخل في الحسابات التانية. اللي عليك له في حساب مش بيتخصم من اللي عليه ليك في حساب تاني.'), freeTypes.map(t => h('button', { class: 'btn big', onclick: () => { m.close(); openAcct(t.id); } }, t.name)), freeTypes.length ? null : h('div', { class: 'empty' }, ATYPES.size ? 'كل الأنواع متفتحة للعميل ده.' : 'لسه مفيش أنواع حسابات.'),
    isMgr() ? h('div', { style: { borderTop: '1px solid var(--line)', paddingTop: '10px' } }, h('div', { class: 'small mut', style: { marginBottom: '6px' } }, 'أو اعمل نوع حساب جديد وافتحه لـ ' + c.name + ':'), h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, nm, busyBtn('＋ إنشاء وفتح', 'pri', async () => { const r = await api('POST', '/api/accts', { name: nm.value }); m.close(); await load(); await openAcct(r.id); }))) : (freeTypes.length ? null : h('div', { class: 'small mut' }, 'اطلب من المدير يضيف نوع الحساب.'))) }); setTimeout(() => nm.focus(), 80); };
  const canDrop = A !== 0 && !s.ops.length && !s.pays.length && ((c.accts || []).includes(A));
  const acctBar = (ATYPES.size || isMgr()) ? h('div', { class: 'acctbar' }, (accts.length > 1 || A !== 0) ? accts.map(chip) : null, (freeTypes.length || isMgr()) ? h('button', { class: 'btn sm ghost', onclick: addAcct }, '＋ حساب تاني') : null, canDrop ? h('button', { class: 'btn sm ghost', onclick: async () => { try { await api('POST', '/api/customers/' + id + '/accts', { acct: A, remove: true }); cAcct = { cid: id, a: 0 }; await load(); render(); } catch (e) { toast(e.message, 'err'); } } }, 'شيل الحساب الفاضي ده') : null) : null;
  const kpis = multi
    ? h('div', { class: 'grid g3 k3' }, kpi('هو أخد مني', M(s.work), 'ودفعلي ' + fm(s.paid), 'sky', 'work', () => goTab('ops'), 'العمليات'), kpi('أنا أخدت منه', M(s.took), 'ودفعتله ' + fm(s.paidOut), 'pri', 'ops', () => goTab('pays'), 'الدفعات'), kpi(s.bal >= 0 ? 'عليه ليّا' : 'ليه عندي', M(Math.abs(s.bal)), s.bal === 0 ? 'الحساب خالص' : 'حساب ' + aName, s.bal > 0 ? 'bad' : s.bal < 0 ? 'amb' : 'ok', 'due', () => goTab('st'), 'كشف الحساب'))
    : h('div', { class: 'grid g3 k3' }, kpi('إجمالي الشغل', M(s.work), s.ops.length + ' عملية', 'sky', 'work', () => goTab('ops'), 'العمليات'), kpi('إجمالي المدفوع', M(s.paid), s.pays.length + ' دفعة', 'ok', 'money', () => goTab('pays'), 'الدفعات'), kpi(s.bal >= 0 ? 'المتبقي عليه' : 'ليه عندنا', M(Math.abs(s.bal)), s.bal > 0 ? 'لسه متدفعش' : s.bal < 0 ? 'دفع زيادة' : 'الحساب خالص', s.bal > 0 ? 'bad' : 'ok', 'due', s.bal > 0 ? () => payDlg(id) : () => goTab('st'), s.bal > 0 ? 'سجّل دفعة' : 'كشف الحساب'));
  const acts = multi
    ? h('div', { class: 'row acts acts4', style: { margin: '16px 0' } }, h('button', { class: 'btn pri big', onclick: () => opDlg(id, null, { acct: A, dir: 'out', gen: true }) }, ic('plus'), 'هو أخد مني'), h('button', { class: 'btn amb big', onclick: () => opDlg(id, null, { acct: A, dir: 'in', gen: true }) }, ic('plus'), 'أنا أخدت منه'), h('button', { class: 'btn ok big', onclick: () => payDlg(id, null, null, { acct: A, dir: 'in', gen: true }) }, ic('pay'), 'هو دفعلي'), h('button', { class: 'btn bad big', onclick: () => payDlg(id, null, null, { acct: A, dir: 'out', gen: true }) }, ic('pay'), 'أنا دفعتله'), h('button', { class: 'btn big', onclick: () => goTab('st') }, ic('print'), 'كشف الحساب'), h('button', { class: 'btn wa big', onclick: () => statementWaDlg(id, A) }, ic('wa'), 'واتساب'), h('button', { class: 'btn view big', onclick: () => startView(id, A) }, '👁️ اعرض للعميل'))
    : h('div', { class: 'row acts', style: { margin: '16px 0' } }, h('button', { class: 'btn pri big', onclick: () => opDlg(id) }, ic('plus'), 'إضافة عملية جديدة'), h('button', { class: 'btn ok big', onclick: () => payDlg(id) }, ic('pay'), 'إضافة دفعة'), h('button', { class: 'btn big', onclick: () => goTab('st') }, ic('print'), 'كشف الحساب'), h('button', { class: 'btn wa big', onclick: () => statementWaDlg(id) }, ic('wa'), 'واتساب'), h('button', { class: 'btn view big', onclick: () => startView(id, 0) }, '👁️ اعرض للعميل'));
  const anyEntries = accts.some(a => stat(id, a).ops.length || stat(id, a).pays.length);
  return [
    h('div', { class: 'top' }, h('a', { href: '#/customers', class: 'btn sm ghost' }, ic('back'), 'العملاء'), h('div', { class: 'sp' })),
    h('div', { class: 'card', style: { marginBottom: '16px' } }, h('div', { class: 'chead' }, h('div', { class: 'av' }, c.name.trim()[0] || '؟'), h('div', { style: { flex: 1, minWidth: '200px' } }, h('h1', { style: { margin: 0, fontSize: '1.4rem' } }, c.name), h('div', { class: 'info' }, c.phone ? h('span', { class: 'num' }, '📞 ' + c.phone) : null, c.address ? h('span', {}, '📍 ' + c.address) : null, h('span', {}, 'من ' + dshow((c.created_at || '').slice(0, 10))), s.last ? h('span', {}, 'آخر تعامل ' + dshow(s.last)) : null), c.notes ? h('div', { class: 'small mut', style: { marginTop: '6px' } }, '📝 ' + c.notes) : null),
      h('div', { class: 'row' }, can('edit') ? h('button', { class: 'btn sm', onclick: () => customerDlg(c) }, ic('edit'), 'تعديل البيانات') : null, can('delete') && !anyEntries ? h('button', { class: 'btn sm bad', onclick: async () => { const r = await reasonDlg('حذف العميل ' + c.name); if (!r) return; try { await api('POST', '/api/customers/' + id + '/delete', { reason: r }); toast('تم الحذف', 'ok'); await load(); go('#/customers'); } catch (e) { toast(e.message, 'err'); } } }, ic('trash')) : null))),
    acctBar, multi ? h('h2', { class: 'acct-title' }, 'حساب: ' + aName) : null,
    kpis, acts,
    h('div', { class: 'card' }, tabs, tabsBox)];
}

// ---- المتأخرين في الدفع ----
let lateDays = 30;
function lateList(days) {
  const now = Date.parse(today()); const out = [];
  for (const c of CUST.values()) for (const a of custAccts(c.id)) { const x = stat(c.id, a); if (x.bal <= 0) continue;
    const open = x.ops.filter(o => oDir(o) === 'out' && (OPV.get(o.id) || {}).rem > 0); const since = open.length ? open[0].date : x.last; const lastPay = x.pays.filter(p => pDir(p) === 'in').map(p => p.date).sort().pop() || '';
    const d = Math.floor((now - Date.parse(since)) / 86400000); if (d >= days) out.push({ c, a, bal: x.bal, since, days: d, lastPay }); }
  return out.sort((p, q) => q.days - p.days || q.bal - p.bal);
}
function reminderText(r) { const st = D.settings || {}; return 'السلام عليكم يا ' + r.c.name + ' 👋\nتحية من *' + (st.company || 'الورشة') + '*\nحابين نفكّر حضرتك إن الباقي على حسابكم' + (r.a ? ' (' + acctName(r.a) + ')' : '') + ' *' + fm(r.bal) + ' ج.م* من تاريخ ' + dshow(r.since) + '.\nلو حضرتك دفعت خلاص تجاهل الرسالة دي، وشكرًا لتعاملكم معانا 🙏' + (st.phone ? '\nللاستفسار: ' + st.phone : ''); }
function pageLate() {
  const box = h('div');
  const sel = h('select', { style: { minHeight: '46px', borderRadius: '12px', border: '1px solid var(--line)', padding: '0 10px', background: '#fff' }, onchange: e => { lateDays = Number(e.target.value); draw(); } }, [0, 15, 30, 60, 90].map(d => h('option', { value: String(d) }, d ? 'متأخر أكتر من ' + d + ' يوم' : 'كل اللي عليهم فلوس'))); sel.value = String(lateDays);
  const mk = () => { const L = lateList(lateDays); return { file: 'late', title: 'المتأخرين في الدفع', sub: lateDays ? 'أكتر من ' + lateDays + ' يوم' : 'كل اللي عليهم فلوس', cols: [{ h: 'العميل' }, { h: 'الهاتف' }, { h: 'من تاريخ' }, { h: 'الأيام', n: 1 }, { h: 'آخر دفعة' }, { h: 'الباقي', n: 1 }], rows: L.map(r => [r.c.name + (r.a ? ' — ' + acctName(r.a) : ''), r.c.phone || '', dshow(r.since), String(r.days), r.lastPay ? dshow(r.lastPay) : 'مفيش', r.bal]), foot: [L.length + ' حساب', '', '', '', '', L.reduce((t, r) => t + r.bal, 0)], L }; };
  const draw = () => { box.innerHTML = ''; const r = mk();
    if (!r.L.length) { box.appendChild(h('div', { class: 'empty' }, 'مفيش حد متأخر 👌')); return; }
    box.appendChild(h('div', { class: 'card', style: { marginBottom: '12px' } }, h('b', {}, r.L.length + ' حساب — إجمالي ', M(r.foot[5], 'c-bad'), ' ج.م')));
    box.appendChild(h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'العميل'), h('th', {}, 'الباقي'), h('th', {}, 'من تاريخ'), h('th', {}, 'متأخر'), h('th', { class: 'hide-m' }, 'آخر دفعة'), h('th', {}))),
      h('tbody', {}, r.L.map(x => h('tr', {}, h('td', {}, h('a', { href: '#/c/' + x.c.id, onclick: () => { cAcct = { cid: x.c.id, a: x.a }; } }, h('b', {}, x.c.name)), x.a ? h('span', { class: 'badge b-pri', style: { marginRight: '6px' } }, acctName(x.a)) : null), h('td', {}, M(x.bal, 'c-bad')), h('td', {}, h('span', { class: 'num' }, dshow(x.since))), h('td', {}, h('span', { class: 'badge ' + (x.days > 60 ? 'b-bad' : 'b-amb') }, x.days + ' يوم')), h('td', { class: 'hide-m' }, x.lastPay ? h('span', { class: 'num' }, dshow(x.lastPay)) : 'مفيش'),
        h('td', {}, h('button', { class: 'btn sm wa', onclick: () => { const t = reminderText(x); const m = modal({ title: 'تذكير ' + x.c.name, body: [waPrev(t), x.c.phone ? null : h('p', { class: 'small mut' }, 'العميل مالوش رقم، الواتساب هيفتح وتختار انت.')], foot: [h('button', { class: 'btn wa big', onclick: () => { openWa(x.c.phone, t); m.close(); } }, ic('wa'), 'إرسال التذكير')] }); } }, ic('wa'), 'تذكير'))))))));
  };
  draw();
  return [h('div', { class: 'top' }, h('h1', {}, 'المتأخرين في الدفع')), h('div', { class: 'row filters', style: { marginBottom: '12px', alignItems: 'flex-end' } }, fld('المدة', sel), h('div', { class: 'sp' }), can('reports') ? repBtns(mk) : null), h('p', { class: 'small mut', style: { marginTop: 0 } }, 'التأخير محسوب من تاريخ أقدم عملية لسه عليها باقي. زرار «تذكير» بيفتح الواتساب برسالة مهذبة جاهزة.'), box];
}
// ---- التقارير ----
let rep = { tab: 'due', from: '', to: '', only: true };
let opsView = 'ops', opsQ = '';
let rvOnly = false;
const rvCount = () => D.ops.filter(o => !o.deleted && o.review && CUST.has(o.customer)).length + D.payments.filter(p => !p.deleted && p.review && CUST.has(p.customer)).length;
async function markReviewed(t, x) { try { await api('POST', '/api/reviewed', { t, id: x.id }); toast('تمت المراجعة', 'ok'); await load(); render(); } catch (e) { toast(e.message, 'err'); } }
function pageOps(kind) {
  const isPay = kind === 'pays'; let q = isPay ? '' : opsQ; const box = h('div'); let from = rep.from, to = rep.to;
  const data = () => (isPay ? D.payments : D.ops).filter(x => !x.deleted && CUST.has(x.customer) && (!from || x.date >= from) && (!to || x.date <= to) && (!rvOnly || x.review) && match(q, CUST.get(x.customer).name, isPay ? x.notes : itemsText(x), String(x.no))).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  const mk = () => { const rows = data(); return isPay ? { file: 'payments', title: 'المدفوعات', sub: from || to ? 'من ' + (dshow(from) || 'البداية') + ' إلى ' + (dshow(to) || dshow(today())) : 'كل الفترات', cols: [{ h: 'التاريخ' }, { h: 'رقم' }, { h: 'العميل' }, { h: 'طريقة' }, { h: 'ملاحظات' }, { h: 'المبلغ', n: 1 }], rows: rows.map(p => [dshow(p.date), p.no, custLbl(p, 1), payLabel(p), p.notes || '', pDir(p) === 'out' ? -p.amount : p.amount]), foot: ['', '', rows.length + ' دفعة', '', '', rows.reduce((a, p) => a + (pDir(p) === 'out' ? -p.amount : p.amount), 0)], ids: rows.map(p => p.customer), rv: rows.map(p => !!p.review) }
    : { file: 'operations', title: 'العمليات', sub: from || to ? 'من ' + (dshow(from) || 'البداية') + ' إلى ' + (dshow(to) || dshow(today())) : 'كل الفترات', cols: [{ h: 'التاريخ' }, { h: 'رقم' }, { h: 'العميل' }, { h: 'البنود' }, { h: 'الإجمالي', n: 1 }, { h: 'المدفوع', n: 1 }, { h: 'الباقي', n: 1 }], rows: rows.map(o => { const v = OPV.get(o.id); return [dshow(o.date), o.no, custLbl(o, 0), itemsText(o), sg(o) * o.total, sg(o) * v.paid, sg(o) * v.rem]; }), foot: ['', '', rows.length + ' عملية', '', rows.reduce((a, o) => a + sg(o) * o.total, 0), rows.reduce((a, o) => a + sg(o) * OPV.get(o.id).paid, 0), rows.reduce((a, o) => a + sg(o) * OPV.get(o.id).rem, 0)], ids: rows.map(o => o.customer), rv: rows.map(o => !!o.review) }; };
  const mkItems = () => { const rows = []; for (const o of D.ops) { if (o.deleted || !CUST.has(o.customer)) continue; o.items.forEach(i => { const d = i.date || o.date; if ((from && d < from) || (to && d > to)) return; if (!match(q, i.desc, i.note || '', CUST.get(o.customer).name)) return; rows.push({ o, i, d }); }); } rows.sort((a, b) => b.d.localeCompare(a.d) || b.o.id - a.o.id);
    return { file: 'items', title: 'بحث في البنود' + (q ? ': ' + q : ''), sub: from || to ? 'من ' + (dshow(from) || 'البداية') + ' إلى ' + (dshow(to) || dshow(today())) : 'كل الفترات', cols: [{ h: 'التاريخ' }, { h: 'العملية' }, { h: 'العميل' }, { h: 'البند' }, { h: 'العدد', n: 1 }, { h: 'السعر', n: 1 }, { h: 'الإجمالي', n: 1 }], rows: rows.map(x => [dshow(x.d), x.o.no, custLbl(x.o, 0), x.i.desc + (x.i.note ? '\n' + x.i.note : ''), String(x.i.qty), sg(x.o) * x.i.price, sg(x.o) * x.i.total]), foot: [rows.length + ' بند', '', '', '', String(Math.round(rows.reduce((a, x) => a + x.i.qty, 0) * 1000) / 1000), '', rows.reduce((a, x) => a + sg(x.o) * x.i.total, 0)], ids: rows.map(x => x.o.customer) }; };
  const mkAny = () => !isPay && opsView === 'items' ? mkItems() : mk();
  const drawItems = () => { box.innerHTML = ''; const r = mkItems(); box.appendChild(h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, r.cols.map((c, i) => h('th', { class: (c.n ? 'n' : '') + (i === 1 || i === 5 ? ' hide-m' : '') }, c.h)))), h('tbody', {}, r.rows.length ? r.rows.map((row, ri) => h('tr', { class: 'click', onclick: () => go('#/c/' + r.ids[ri]) }, row.map((v, i) => h('td', { class: (r.cols[i].n ? 'n' : '') + (i === 1 || i === 5 ? ' hide-m' : '') }, i === 3 ? [String(v).split('\n')[0], String(v).includes('\n') ? h('div', { class: 'small mut' }, '📝 ' + String(v).split('\n').slice(1).join(' ')) : null] : r.cols[i].n && typeof v === 'number' ? M(v) : v)))) : h('tr', {}, h('td', { colspan: r.cols.length, class: 'empty' }, q ? 'مفيش بند بالاسم ده' : 'اكتب اسم البند في البحث (مثال: شاسيه)'))), h('tfoot', {}, h('tr', {}, r.foot.map((v, i) => h('td', { class: (r.cols[i].n ? 'n' : '') + (i === 1 || i === 5 ? ' hide-m' : '') }, typeof v === 'number' ? M(v) : v))))))); };
  const draw = () => { if (!isPay && opsView === 'items') return drawItems(); box.innerHTML = ''; const r = mk(); box.appendChild(h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, r.cols.map((c, i) => h('th', { class: (c.n ? 'n' : '') + (i === 1 || i === 3 && isPay || i === 4 && isPay ? ' hide-m' : '') }, c.h)))), h('tbody', {}, r.rows.length ? r.rows.map((row, ri) => h('tr', { class: 'click' + (r.rv && r.rv[ri] ? ' rv' : ''), onclick: () => go('#/c/' + r.ids[ri]) }, row.map((v, i) => h('td', { class: (r.cols[i].n ? 'n' : '') + (i === 1 || i === 3 && isPay || i === 4 && isPay ? ' hide-m' : '') + (i === 3 && !isPay ? ' small' : '') }, r.cols[i].n ? M(v, i === 6 && v > 0 ? 'c-bad' : '') : (i === 1 && r.rv && r.rv[ri] ? ['❗ ', v] : v))))) : h('tr', {}, h('td', { colspan: r.cols.length, class: 'empty' }, rangeBad(from, to) || 'مفيش بيانات'))), h('tfoot', {}, h('tr', {}, r.foot.map((v, i) => h('td', { class: (r.cols[i].n ? 'n' : '') + (i === 1 || i === 3 && isPay || i === 4 && isPay ? ' hide-m' : '') }, typeof v === 'number' && r.cols[i].n ? M(v) : v))))))); };
  const f = dateInp({ value: from, onchange: e => { from = rep.from = e.target.value; draw(); } }), t = dateInp({ value: to, onchange: e => { to = rep.to = e.target.value; draw(); } });
  draw();
  const rvBar = (() => { const n = rvCount(); if (!n && !rvOnly) return null; const b = h('button', { class: 'btn sm', onclick: () => { rvOnly = !rvOnly; b.textContent = rvOnly ? 'اعرض الكل' : 'اعرضها بس'; draw(); } }, rvOnly ? 'اعرض الكل' : 'اعرضها بس'); return h('div', { class: 'card rvbar' }, h('b', {}, '❗ ' + n + ' حاجة اتسجلت بالصوت ومحتاجة وصف وبنود'), h('span', { class: 'small mut' }, ' — اضغط تعديل واكتب البنود، أو «تمت المراجعة»'), h('div', { class: 'sp' }), b); })();
  return [rvBar, h('div', { class: 'top' }, h('h1', {}, isPay ? 'المدفوعات' : 'العمليات'), isPay ? h('button', { class: 'btn ok big', onclick: () => payDlg() }, ic('pay'), 'تسجيل دفعة') : h('button', { class: 'btn pri big', onclick: () => opDlg() }, ic('plus'), 'تسجيل عملية')),
    h('div', { class: 'row filters', style: { marginBottom: '12px', alignItems: 'flex-end' } }, h('div', { class: 'search', style: { maxWidth: '360px' } }, ic('search'), h('input', { type: 'search', value: q, placeholder: isPay ? 'بحث…' : 'بحث باسم العميل أو البند (مثال: شاسيه)…', oninput: e => { q = e.target.value; if (!isPay) opsQ = q; draw(); } })), fld('من', f), fld('إلى', t), h('div', { class: 'sp' }), can('reports') ? repBtns(mkAny) : null),
    isPay ? null : (() => { const tb = h('div', { class: 'tabs' }, [['ops', 'العمليات'], ['items', 'كل البنود (بحث بالبند)']].map(([k, tt]) => h('button', { class: opsView === k ? 'on' : '', 'data-k': k, onclick: () => { opsView = k; tb.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); draw(); } }, tt))); return tb; })(), box].filter(x => x !== null);
}
function pageReports() {
  if (!can('reports')) return [h('div', { class: 'empty' }, 'التقارير مش متاحة لحسابك')];
  const box = h('div');
  const presets = h('select', { style: { minHeight: '46px', borderRadius: '12px', border: '1px solid var(--line)', padding: '0 10px' }, onchange: e => { const t = today(); const v = e.target.value; if (v === 'm') { rep.from = t.slice(0, 8) + '01'; rep.to = t; } if (v === 'pm') { const d = new Date(t.slice(0, 8) + '01T00:00:00Z'); d.setUTCDate(0); rep.to = d.toISOString().slice(0, 10); rep.from = rep.to.slice(0, 8) + '01'; } if (v === 'y') { rep.from = t.slice(0, 4) + '-01-01'; rep.to = t; } if (v === 'w') { rep.from = addDays(t, -6); rep.to = t; } if (v === 'all') { rep.from = ''; rep.to = ''; } f.value = rep.from; tt.value = rep.to; draw(); } },
    h('option', { value: '' }, 'اختار فترة سريعة…'), h('option', { value: 'w' }, 'آخر 7 أيام'), h('option', { value: 'm' }, 'الشهر ده'), h('option', { value: 'pm' }, 'الشهر اللي فات'), h('option', { value: 'y' }, 'السنة دي'), h('option', { value: 'all' }, 'كل الفترات'));
  const f = dateInp({ value: rep.from, onchange: e => { rep.from = e.target.value; draw(); } }), tt = dateInp({ value: rep.to, onchange: e => { rep.to = e.target.value; draw(); } });
  const sub = () => rep.from || rep.to ? 'من ' + (dshow(rep.from) || 'البداية') + ' إلى ' + (dshow(rep.to) || dshow(today())) : 'كل الفترات';
  const mkDue = () => { const to = rep.to; const rows = []; for (const c of CUST.values()) for (const ac of custAccts(c.id)) { const x = stat(c.id, ac); const w = x.ops.reduce((t, o) => t + (oDir(o) === 'in' ? -1 : 1) * o.items.filter(i => !to || (i.date || o.date) <= to).reduce((a, i) => a + i.total, 0), 0), p = x.pays.filter(y => !to || y.date <= to).reduce((t, y) => t + (pDir(y) === 'out' ? -y.amount : y.amount), 0); if (rep.only && w - p === 0) continue; rows.push([c.name + (ac ? ' — ' + acctName(ac) : ''), c.phone || '', w, p, w - p]); } rows.sort((a, b) => b[4] - a[4]); return { file: 'customers-due', title: 'العملاء والمبالغ المستحقة', sub: 'حتى ' + dshow(to || today()) + ' — الرقم بالسالب يعني علينا ليه', cols: [{ h: 'العميل' }, { h: 'الهاتف' }, { h: 'إجمالي الشغل', n: 1 }, { h: 'المدفوع', n: 1 }, { h: 'المتبقي', n: 1 }], rows, foot: [rows.length + ' حساب', '', rows.reduce((a, r) => a + r[2], 0), rows.reduce((a, r) => a + r[3], 0), rows.reduce((a, r) => a + r[4], 0)] }; };
  const mkPays = () => { const rows = D.payments.filter(p => !p.deleted && CUST.has(p.customer) && (!rep.from || p.date >= rep.from) && (!rep.to || p.date <= rep.to)).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id); return { file: 'payments-report', title: 'تقرير المدفوعات', sub: sub(), cols: [{ h: 'التاريخ' }, { h: 'رقم' }, { h: 'العميل' }, { h: 'طريقة' }, { h: 'سجلها' }, { h: 'المبلغ', n: 1 }], rows: rows.map(p => [dshow(p.date), p.no, custLbl(p, 1), payLabel(p), uname(p.created_by), pDir(p) === 'out' ? -p.amount : p.amount]), foot: [rows.length + ' دفعة', '', '', '', '', rows.reduce((a, p) => a + (pDir(p) === 'out' ? -p.amount : p.amount), 0)] }; };
  const mkOps = () => { const rows = D.ops.filter(o => !o.deleted && CUST.has(o.customer) && (!rep.from || o.date >= rep.from) && (!rep.to || o.date <= rep.to)).sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id); return { file: 'operations-report', title: 'تقرير العمليات', sub: sub(), cols: [{ h: 'التاريخ' }, { h: 'رقم' }, { h: 'العميل' }, { h: 'البنود' }, { h: 'الإجمالي', n: 1 }, { h: 'المدفوع', n: 1 }, { h: 'الباقي', n: 1 }], rows: rows.map(o => { const v = OPV.get(o.id); return [dshow(o.date), o.no, custLbl(o, 0), itemsText(o), sg(o) * o.total, sg(o) * v.paid, sg(o) * v.rem]; }), foot: [rows.length + ' عملية', '', '', '', rows.reduce((a, o) => a + sg(o) * o.total, 0), rows.reduce((a, o) => a + sg(o) * OPV.get(o.id).paid, 0), rows.reduce((a, o) => a + sg(o) * OPV.get(o.id).rem, 0)] }; };
  const MK = { due: mkDue, pays: mkPays, ops: mkOps };
  const tabs = h('div', { class: 'tabs' }, [['due', 'العملاء والمستحقات'], ['pays', 'المدفوعات'], ['ops', 'العمليات']].map(([k, t]) => h('button', { class: rep.tab === k ? 'on' : '', 'data-k': k, onclick: () => { rep.tab = k; tabs.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); draw(); } }, t)));
  const only = h('label', { class: 'row small', style: { gap: '6px', cursor: 'pointer' } }, h('input', { type: 'checkbox', checked: rep.only, onchange: e => { rep.only = e.target.checked; draw(); } }), 'إخفاء اللي حسابهم خالص');
  const draw = () => { box.innerHTML = ''; only.style.display = rep.tab === 'due' ? '' : 'none'; const r = MK[rep.tab](); const tot = r.foot;
    box.appendChild(h('div', { class: 'row', style: { marginBottom: '10px' } }, h('span', { class: 'mut' }, r.sub), h('div', { class: 'sp' }), repBtns(() => MK[rep.tab]())));
    box.appendChild(h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, r.cols.map(c => h('th', { class: c.n ? 'n' : '' }, c.h)))), h('tbody', {}, r.rows.length ? r.rows.map(row => h('tr', {}, row.map((v, i) => h('td', { class: (r.cols[i].n ? 'n' : '') + (r.cols[i].h === 'البنود' ? ' small' : '') }, r.cols[i].n ? M(v, r.cols[i].h.includes('باقي') || r.cols[i].h === 'المتبقي' ? (v > 0 ? 'c-bad' : '') : '') : v)))) : h('tr', {}, h('td', { colspan: r.cols.length, class: 'empty' }, rangeBad(rep.from, rep.to) || 'مفيش بيانات في الفترة دي'))), h('tfoot', {}, h('tr', {}, tot.map((v, i) => h('td', { class: r.cols[i].n ? 'n' : '' }, typeof v === 'number' && r.cols[i].n ? M(v) : v))))))); };
  draw();
  return [h('div', { class: 'top' }, h('h1', {}, 'التقارير')), h('div', { class: 'card' }, h('div', { class: 'row filters', style: { alignItems: 'flex-end', marginBottom: '12px' } }, fld('فترة سريعة', presets), fld('من تاريخ', f), fld('إلى تاريخ', tt), only), tabs, box)];
}
// ---- المستخدمون ----
function userDlg(u) {
  const name = inp({ value: u ? u.name : '' }), un = inp({ value: u ? u.username : '', dir: 'ltr', readonly: !!u, placeholder: 'ahmed' }), pw = inp({ type: 'password', autocomplete: 'new-password', placeholder: u ? 'اتركها فاضية لو مش هتغيرها' : '8 حروف على الأقل' });
  const role = h('select', {}, h('option', { value: 'accountant' }, 'محاسب'), h('option', { value: 'manager' }, 'مدير')); role.value = u ? u.role : 'accountant';
  const ck = (label, v) => { const c = h('input', { type: 'checkbox', checked: v }); return { c, el: h('label', { class: 'row', style: { gap: '8px', cursor: 'pointer' } }, c, label) }; };
  const ed = ck('يعدّل العمليات والدفعات والعملاء', u ? u.can_edit !== false : true), dl = ck('يحذف (بسبب مكتوب)', u ? !!u.can_delete : false), rp = ck('يشوف التقارير', u ? u.can_reports !== false : true), mn = ck('يشوف ويسجّل العمال والسيولة (الأجور والخزنة والبنوك)', u ? !!u.can_money : false), ac = ck('الحساب شغال', u ? u.active !== false : true);
  const perms = h('div', { class: 'full card', style: { boxShadow: 'none', display: 'grid', gap: '8px' } }, h('b', {}, 'صلاحيات المحاسب'), ed.el, dl.el, rp.el, mn.el, h('div', { class: 'small mut' }, 'المحاسب يقدر دايمًا يضيف عملاء وعمليات ودفعات ويشوف الحسابات.'));
  const sync = () => { perms.style.display = role.value === 'manager' ? 'none' : ''; }; role.addEventListener('change', sync); sync();
  const m = modal({ title: u ? 'تعديل المستخدم' : 'مستخدم جديد', body: h('div', { class: 'fg' }, fld('الاسم', name), fld('اسم الدخول', un, { hint: '(إنجليزي)' }), fld(u ? 'كلمة سر جديدة' : 'كلمة السر', pw), fld('النوع', role), perms, u ? h('div', { class: 'full' }, ac.el) : null),
    foot: [busyBtn('حفظ', 'pri big', async () => { const b = { name: name.value, username: un.value, role: role.value, can_edit: ed.c.checked, can_delete: dl.c.checked, can_reports: rp.c.checked, can_money: mn.c.checked, active: u ? ac.c.checked : true }; if (pw.value) b.password = pw.value; if (u) await api('PUT', '/api/users/' + u.id, b); else { if (!pw.value) throw new Error('اكتب كلمة السر'); await api('POST', '/api/users', b); } m.close(); toast('تم الحفظ', 'ok'); await load(); render(); }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
}
function pageUsers() {
  const box = h('div', { class: 'empty' }, 'جارٍ التحميل…');
  api('GET', '/api/users').then(r => { box.className = ''; box.innerHTML = ''; box.appendChild(h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'الاسم'), h('th', {}, 'اسم الدخول'), h('th', {}, 'النوع'), h('th', { class: 'hide-m' }, 'الصلاحيات'), h('th', { class: 'hide-m' }, 'آخر دخول'), h('th', {}))), h('tbody', {}, r.users.map(u => h('tr', {}, h('td', {}, h('b', {}, u.name), u.active === false ? h('span', { class: 'badge b-mut', style: { marginRight: '6px' } }, 'موقوف') : null), h('td', {}, h('span', { class: 'num' }, u.username)), h('td', {}, u.role === 'manager' ? h('span', { class: 'badge b-pri' }, 'مدير') : h('span', { class: 'badge b-mut' }, 'محاسب')), h('td', { class: 'hide-m small' }, u.role === 'manager' ? 'كل حاجة' : [u.can_edit !== false ? 'تعديل' : null, u.can_delete ? 'حذف' : null, u.can_reports !== false ? 'تقارير' : null].filter(Boolean).join('، ') || 'إضافة فقط'), h('td', { class: 'hide-m small' }, tshow(u.last_login) || '—'), h('td', {}, h('button', { class: 'btn sm', onclick: () => userDlg(u) }, ic('edit'), 'تعديل')))))))); }).catch(e => { box.textContent = e.message; });
  return [h('div', { class: 'top' }, h('h1', {}, 'المستخدمون'), h('button', { class: 'btn pri big', onclick: () => userDlg() }, ic('plus'), 'مستخدم جديد')), h('div', { class: 'card' }, box)];
}
function pageAudit() {
  const box = h('div', { class: 'empty' }, 'جارٍ التحميل…'); let rows = [], q = '';
  const A = { create: ['إضافة', 'b-ok'], update: ['تعديل', 'b-amb'], delete: ['حذف', 'b-bad'], login: ['دخول', 'b-mut'], setup: ['تهيئة', 'b-pri'], restore: ['استعادة', 'b-bad'], import: ['نقل', 'b-pri'] };
  const draw = () => { box.className = ''; box.innerHTML = ''; const list = rows.filter(r => match(q, r.uname, r.desc, r.reason)).slice(0, 500); box.appendChild(h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'الوقت'), h('th', {}, 'المستخدم'), h('th', {}, 'الحدث'), h('th', {}, 'التفاصيل'))), h('tbody', {}, list.map(r => h('tr', {}, h('td', { class: 'small' }, h('span', { class: 'num' }, tshow(r.at))), h('td', {}, r.uname), h('td', {}, h('span', { class: 'badge ' + (A[r.action] || ['', 'b-mut'])[1] }, (A[r.action] || [r.action])[0])), h('td', { class: 'small' }, r.desc, r.reason ? h('div', { class: 'mut' }, 'السبب: ' + r.reason) : null))))))); };
  api('GET', '/api/audit').then(r => { rows = r.rows; draw(); }).catch(e => { box.textContent = e.message; });
  return [h('div', { class: 'top' }, h('h1', {}, 'سجل التعديلات')), h('div', { class: 'row', style: { marginBottom: '12px' } }, h('div', { class: 'search' }, ic('search'), h('input', { type: 'search', placeholder: 'بحث في السجل…', oninput: e => { q = e.target.value; draw(); } }))), h('div', { class: 'card' }, h('p', { class: 'mut small', style: { marginTop: 0 } }, 'كل إضافة وتعديل وحذف بيتسجل هنا باسم اللي عمله ووقته، ومحدش يقدر يمسحه.'), box)];
}
function pageSettings() {
  const out = [h('div', { class: 'top' }, h('h1', {}, 'الإعدادات'))];
  // حسابي
  const old = inp({ type: 'password', autocomplete: 'current-password' }), nw = inp({ type: 'password', autocomplete: 'new-password' });
  out.push(h('div', { class: 'card', style: { marginBottom: '16px' } }, h('h3', {}, 'حسابي — ' + me().name + ' (' + (isMgr() ? 'مدير' : 'محاسب') + ')'), h('div', { class: 'fg' }, fld('كلمة السر الحالية', old), fld('كلمة السر الجديدة', nw)), h('div', { class: 'row', style: { marginTop: '12px' } }, busyBtn('تغيير كلمة السر', 'pri', async () => { const r = await api('POST', '/api/me/password', { old: old.value, password: nw.value }); TOKEN = r.token; localStorage.setItem('lg_token', TOKEN); old.value = nw.value = ''; toast('تم تغيير كلمة السر', 'ok'); }), h('button', { class: 'btn bad', onclick: logout }, ic('out'), 'تسجيل الخروج'))));
  if (!isMgr()) return out;
  const st = D.settings || {}; const co = inp({ value: st.company || '' }), ph = inp({ value: st.phone || '' }), ad = inp({ value: st.address || '' });
  out.push(h('div', { class: 'card', style: { marginBottom: '16px' } }, h('h3', {}, 'بيانات الورشة (بتظهر في الطباعة)'), h('div', { class: 'fg' }, fld('اسم الورشة', co), fld('التليفون', ph), fld('العنوان', ad, { full: true })), h('div', { style: { marginTop: '12px' } }, busyBtn('حفظ', 'pri', async () => { await api('PUT', '/api/settings', { company: co.value, phone: ph.value, address: ad.value }); toast('تم الحفظ', 'ok'); await load(); render(); }))));
  // أنواع الحسابات
  const nt = inp({ placeholder: 'مثال: حديد، أوراق، نقل', style: { flex: '1', minWidth: '0', padding: '11px 12px', border: '1px solid var(--line)', borderRadius: '12px', minHeight: '46px' } });
  out.push(h('div', { class: 'card', style: { marginBottom: '16px' } }, h('h3', {}, 'أنواع الحسابات'), h('p', { class: 'small mut', style: { marginTop: 0 } }, 'للعملاء اللي بينك وبينهم أكتر من تعامل (زي حديد أو أوراق). كل نوع بيبقى حساب منفصل جوه صفحة العميل، ومش بيدخل في حساب «الشغل». العملاء العاديين مش هيتغير عندهم حاجة.'),
    h('div', { class: 'list' }, h('div', { class: 'it' }, h('div', { class: 'tx' }, h('b', {}, 'الشغل'), h('span', { class: 'small mut' }, 'الحساب الأساسي لكل العملاء')), h('span', { class: 'badge b-mut' }, 'أساسي')),
      [...ATYPES.values()].map(t => h('div', { class: 'it' }, h('div', { class: 'tx' }, h('b', {}, t.name), h('span', { class: 'small mut' }, t.active === false ? 'موقوف (مش هيظهر في حسابات جديدة)' : 'شغال')), h('button', { class: 'btn sm', onclick: async () => { const ni = inp({ value: t.name }); const m = modal({ title: 'تعديل نوع الحساب', body: fld('الاسم', ni), foot: [busyBtn('حفظ', 'pri', async () => { await api('PUT', '/api/accts/' + t.id, { name: ni.value, active: t.active !== false }); m.close(); toast('تم', 'ok'); await load(); render(); })] }); } }, ic('edit')), busyBtn(t.active === false ? 'تشغيل' : 'إيقاف', 'sm' + (t.active === false ? '' : ' bad'), async () => { await api('PUT', '/api/accts/' + t.id, { name: t.name, active: t.active === false }); await load(); render(); })))),
    h('div', { class: 'row', style: { marginTop: '10px', flexWrap: 'nowrap' } }, nt, busyBtn('＋ إضافة', 'pri', async () => { await api('POST', '/api/accts', { name: nt.value }); toast('تم إضافة الحساب', 'ok'); await load(); render(); }))));
  const bl = h('div', { class: 'mut' }, 'جارٍ التحميل…');
  const loadB = () => api('GET', '/api/backups').then(r => { bl.innerHTML = ''; bl.className = ''; bl.appendChild(h('p', { class: 'small mut' }, 'السيرفر بياخد نسخة كاملة كل 24 ساعة تلقائيًا ويحتفظ بآخر ' + r.keep + ' نسخة داخل قاعدة البيانات.')); if (!r.list.length) bl.appendChild(h('div', { class: 'empty' }, 'لسه مفيش نسخ')); else bl.appendChild(h('div', { class: 'tw' }, h('table', {}, h('tbody', {}, r.list.slice(0, 10).map(s => h('tr', {}, h('td', { class: 'small' }, h('span', { class: 'num' }, tshow(s.at))), h('td', {}, s.label), h('td', { class: 'n small' }, Math.ceil(s.bytes / 1024) + ' KB'), h('td', {}, h('button', { class: 'btn sm', onclick: async () => { try { const d = await api('GET', '/api/backups/' + s.id); download('ledger-backup-' + s.at.slice(0, 10) + '.json', new Blob([JSON.stringify(d)], { type: 'application/json' })); } catch (e) { toast(e.message, 'err'); } } }, 'تنزيل')))))))); }).catch(e => { bl.textContent = e.message; });
  const file = h('input', { type: 'file', accept: '.json,application/json', style: { display: 'none' }, onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; let d; try { d = JSON.parse(await f.text()); } catch (x) { return toast('الملف مش نسخة صحيحة', 'err'); } if (!d || d.app !== 'workshop-ledger') return toast('الملف ده مش نسخة من الدفتر', 'err'); if (!(await confirmDlg('هيتم استبدال كل العملاء والعمليات والدفعات الحالية بالنسخة اللي بتاريخ ' + tshow(d.at) + ' (' + d.rows.customers.length + ' عميل). السيرفر هياخد نسخة من الوضع الحالي قبل الاستبدال. متأكد؟', 'استعادة', true))) return; try { await api('POST', '/api/restore', { data: d }); toast('تمت الاستعادة', 'ok'); await load(); render(); } catch (x) { toast(x.message, 'err'); } } });
  out.push(h('div', { class: 'card' }, h('h3', {}, 'النسخ الاحتياطي'), h('div', { class: 'row', style: { marginBottom: '12px' } }, busyBtn('خد نسخة على السيرفر دلوقتي', 'pri', async () => { await api('POST', '/api/backups/take'); toast('تم أخذ نسخة', 'ok'); loadB(); }), busyBtn('نزّل نسخة على الجهاز ده', '', async () => { const d = await api('GET', '/api/backup'); download('ledger-backup-' + today() + '.json', new Blob([JSON.stringify(d)], { type: 'application/json' })); }), h('button', { class: 'btn bad', onclick: () => file.click() }, 'استعادة من ملف'), file), bl));
  loadB();
  // النسخ التلقائي على الكمبيوتر
  const pc = h('div', { class: 'mut' }, 'جارٍ التحميل…');
  const ago = iso => { if (!iso) return ''; const m = Math.round((Date.now() - Date.parse(iso)) / 60000); return m < 60 ? 'من ' + m + ' دقيقة' : m < 1440 ? 'من ' + Math.round(m / 60) + ' ساعة' : 'من ' + Math.round(m / 1440) + ' يوم'; };
  const loadPC = () => api('GET', '/api/backup-key').then(r => { pc.innerHTML = ''; pc.className = '';
    const d = r.last_done; const late = !d || Date.now() - Date.parse(d.at) > 36 * 3600000;
    pc.appendChild(h('div', { class: 'row', style: { marginBottom: '8px' } }, r.active ? h('span', { class: 'badge b-ok' }, 'المفتاح شغال') : h('span', { class: 'badge b-bad' }, 'المفتاح موقوف'), d ? h('span', { class: 'badge ' + (late ? 'b-amb' : 'b-ok') }, 'آخر نسخة اتحفظت على الكمبيوتر: ' + tshow(d.at) + ' (' + ago(d.at) + ')') : h('span', { class: 'badge b-amb' }, 'لسه مفيش نسخة اتحفظت على الكمبيوتر')));
    if (d) pc.appendChild(h('div', { class: 'small mut' }, 'الملف: ', h('span', { class: 'num' }, d.file), ' — ' + Math.ceil(d.bytes / 1024) + ' KB — محفوظ على الكمبيوتر ' + d.kept + ' نسخة' + (d.host ? ' — جهاز ' + d.host : '')));
    if (late && d) pc.appendChild(h('p', { class: 'small c-bad' }, 'بقاله أكتر من يوم ونص من غير نسخة. اتأكد إن الكمبيوتر بيتفتح وعليه نت.'));
    pc.appendChild(h('div', { class: 'row', style: { marginTop: '10px' } }, busyBtn(r.active ? 'مفتاح جديد' : 'اعمل مفتاح النسخ', r.active ? '' : 'pri', async () => { if (r.active && !(await confirmDlg('المفتاح القديم هيتلغى، ولازم تحط الجديد على الكمبيوتر. تكمل؟'))) return; const k = await api('POST', '/api/backup-key/new'); const box = inp({ value: k.key, readonly: true, dir: 'ltr' }); modal({ title: 'المفتاح الجديد', body: [h('p', {}, 'انسخ المفتاح ده (Ctrl+C)، وبعدين على الكمبيوتر افتح فولدر «نسخ-احتياطية» واضغط دبل كليك على «تفعيل-النسخ-التلقائي.bat» والصقه لما يطلبه. المفتاح مش هيظهر تاني.'), box, h('button', { class: 'btn pri', style: { marginTop: '10px' }, onclick: async () => { try { await navigator.clipboard.writeText(k.key); toast('اتنسخ', 'ok'); } catch (e) { box.select(); document.execCommand('copy'); toast('اتنسخ', 'ok'); } } }, 'نسخ المفتاح')] }); setTimeout(() => box.select(), 100); loadPC(); }), r.active ? busyBtn('إيقاف المفتاح', 'bad', async () => { if (!(await confirmDlg('النسخ التلقائي على الكمبيوتر هيقف لحد ما تعمل مفتاح جديد. تكمل؟', 'إيقاف', true))) return; await api('POST', '/api/backup-key/off'); loadPC(); }) : null));
  }).catch(e => { pc.textContent = e.message; });
  out.push(h('div', { class: 'card', style: { marginTop: '16px' } }, h('h3', {}, 'النسخ التلقائي على الكمبيوتر و OneDrive'), h('p', { class: 'small mut', style: { marginTop: 0 } }, 'برنامج صغير على كمبيوتر الورشة بينزّل نسخة كاملة مرتين في اليوم في فولدر «نسخ-احتياطية»، والفولدر ده متزامن مع OneDrive. المفتاح بيقدر ينزّل نسخة بس، مايقدرش يعدّل أو يمسح حاجة.'), pc));
  loadPC();
  return out;
}
// ================= العمال والسيولة =================
// أسبوع القبض: من الخميس للأربع (6 أيام شغل، الجمعة إجازة) والقبض يوم الأربع
const canMoney = () => isMgr() || !!(me() && me().can_money);
const BOXES = () => (D.boxes || []).filter(b => !b.deleted);
const boxName = id => (BOXES().find(b => b.id === id) || {}).name || '';
const dowI = d => new Date(d + 'T00:00:00Z').getUTCDay();
const wkEnd = d => addDays(d, (3 - dowI(d) + 7) % 7);
const WDAYS = 6;
const DAYN = ['الحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
const WKN = { absent: 'غياب', bonus: 'زيادة', deduct: 'خصم', advance: 'سلفة', repay: 'رد سلفة' };
const WORKERS = () => (D.workers || []).filter(w => !w.deleted);
const WLOG = () => (D.wlog || []).filter(l => !l.deleted);
const PAYR = () => (D.payrolls || []).filter(p => !p.deleted);
const workerById = id => WORKERS().find(w => w.id === id);
const weekLbl = wk => 'من الخميس ' + dshow(addDays(wk, -6)).slice(0, 5) + ' للأربع ' + dshow(wk);
function wcalc(w, week) {
  const logs = WLOG().filter(l => l.worker === w.id && l.week === week);
  const absent = logs.filter(l => l.kind === 'absent').reduce((a, l) => a + l.days, 0);
  const bonus = logs.filter(l => l.kind === 'bonus').reduce((a, l) => a + l.amount, 0), deduct = logs.filter(l => l.kind === 'deduct').reduce((a, l) => a + l.amount, 0);
  const abs_amt = Math.round(w.wage * Math.min(absent, WDAYS) / WDAYS);
  return { wage: w.wage, absent, abs_amt, bonus, deduct, gross: w.wage - abs_amt + bonus - deduct, logs };
}
const advOut = wid => WLOG().filter(l => l.worker === wid).reduce((t, l) => t + (l.kind === 'advance' ? l.amount : l.kind === 'repay' ? -l.amount : 0), 0) - PAYR().filter(p => p.worker === wid).reduce((t, p) => t + (p.adv || 0), 0);
// القسط المقترح: كل سلفة مفتوحة بقسطها (الأقدم يتسدد الأول)
function advSuggest(wid) {
  const advs = WLOG().filter(l => l.worker === wid && l.kind === 'advance').sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  let back = WLOG().filter(l => l.worker === wid && l.kind === 'repay').reduce((t, l) => t + l.amount, 0) + PAYR().filter(p => p.worker === wid).reduce((t, p) => t + (p.adv || 0), 0); let s = 0;
  for (const a of advs) { const rem = Math.max(0, a.amount - back); back = Math.max(0, back - a.amount); if (rem > 0) s += Math.min(a.per_week || 0, rem); }
  return Math.min(s, Math.max(0, advOut(wid)));
}
const paidOf = (wid, week) => PAYR().find(p => p.worker === wid && p.week === week);
// حركات كل خزنة / بنك (اللي تاريخها من يوم رصيد البداية وبعده بس)
function boxLines(b) {
  const L = [], ok = d => d >= b.since;
  for (const p of D.payments) if (!p.deleted && p.box === b.id && ok(p.date) && CUST.has(p.customer)) L.push({ d: p.date, at: p.created_at, k: 'pay', desc: (pDir(p) === 'out' ? 'دفعتله: ' : 'دفعة من ') + custLbl(p, 1) + (p.notes ? ' — ' + p.notes : ''), amt: pDir(p) === 'out' ? -p.amount : p.amount, href: '#/c/' + p.customer });
  for (const m of D.moves || []) { if (m.deleted || !ok(m.date)) continue; if (m.box === b.id) L.push({ d: m.date, at: m.created_at, k: 'move', m, desc: m.kind === 'xfer' ? 'تحويل إلى ' + boxName(m.to) : (m.kind === 'in' ? 'إيداع: ' : 'مصروف: ') + m.note, amt: m.kind === 'in' ? m.amount : -m.amount }); if (m.kind === 'xfer' && m.to === b.id) L.push({ d: m.date, at: m.created_at, k: 'move', m, desc: 'تحويل من ' + boxName(m.box), amt: m.amount }); }
  for (const m of D.pmoves || []) if (!m.deleted && m.box === b.id && ok(m.date) && m.kind !== 'spend') { const pr = (D.partners || []).find(x => x.id === m.partner); L.push({ d: m.date, at: m.created_at, k: 'pm', desc: (m.kind === 'take' ? 'أخد ' : 'رجّع ') + (pr ? pr.name : '') + (m.note ? ' — ' + m.note : ''), amt: m.kind === 'take' ? -m.amount : m.amount, href: '#/p/' + m.partner }); }
  for (const l of WLOG()) if (l.box === b.id && ok(l.date) && (l.kind === 'advance' || l.kind === 'repay')) { const w = workerById(l.worker); L.push({ d: l.date, at: l.created_at, k: 'wl', desc: (l.kind === 'advance' ? 'سلفة لـ ' : 'رد سلفة من ') + (w ? w.name : ''), amt: l.kind === 'advance' ? -l.amount : l.amount, href: '#/w/' + l.worker }); }
  for (const p of PAYR()) if (p.box === b.id && ok(p.date)) { const w = workerById(p.worker); L.push({ d: p.date, at: p.created_at, k: 'pr', desc: 'قبض ' + (w ? w.name : '') + ' — أسبوع ' + dshow(p.week).slice(0, 5), amt: -p.net, href: '#/w/' + p.worker }); }
  L.sort((x, y) => x.d.localeCompare(y.d) || String(x.at).localeCompare(String(y.at)));
  let bal = (b.neg ? -1 : 1) * (b.opening || 0); for (const x of L) { bal += x.amt; x.bal = bal; }
  return { lines: L, bal, open: (b.neg ? -1 : 1) * (b.opening || 0) };
}
const boxBal = b => boxLines(b).bal;
const boxOpts = (cur, withNone) => (withNone ? [h('option', { value: '' }, 'مش محدد')] : []).concat(BOXES().filter(b => b.active !== false || b.id === cur).map(b => h('option', { value: b.id }, (b.kind === 'bank' ? '🏦 ' : '💵 ') + b.name)));
const defBox = () => { const a = BOXES().filter(b => b.active !== false); return (a.find(b => b.kind === 'cash') || a[0] || {}).id || ''; };
function boxSel(cur, withNone) { const s = h('select', {}, boxOpts(cur, withNone)); s.value = cur == null ? String(defBox()) : String(cur || ''); return s; }

// ---------- نوافذ العمال ----------
function workerDlg(w) {
  const name = inp({ value: w ? w.name : '', placeholder: 'اسم العامل' }), wage = moneyInp(w ? w.wage : ''), phone = inp({ value: w ? w.phone : '', inputmode: 'tel', placeholder: 'اختياري' }), start = dateInp({ value: w ? w.start : today() }), notes = inp({ value: w ? w.notes : '', placeholder: 'اختياري' });
  const daily = h('div', { class: 'small mut' }); const upd = () => { const v = toP(wage.value); daily.textContent = v > 0 ? 'اليومية = ' + fm(Math.round(v / WDAYS)) + ' (الأسبوع ' + WDAYS + ' أيام شغل، الجمعة إجازة)' : ''; }; wage.addEventListener('input', upd); upd();
  const act = h('input', { type: 'checkbox', checked: w ? w.active !== false : true });
  const m = modal({ title: w ? 'تعديل بيانات ' + w.name : 'عامل جديد', body: h('div', { class: 'fg' }, fld('الاسم', name), fld('أجر الأسبوع', h('div', {}, wage, daily)), fld('الموبايل', phone), fld('بدأ الشغل من', start), fld('ملاحظات', notes, { full: true }), w ? h('label', { class: 'row full', style: { gap: '8px', cursor: 'pointer' } }, act, 'لسه شغال معانا (شيل العلامة لو ساب الشغل)') : null, w ? h('p', { class: 'small mut full', style: { margin: 0 } }, 'تغيير الأجر بيسري على الأسابيع اللي لسه متقبضتش بس.') : null),
    foot: [busyBtn('حفظ', 'pri big', async () => { const v = toP(wage.value); if (!v || Number.isNaN(v)) throw new Error('اكتب أجر الأسبوع'); const b = { name: name.value, wage: v, phone: phone.value, start: start.value, notes: notes.value, active: w ? act.checked : true }; if (w) await api('PUT', '/api/workers/' + w.id, b); else { const r = await api('POST', '/api/workers', b); w = { id: r.id }; } m.close(); toast('تم الحفظ', 'ok'); await load(); render(); }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
  setTimeout(() => name.focus(), 60);
}
const workerSel = cur => { const s = h('select', {}, WORKERS().filter(w => w.active !== false || w.id === cur).map(w => h('option', { value: w.id }, w.name))); if (cur) s.value = String(cur); return s; };
// الغياب: تختار الأيام من الأسبوع (دوسة = غايب، دوستين = نص يوم)
function absentDlg(wid, week) {
  if (!WORKERS().some(w => w.active !== false)) return toast('ضيف عامل الأول', 'err');
  const ws = workerSel(wid); week = week || wkEnd(today()); const daysBox = h('div', { class: 'days' }); const wkL = h('b', {}); let pick = new Map();
  const draw = () => { pick = new Map(); daysBox.innerHTML = ''; wkL.textContent = weekLbl(week); const w = workerById(Number(ws.value)); const paid = w && paidOf(w.id, week);
    for (let i = -6; i <= 0; i++) { const d = addDays(week, i); if (dowI(d) === 5) continue; const ex = WLOG().find(l => l.worker === Number(ws.value) && l.kind === 'absent' && l.date === d);
      const b = h('button', { type: 'button', class: 'day' + (ex ? ' ex' : ''), disabled: ex || paid || d > today() ? true : null }, h('b', {}, DAYN[dowI(d)]), h('span', { class: 'num small' }, dshow(d).slice(0, 5)), h('i', {}, ex ? (ex.days === 1 ? 'غايب' : 'نص يوم') + ' ✓' : d > today() ? 'لسه' : 'حاضر'));
      if (!ex && !paid) b.addEventListener('click', () => { const v = pick.get(d) || 0; const n = v === 0 ? 1 : v === 1 ? 0.5 : 0; if (n) pick.set(d, n); else pick.delete(d); b.className = 'day' + (n === 1 ? ' on' : n ? ' half' : ''); b.querySelector('i').textContent = n === 1 ? 'غايب' : n ? 'نص يوم' : 'حاضر'; });
      daysBox.appendChild(b); }
    if (paid) daysBox.appendChild(h('div', { class: 'small c-bad full' }, 'الأسبوع ده اتقبض خلاص.')); };
  const nav = n => { week = addDays(week, 7 * n); draw(); };
  ws.addEventListener('change', draw); draw();
  const m = modal({ title: 'تسجيل غياب', body: h('div', { class: 'fg' }, fld('العامل', ws, { full: true }), h('div', { class: 'full row wkbar' }, h('button', { type: 'button', class: 'btn sm', onclick: () => nav(-1) }, '→ اللي قبله'), wkL, h('button', { type: 'button', class: 'btn sm', onclick: () => nav(1) }, 'اللي بعده ←')), h('div', { class: 'full small mut' }, 'دوس على اليوم مرة = غايب يوم، مرتين = نص يوم، تالت مرة = يلغي.'), h('div', { class: 'full' }, daysBox)),
    foot: [busyBtn('حفظ الغياب', 'pri big', async () => { if (!pick.size) throw new Error('اختار يوم الغياب'); for (const [d, n] of pick) await api('POST', '/api/wlog', { worker: Number(ws.value), kind: 'absent', date: d, days: n }); m.close(); toast('تم تسجيل الغياب', 'ok'); await load(); render(); }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
}
function wlogDlg(kind, wid) {
  if (!WORKERS().some(w => w.active !== false)) return toast('ضيف عامل الأول', 'err');
  const ws = workerSel(wid); const ks = h('select', {}, h('option', { value: 'bonus' }, 'زيادة (مكافأة / سهر)'), h('option', { value: 'deduct' }, 'خصم (جزاء / غيره)')); ks.value = kind === 'deduct' ? 'deduct' : 'bonus';
  const amount = moneyInp(''), date = dateInp({ value: today() }), note = inp({ placeholder: kind === 'advance' ? 'اختياري' : kind === 'repay' ? 'اختياري' : 'مثال: سهر يوم الاتنين' }), per = moneyInp(''), bx = boxSel(null, true);
  const info = h('div', { class: 'small mut' }); const upd = () => { const w = workerById(Number(ws.value)); const o = w ? advOut(w.id) : 0; info.textContent = kind === 'advance' || kind === 'repay' ? (o > 0 ? 'باقي عليه سلف: ' + fm(o) : 'مفيش عليه سلف دلوقتي') : ''; }; ws.addEventListener('change', upd); upd();
  const isB = kind === 'bonus' || kind === 'deduct'; const hasBox = BOXES().length && (kind === 'advance' || kind === 'repay');
  const m = modal({ title: kind === 'advance' ? 'سلفة لعامل' : kind === 'repay' ? 'رد سلفة (العامل رجّع فلوس)' : 'زيادة أو خصم', body: h('div', { class: 'fg' }, fld('العامل', h('div', {}, ws, info), { full: true }), isB ? fld('النوع', ks) : null, fld('المبلغ', amount), fld('التاريخ', date), kind === 'advance' ? fld('يتخصم منه كل أسبوع', per, { hint: '(سيبه فاضي لو هتحدد وقت القبض)' }) : null, hasBox ? fld(kind === 'advance' ? 'اتدفعت من' : 'اتحطت في', bx) : null, fld(isB ? 'السبب' : 'ملاحظات', note, { full: true }), isB ? h('p', { class: 'small mut full', style: { margin: 0 } }, 'بتتحسب في أسبوع القبض اللي فيه التاريخ ده.') : null),
    foot: [busyBtn('حفظ', 'pri big', async () => { const a = toP(amount.value); if (!a || Number.isNaN(a)) throw new Error('اكتب المبلغ'); if (!date.value) throw new Error('اكتب التاريخ صح'); const pw = toP(per.value); if (Number.isNaN(pw)) throw new Error('القسط غير صحيح');
      await api('POST', '/api/wlog', { worker: Number(ws.value), kind: isB ? ks.value : kind, amount: a, date: date.value, note: note.value, per_week: pw || 0, box: hasBox && bx.value ? Number(bx.value) : null }); m.close(); toast('تم الحفظ', 'ok'); await load(); render(); }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
  setTimeout(() => amount.focus(), 60);
}
// قبض الأسبوع لكل العمال مرة واحدة
function payrollDlg(week, onlyId) {
  const list = WORKERS().filter(w => (w.active !== false || onlyId === w.id) && !paidOf(w.id, week) && (!onlyId || w.id === onlyId) && (!w.start || w.start <= week));
  if (!list.length) return toast('كل العمال اتقبضوا الأسبوع ده', 'ok');
  const rows = list.map(w => { const c = wcalc(w, week); const o = advOut(w.id); const ck = h('input', { type: 'checkbox', checked: true }); const adv = moneyInp(advSuggest(w.id) || '', { style: { maxWidth: '110px' } }); const net = h('b', { class: 'num money' }); return { w, c, o, ck, adv, net }; });
  const tot = h('b', { class: 'num money' });
  const upd = () => { let t = 0; for (const r of rows) { const a = toP(r.adv.value) || 0; const n = r.c.gross - (Number.isNaN(a) ? 0 : a); r.net.textContent = fm(n); r.net.style.color = n < 0 ? 'var(--bad)' : ''; if (r.ck.checked) t += n; } tot.textContent = fm(t); };
  rows.forEach(r => { r.adv.addEventListener('input', upd); r.ck.addEventListener('change', upd); }); upd();
  const bx = BOXES().length ? boxSel(null, true) : null; const pd = dateInp({ value: week <= today() ? week : today() });
  const tb = h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'يتقبض'), h('th', {}, 'العامل'), h('th', { class: 'n' }, 'الأجر'), h('th', { class: 'n' }, 'غياب'), h('th', { class: 'n' }, 'زيادة / خصم'), h('th', { class: 'n' }, 'يتخصم سلفة'), h('th', { class: 'n' }, 'الصافي'))),
    h('tbody', {}, rows.map(r => h('tr', {}, h('td', {}, r.ck), h('td', {}, h('b', {}, r.w.name)), h('td', { class: 'n' }, M(r.c.wage)), h('td', { class: 'n' }, r.c.absent ? [r.c.absent + ' يوم ', h('span', { class: 'c-bad', dir: 'ltr' }, '-', M(r.c.abs_amt))] : '—'), h('td', { class: 'n' }, r.c.bonus || r.c.deduct ? [r.c.bonus ? h('span', { class: 'c-ok', dir: 'ltr' }, '+', M(r.c.bonus)) : null, r.c.bonus && r.c.deduct ? ' ' : null, r.c.deduct ? h('span', { class: 'c-bad', dir: 'ltr' }, '-', M(r.c.deduct)) : null] : '—'), h('td', { class: 'n' }, r.o > 0 ? h('div', {}, r.adv, h('div', { class: 'small mut' }, 'عليه ' + fm(r.o))) : '—'), h('td', { class: 'n' }, r.net))))));
  const m = modal({ title: 'قبض الأسبوع — ' + weekLbl(week), wide: true, body: [tb, h('div', { class: 'fg', style: { marginTop: '12px' } }, fld('تاريخ القبض', pd), bx ? fld('اتدفع من', bx) : null, h('div', { class: 'full row', style: { fontSize: '18px' } }, 'الإجمالي: ', tot, ' ج.م'))],
    foot: [busyBtn('تأكيد القبض', 'ok big', async () => { const lines = []; for (const r of rows) { if (!r.ck.checked) continue; const a = toP(r.adv.value); if (Number.isNaN(a)) throw new Error('قسط السلفة غير صحيح لـ ' + r.w.name); if ((a || 0) > r.o) throw new Error('قسط السلفة لـ ' + r.w.name + ' أكبر من اللي عليه'); if (r.c.gross - (a || 0) < 0) throw new Error('صافي ' + r.w.name + ' بالسالب'); lines.push({ worker: r.w.id, adv: a || 0 }); } if (!lines.length) throw new Error('اختار عامل واحد على الأقل'); if (!pd.value) throw new Error('اكتب التاريخ صح');
      const res = await api('POST', '/api/payrolls', { week, date: pd.value, box: bx && bx.value ? Number(bx.value) : null, lines }); m.close(); toast('تم قبض ' + res.n + ' عامل بإجمالي ' + fm(res.total), 'ok'); await load(); render(); }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
  labelTables(document);
}
async function delWlog(l) { const w = workerById(l.worker); const r = await reasonDlg('حذف ' + WKN[l.kind], (w ? w.name : '') + ' — ' + (l.kind === 'absent' ? l.days + ' يوم بتاريخ ' + dshow(l.date) : fm(l.amount))); if (!r) return; try { await api('POST', '/api/wlog/' + l.id + '/delete', { reason: r }); toast('تم الحذف', 'ok'); await load(); render(); } catch (e) { toast(e.message, 'err'); } }
async function delPayroll(p) { const w = workerById(p.worker); const r = await reasonDlg('إلغاء القبض', (w ? w.name : '') + ' — ' + weekLbl(p.week) + ' — صافي ' + fm(p.net) + '. الأسبوع هيرجع مفتوح تعدّل فيه.'); if (!r) return; try { await api('POST', '/api/payrolls/' + p.id + '/delete', { reason: r }); toast('تم إلغاء القبض', 'ok'); await load(); render(); } catch (e) { toast(e.message, 'err'); } }

// ---------- صفحة العمال ----------
let wkLeft = false;
function weekRow(w, week) { const p = paidOf(w.id, week); if (p) return { w, p, wage: p.wage, absent: p.absent, abs_amt: p.abs_amt, bonus: p.bonus, deduct: p.deduct, adv: p.adv, net: p.net }; const c = wcalc(w, week); const adv = advSuggest(w.id); return { w, p: null, wage: c.wage, absent: c.absent, abs_amt: c.abs_amt, bonus: c.bonus, deduct: c.deduct, adv, net: c.gross - adv }; }
function weekRep(week, rows) { return { file: 'payroll-' + week, title: 'كشف قبض العمال', sub: 'أسبوع ' + weekLbl(week), summary: [['عدد العمال', String(rows.length)], ['إجمالي الصافي', fm(rows.reduce((t, r) => t + r.net, 0))], ['اتقبض', fm(rows.filter(r => r.p).reduce((t, r) => t + r.net, 0))]], cols: [{ h: 'العامل' }, { h: 'الأجر', n: 1, w: 130 }, { h: 'غياب (يوم)', w: 110 }, { h: 'خصم الغياب', n: 1, w: 130 }, { h: 'زيادة', n: 1, w: 110 }, { h: 'خصم', n: 1, w: 110 }, { h: 'سلفة', n: 1, w: 110 }, { h: 'الصافي', n: 1, w: 140 }, { h: 'الحالة', w: 120 }], rows: rows.map(r => [r.w.name, r.wage, r.absent ? String(r.absent) : '', r.abs_amt || '', r.bonus || '', r.deduct || '', r.adv || '', r.net, r.p ? 'اتقبض ' + dshow(r.p.date).slice(0, 5) : 'لسه']), foot: ['الإجمالي', rows.reduce((t, r) => t + r.wage, 0), '', rows.reduce((t, r) => t + r.abs_amt, 0), rows.reduce((t, r) => t + r.bonus, 0), rows.reduce((t, r) => t + r.deduct, 0), rows.reduce((t, r) => t + r.adv, 0), rows.reduce((t, r) => t + r.net, 0), ''] }; }
function pageWorkers(q) {
  if (!canMoney()) return [h('div', { class: 'empty' }, 'الصفحة دي للمدير أو اللي المدير يسمحله')];
  const week = q.w && /^\d{4}-\d{2}-\d{2}$/.test(q.w) && q.w >= '2000-01-01' && q.w <= '2100-12-31' ? wkEnd(q.w) : wkEnd(today());
  const ws = WORKERS().filter(w => (w.active !== false && (!w.start || w.start <= week)) || paidOf(w.id, week) || (wkLeft && w.active === false));
  const rows = ws.map(w => weekRow(w, week)).sort((a, b) => a.w.name.localeCompare(b.w.name, 'ar'));
  const left = WORKERS().filter(w => w.active === false).length; const unpaid = rows.filter(r => !r.p && r.w.active !== false);
  const advAll = WORKERS().reduce((t, w) => t + Math.max(0, advOut(w.id)), 0);
  const navW = n => go('#/workers?w=' + addDays(week, 7 * n));
  return [h('div', { class: 'top' }, h('h1', {}, 'العمال'), h('button', { class: 'btn pri big', onclick: () => workerDlg() }, ic('plus'), 'عامل جديد')),
    h('div', { class: 'card wkbar-card' }, h('div', { class: 'row wkbar' }, h('button', { class: 'btn sm', onclick: () => navW(-1) }, '→ الأسبوع اللي فات'), h('div', { class: 'wk-t' }, h('div', { class: 'small mut' }, 'أسبوع القبض (القبض يوم الأربع)'), h('b', {}, weekLbl(week))), h('button', { class: 'btn sm', onclick: () => navW(1) }, 'اللي بعده ←'), week !== wkEnd(today()) ? h('button', { class: 'btn sm pri', onclick: () => go('#/workers') }, 'الأسبوع ده') : null)),
    h('div', { class: 'grid g4', style: { margin: '16px 0' } }, kpi('عدد العمال', String(rows.filter(r => r.w.active !== false).length), left ? left + ' ساب الشغل' : 'شغالين', 'pri', 'team'), kpi('صافي أجور الأسبوع', M(rows.reduce((t, r) => t + r.net, 0)), 'بعد الغياب والخصم والسلف', 'sky', 'money'), kpi('فاضل يتقبض', M(unpaid.reduce((t, r) => t + r.net, 0)), unpaid.length ? unpaid.length + ' عامل لسه' : 'كله اتقبض 👌', unpaid.length ? 'bad' : 'ok', 'due'), kpi('سلف عند العمال', M(advAll), 'لسه متسددتش', 'amb', 'pay')),
    h('div', { class: 'row', style: { marginBottom: '12px' } }, h('button', { class: 'btn', onclick: () => absentDlg(null, week) }, '🚫 تسجيل غياب'), h('button', { class: 'btn', onclick: () => wlogDlg('bonus') }, '± زيادة أو خصم'), h('button', { class: 'btn', onclick: () => wlogDlg('advance') }, '💸 سلفة'), unpaid.length ? h('button', { class: 'btn ok', onclick: () => payrollDlg(week) }, ic('pay'), 'قبض الأسبوع (' + unpaid.length + ')') : null, h('div', { class: 'sp' }), rows.length ? repBtns(() => weekRep(week, rows)) : null),
    rows.length ? h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'العامل'), h('th', { class: 'n' }, 'الأجر'), h('th', { class: 'n' }, 'الغياب'), h('th', { class: 'n' }, 'زيادة / خصم'), h('th', { class: 'n' }, 'سلفة'), h('th', { class: 'n' }, 'الصافي'), h('th', {}, 'الحالة'))),
      h('tbody', {}, rows.map(r => h('tr', { class: 'click', onclick: e => { if (e.target.closest('button')) return; go('#/w/' + r.w.id); } }, h('td', {}, h('b', {}, r.w.name), r.w.active === false ? h('span', { class: 'badge b-mut', style: { marginRight: '6px' } }, 'ساب') : null), h('td', { class: 'n' }, M(r.wage)), h('td', { class: 'n' }, r.absent ? [r.absent + ' يوم ', h('span', { class: 'c-bad', dir: 'ltr' }, '-', M(r.abs_amt))] : '—'), h('td', { class: 'n' }, r.bonus || r.deduct ? [r.bonus ? h('span', { class: 'c-ok', dir: 'ltr' }, '+', M(r.bonus)) : null, r.bonus && r.deduct ? ' ' : null, r.deduct ? h('span', { class: 'c-bad', dir: 'ltr' }, '-', M(r.deduct)) : null] : '—'), h('td', { class: 'n' }, r.adv ? h('span', { class: 'c-bad', dir: 'ltr' }, '-', M(r.adv)) : '—'), h('td', { class: 'n' }, h('b', {}, M(r.net))), h('td', {}, r.p ? h('span', { class: 'badge b-ok' }, 'اتقبض ' + dshow(r.p.date).slice(0, 5)) : h('button', { class: 'btn sm ok', onclick: () => payrollDlg(week, r.w.id) }, 'اقبض'))))),
      h('tfoot', {}, h('tr', {}, h('td', {}, rows.length + ' عامل'), h('td', { class: 'n' }, M(rows.reduce((t, r) => t + r.wage, 0))), h('td', { class: 'n' }, M(rows.reduce((t, r) => t + r.abs_amt, 0))), h('td', { class: 'n' }, M(rows.reduce((t, r) => t + r.bonus - r.deduct, 0))), h('td', { class: 'n' }, M(rows.reduce((t, r) => t + r.adv, 0))), h('td', { class: 'n' }, M(rows.reduce((t, r) => t + r.net, 0))), h('td', {}, ''))))) : h('div', { class: 'card empty' }, WORKERS().length ? 'مفيش عمال في الأسبوع ده' : 'لسه مفيش عمال. اضغط «عامل جديد» واكتب اسمه وأجره في الأسبوع.'),
    left ? h('label', { class: 'row small mut', style: { marginTop: '10px', gap: '8px', cursor: 'pointer' } }, h('input', { type: 'checkbox', checked: wkLeft, onchange: e => { wkLeft = e.target.checked; render(); } }), 'اعرض اللي سابوا الشغل (' + left + ')') : null,
    h('p', { class: 'small mut', style: { marginTop: '12px' } }, 'اليومية = أجر الأسبوع ÷ ' + WDAYS + '. الغياب والزيادة والخصم بيتحسبوا في أسبوع تاريخهم، وقسط السلفة بيتخصم وقت القبض (تقدر تغيّره).')];
}
function workerRep(w) {
  const L = []; for (const l of WLOG().filter(l => l.worker === w.id)) L.push({ d: l.date, t: WKN[l.kind], desc: (l.kind === 'absent' ? (l.days === 1 ? 'يوم' : 'نص يوم') + ' — ' + DAYN[dowI(l.date)] : '') + (l.note ? (l.kind === 'absent' ? ' — ' : '') + l.note : '') + (l.kind === 'advance' && l.per_week ? ' (القسط ' + fm(l.per_week) + ' في الأسبوع)' : ''), amt: l.kind === 'absent' ? '' : l.amount, adv: l.kind === 'advance' ? l.amount : l.kind === 'repay' ? -l.amount : 0 });
  for (const p of PAYR().filter(p => p.worker === w.id)) L.push({ d: p.date, t: 'قبض', desc: 'أسبوع ' + weekLbl(p.week) + (p.adv ? ' — اتخصم سلفة ' + fm(p.adv) : ''), amt: p.net, adv: -(p.adv || 0) });
  L.sort((a, b) => a.d.localeCompare(b.d)); let o = 0; for (const x of L) { o += x.adv; x.o = o; }
  return { file: 'worker-' + w.id, title: 'كشف حساب العامل: ' + w.name, sub: 'أجر الأسبوع ' + fm(w.wage) + ' — اليومية ' + fm(Math.round(w.wage / WDAYS)), summary: [['اتقبض لحد دلوقتي', fm(PAYR().filter(p => p.worker === w.id).reduce((t, p) => t + p.net, 0))], ['باقي عليه سلف', fm(Math.max(0, advOut(w.id)))]], cols: [{ h: 'التاريخ', w: 140 }, { h: 'النوع', w: 110 }, { h: 'البيان' }, { h: 'المبلغ', n: 1, w: 140 }, { h: 'باقي السلفة', n: 1, w: 150 }], rows: L.map(x => [dshow(x.d), x.t, x.desc, x.amt, x.o]) };
}
function pageWorker(id) {
  if (!canMoney()) return [h('div', { class: 'empty' }, 'الصفحة دي للمدير أو اللي المدير يسمحله')];
  const w = workerById(id); if (!w) return [h('div', { class: 'empty' }, 'العامل مش موجود'), h('a', { class: 'btn', href: '#/workers' }, 'رجوع للعمال')];
  const o = advOut(w.id); const logs = WLOG().filter(l => l.worker === w.id).sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id); const prs = PAYR().filter(p => p.worker === w.id).sort((a, b) => b.week.localeCompare(a.week));
  const cw = wkEnd(today()); const cur = weekRow(w, cw);
  return [h('div', { class: 'top' }, h('a', { class: 'btn sm ghost', href: '#/workers' }, ic('back'), 'العمال'), h('h1', {}, w.name), w.active === false ? h('span', { class: 'badge b-mut' }, 'ساب الشغل') : null, h('div', { class: 'sp' }), can('edit') ? h('button', { class: 'btn sm', onclick: () => workerDlg(w) }, ic('edit'), 'تعديل') : null),
    h('div', { class: 'grid g4', style: { marginBottom: '16px' } }, kpi('أجر الأسبوع', M(w.wage), 'اليومية ' + fm(Math.round(w.wage / WDAYS)), 'pri', 'money'), kpi('الأسبوع ده', M(cur.net), cur.p ? 'اتقبض' : (cur.absent ? 'غياب ' + cur.absent + ' يوم • ' : '') + 'لسه متقبضش', cur.p ? 'ok' : 'sky', 'team'), kpi('باقي عليه سلف', M(Math.max(0, o)), o > 0 ? 'القسط الجاي ' + fm(advSuggest(w.id)) : 'مفيش سلف', o > 0 ? 'amb' : 'ok', 'pay'), kpi('بدأ الشغل', h('span', { class: 'num' }, dshow(w.start) || '—'), w.phone || 'من غير رقم', 'mut', 'log')),
    w.active !== false ? h('div', { class: 'row', style: { marginBottom: '14px' } }, h('button', { class: 'btn', onclick: () => absentDlg(w.id, cw) }, '🚫 غياب'), h('button', { class: 'btn', onclick: () => wlogDlg('bonus', w.id) }, '± زيادة أو خصم'), h('button', { class: 'btn', onclick: () => wlogDlg('advance', w.id) }, '💸 سلفة'), o > 0 ? h('button', { class: 'btn', onclick: () => wlogDlg('repay', w.id) }, '↩ رد سلفة') : null, !cur.p ? h('button', { class: 'btn ok', onclick: () => payrollDlg(cw, w.id) }, 'قبض الأسبوع ده') : null, h('div', { class: 'sp' }), repBtns(() => workerRep(w))) : h('div', { class: 'row', style: { marginBottom: '14px' } }, o > 0 ? h('button', { class: 'btn', onclick: () => wlogDlg('repay', w.id) }, '↩ رد سلفة') : null, h('div', { class: 'sp' }), repBtns(() => workerRep(w))),
    h('div', { class: 'grid g2' },
      h('div', { class: 'card dcard' }, h('h3', {}, 'الغياب والزيادة والخصم والسلف'), logs.length ? h('div', { class: 'list' }, logs.map(l => h('div', { class: 'it' }, h('div', { class: 'av' + (l.kind === 'bonus' || l.kind === 'repay' ? ' pay' : '') }, l.kind === 'absent' ? '🚫' : l.kind === 'advance' ? '💸' : l.kind === 'repay' ? '↩' : l.kind === 'bonus' ? '+' : '−'), h('div', { class: 'tx' }, h('b', {}, WKN[l.kind] + (l.kind === 'absent' ? ' — ' + (l.days === 1 ? 'يوم' : 'نص يوم') : '')), h('span', { class: 'small mut' }, DAYN[dowI(l.date)] + ' ' + dshow(l.date) + (l.note ? ' • ' + l.note : '') + (l.kind === 'advance' && l.per_week ? ' • القسط ' + fm(l.per_week) : '') + (l.box ? ' • ' + boxName(l.box) : ''))), l.amount ? M(l.amount, l.kind === 'bonus' || l.kind === 'repay' ? 'c-ok' : 'c-bad') : M(Math.round(w.wage * l.days / WDAYS), 'c-bad'), can('delete') && !(l.week && paidOf(w.id, l.week)) ? h('button', { class: 'btn sm ghost', title: 'حذف', onclick: () => delWlog(l) }, ic('trash')) : null))) : h('div', { class: 'empty' }, 'مفيش حاجة متسجلة')),
      h('div', { class: 'card dcard' }, h('h3', {}, 'القبض'), prs.length ? h('div', { class: 'list' }, prs.map(p => h('div', { class: 'it' }, h('div', { class: 'av pay' }, ic('pay')), h('div', { class: 'tx' }, h('b', {}, weekLbl(p.week)), h('span', { class: 'small mut' }, 'الأجر ' + fm(p.wage) + (p.absent ? ' • غياب ' + p.absent + ' يوم (-' + fm(p.abs_amt) + ')' : '') + (p.bonus ? ' • زيادة ' + fm(p.bonus) : '') + (p.deduct ? ' • خصم ' + fm(p.deduct) : '') + (p.adv ? ' • سلفة ' + fm(p.adv) : '') + (p.box ? ' • من ' + boxName(p.box) : ''))), M(p.net), can('delete') ? h('button', { class: 'btn sm ghost', title: 'إلغاء القبض', onclick: () => delPayroll(p) }, ic('trash')) : null))) : h('div', { class: 'empty' }, 'لسه متقبضش ولا أسبوع'))),
    w.notes ? h('p', { class: 'small mut' }, '📝 ' + w.notes) : null];
}

// ---------- الشركاء ----------
const PARTNERS = () => (D.partners || []).filter(p => !p.deleted);
const PMOVES = () => (D.pmoves || []).filter(m => !m.deleted);
const partnerById = id => PARTNERS().find(p => p.id === id);
const PKN = { take: 'أخد من الورشة', spend: 'صرف / حاسب', return: 'رجّع للورشة' };
const pSign = m => m.kind === 'take' ? 1 : -1;
const pBal = id => PMOVES().filter(m => m.partner === id).reduce((t, m) => t + pSign(m) * m.amount, 0);
const pSum = (id, k) => PMOVES().filter(m => m.partner === id && m.kind === k).reduce((t, m) => t + m.amount, 0);
const pLines = id => { const L = PMOVES().filter(m => m.partner === id).sort((a, b) => a.date.localeCompare(b.date) || String(a.created_at).localeCompare(String(b.created_at)) || a.id - b.id); let o = 0; for (const m of L) { o += pSign(m) * m.amount; m.o = o; } return L; };
const pDesc = m => (m.who ? 'حاسب ' + m.who : '') + (m.who && m.note ? ' — ' : '') + (m.note || '') + (m.box ? (m.who || m.note ? ' • ' : '') + boxName(m.box) : '');
const pBalTxt = b => b > 0 ? 'معاه ' + fm(b) : b < 0 ? 'ليه عند الورشة ' + fm(-b) : 'متصفّي';
function partnerRep(p) {
  const L = pLines(p.id);
  return { file: 'partner-' + p.id, title: 'حساب الشريك: ' + p.name, sub: pBalTxt(pBal(p.id)), summary: [['أخد من الورشة', fm(pSum(p.id, 'take'))], ['صرف / حاسب', fm(pSum(p.id, 'spend'))], ['رجّع', fm(pSum(p.id, 'return'))], ['الباقي معاه', fm(pBal(p.id))]], cols: [{ h: 'التاريخ', w: 130 }, { h: 'النوع', w: 130 }, { h: 'البيان' }, { h: 'المبلغ', n: 1, w: 130 }, { h: 'الباقي معاه', n: 1, w: 140 }], rows: L.map(m => [dshow(m.date), PKN[m.kind], pDesc(m), m.amount, m.o]) };
}
function partnerDlg(p) {
  const name = inp({ value: p ? p.name : '', placeholder: 'مثال: علي الزلفي' }), notes = inp({ value: p ? p.notes || '' : '' }), act = h('input', { type: 'checkbox', checked: p ? p.active !== false : true });
  const m = modal({ title: p ? 'تعديل ' + p.name : 'شريك جديد', body: h('div', { class: 'fg' }, fld('الاسم', name, { full: true }), fld('ملاحظات', notes, { full: true }), p ? h('label', { class: 'row full', style: { gap: '8px', cursor: 'pointer' } }, act, 'شغال') : null),
    foot: [busyBtn('حفظ', 'pri big', async () => { const body = { name: name.value, notes: notes.value, active: p ? act.checked : true }; if (p) await api('PUT', '/api/partners/' + p.id, body); else await api('POST', '/api/partners', body); m.close(); toast('تم الحفظ', 'ok'); await load(); render(); }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
  setTimeout(() => name.focus(), 60);
}
// pre: { partner, kind, amount (قروش), date, note, who, voice }
function pmoveDlg(kind, partnerId, pre) {
  pre = pre || {}; const ps = PARTNERS().filter(p => p.active !== false); if (!ps.length) return toast('ضيف شريك الأول', 'err');
  const who = h('select', {}, ps.map(p => h('option', { value: p.id }, p.name))); who.value = String(partnerId || ps[0].id);
  const kd = h('select', {}, Object.keys(PKN).map(k => h('option', { value: k }, PKN[k]))); kd.value = kind || 'take';
  const amount = moneyInp(pre.amount || ''), date = dateInp({ value: pre.date || today() }), note = inp({ value: pre.note || '', placeholder: 'مثال: بنزين، قطع غيار، مرتبات' }), whom = inp({ value: pre.who || '', placeholder: 'اسم اللي حاسبه (اختياري)' });
  const bx = boxSel(pre.box === undefined ? null : pre.box, true); if (pre.box === undefined && !BOXES().some(b => b.active !== false)) bx.value = '';
  const boxF = fld('من / إلى (الخزنة أو البنك)', bx), whomF = fld('حاسب مين', whom), noteF = fld('على إيه / ملاحظات', note, { full: true });
  const sync = () => { const k = kd.value; boxF.style.display = k === 'spend' ? 'none' : ''; whomF.style.display = k === 'spend' ? '' : 'none'; boxF.firstChild.firstChild.textContent = k === 'take' ? 'اتسحب من' : 'اتحط في'; };
  kd.addEventListener('change', sync); sync();
  const m = modal({ title: 'حركة شريك' + (pre.voice ? ' 🎤' : ''), body: h('div', { class: 'fg' }, fld('الشريك', who), fld('النوع', kd), fld('المبلغ', amount), fld('التاريخ', date), boxF, whomF, noteF),
    foot: [busyBtn('سجّل', 'pri big', async () => { const a = toP(amount.value); if (!a || Number.isNaN(a)) throw new Error('اكتب المبلغ'); if (!date.value) throw new Error('اكتب التاريخ صح'); const k = kd.value; await api('POST', '/api/pmoves', { partner: Number(who.value), kind: k, amount: a, date: date.value, note: note.value, who: k === 'spend' ? whom.value : '', box: k === 'spend' ? null : (bx.value ? Number(bx.value) : null), src: pre.voice ? 'voice' : undefined }); m.close(); toast('تم التسجيل', 'ok'); await load(); render(); }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
  setTimeout(() => amount.focus(), 60);
}
async function delPmove(mv) { const r = await reasonDlg('حذف الحركة', PKN[mv.kind] + ' ' + fm(mv.amount) + (mv.note ? ' — ' + mv.note : '')); if (!r) return; try { await api('POST', '/api/pmoves/' + mv.id + '/delete', { reason: r }); toast('تم الحذف', 'ok'); await load(); render(); } catch (e) { toast(e.message, 'err'); } }
function pageUnauth() { return [h('div', { class: 'empty' }, 'الصفحة دي للمدير أو اللي المدير يسمحله')]; }
function pagePartners() {
  if (!canMoney()) return pageUnauth(); const ps = PARTNERS().filter(p => p.active !== false || pBal(p.id) !== 0);
  return [h('div', { class: 'top' }, h('h1', {}, 'الشركاء'), h('div', { class: 'sp' }), isMgr() ? h('button', { class: 'btn pri big', onclick: () => partnerDlg() }, ic('plus'), 'شريك جديد') : null),
    ps.length ? h('div', { class: 'grid g2' }, ps.map(p => { const b = pBal(p.id); return h('div', { class: 'card dcard' }, h('div', { class: 'row' }, h('a', { href: '#/p/' + p.id, style: { flex: 1 } }, h('b', { style: { fontSize: '18px' } }, p.name), h('div', { class: 'small mut' }, pBalTxt(b))), M(b, b < 0 ? 'c-bad' : '')), h('div', { class: 'row', style: { marginTop: '10px', flexWrap: 'wrap' } }, h('button', { class: 'btn sm', onclick: () => pmoveDlg('take', p.id) }, '💰 أخد'), h('button', { class: 'btn sm', onclick: () => pmoveDlg('spend', p.id) }, '🧾 صرف / حاسب'), h('button', { class: 'btn sm', onclick: () => pmoveDlg('return', p.id) }, '↩ رجّع'))); })) : h('div', { class: 'card empty' }, isMgr() ? 'لسه مفيش شركاء. اضغط «شريك جديد» وضيف علي وعلاء.' : 'لسه مفيش شركاء'),
    h('p', { class: 'small mut', style: { marginTop: '12px' } }, 'الباقي معاه = اللي أخده من الورشة - اللي صرفه وحاسب بيه - اللي رجّعه. لو صرف أكتر من اللي أخده بيبقى له فلوس عند الورشة.')];
}
function pagePartner(id) {
  if (!canMoney()) return pageUnauth(); const p = partnerById(id); if (!p) return [h('div', { class: 'empty' }, 'الشريك مش موجود'), h('a', { class: 'btn', href: '#/partners' }, 'رجوع')];
  const L = pLines(p.id).reverse(), b = pBal(p.id);
  return [h('div', { class: 'top' }, h('a', { class: 'btn sm ghost', href: '#/partners' }, ic('back'), 'الشركاء'), h('h1', {}, p.name), p.active === false ? h('span', { class: 'badge b-mut' }, 'موقوف') : null, h('div', { class: 'sp' }), isMgr() ? h('button', { class: 'btn sm', onclick: () => partnerDlg(p) }, ic('edit'), 'تعديل') : null),
    h('div', { class: 'grid g4', style: { marginBottom: '16px' } }, kpi('أخد من الورشة', M(pSum(p.id, 'take')), 'إجمالي', 'amb', 'money'), kpi('صرف / حاسب', M(pSum(p.id, 'spend')), 'إجمالي', 'sky', 'pay'), kpi('رجّع', M(pSum(p.id, 'return')), 'إجمالي', 'ok', 'pay'), kpi('الباقي معاه', M(b), pBalTxt(b), b < 0 ? 'bad' : 'pri', 'due')),
    h('div', { class: 'row', style: { marginBottom: '14px', flexWrap: 'wrap' } }, h('button', { class: 'btn', onclick: () => pmoveDlg('take', p.id) }, '💰 أخد'), h('button', { class: 'btn', onclick: () => pmoveDlg('spend', p.id) }, '🧾 صرف / حاسب'), h('button', { class: 'btn', onclick: () => pmoveDlg('return', p.id) }, '↩ رجّع'), h('div', { class: 'sp' }), repBtns(() => partnerRep(p))),
    L.length ? h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'التاريخ'), h('th', {}, 'النوع'), h('th', {}, 'البيان'), h('th', { class: 'n' }, 'المبلغ'), h('th', { class: 'n' }, 'الباقي معاه'), h('th', {}, ''))),
      h('tbody', {}, L.map(m => h('tr', {}, h('td', {}, dshow(m.date)), h('td', {}, PKN[m.kind] + (m.src === 'voice' ? ' 🎤' : '')), h('td', {}, pDesc(m)), h('td', { class: 'n' }, h('span', { class: m.kind === 'take' ? 'c-bad' : 'c-ok', dir: 'ltr' }, m.kind === 'take' ? '+' : '-', M(m.amount))), h('td', { class: 'n' }, M(m.o, m.o < 0 ? 'c-bad' : '')), h('td', {}, can('delete') ? h('button', { class: 'btn sm ghost', title: 'حذف', onclick: () => delPmove(m) }, ic('trash')) : null)))))) : h('div', { class: 'card empty' }, 'مفيش حركات لسه'),
    p.notes ? h('p', { class: 'small mut' }, '📝 ' + p.notes) : null];
}

// ---------- الكلام بالصوت ----------
const nrm = s => String(s || '').replace(/[ً-ٰٟـ]/g, '').replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/ث/g, 'ت').replace(/ذ/g, 'د').replace(/[،,؛;.!؟?"']/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
const NUMW = { صفر: 0, واحد: 1, واحده: 1, اتنين: 2, اثنين: 2, اتنان: 2, تلاته: 3, تلات: 3, اربعه: 4, اربع: 4, خمسه: 5, خمس: 5, سته: 6, ست: 6, سبعه: 7, سبع: 7, تمانيه: 8, تمن: 8, تسعه: 9, تسع: 9, عشره: 10, عشر: 10, حداشر: 11, احداشر: 11, اتناشر: 12, اثناشر: 12, تلتاشر: 13, تلاتاشر: 13, اربعتاشر: 14, خمستاشر: 15, ستاشر: 16, سبعتاشر: 17, تمنتاشر: 18, تسعتاشر: 19, عشرين: 20, تلاتين: 30, اربعين: 40, خمسين: 50, ستين: 60, سبعين: 70, تمانين: 80, تسعين: 90 };
const HUND = { ميه: 100, مايه: 100, ميت: 100, ميتين: 200, مايتين: 200, تلتميه: 300, تلاتميه: 300, تلتمايه: 300, ربعميه: 400, اربعميه: 400, خمسميه: 500, خمسمايه: 500, ستميه: 600, ستمايه: 600, سبعميه: 700, سبعمايه: 700, تمنميه: 800, تمانميه: 800, تمنمايه: 800, تسعميه: 900, تسعمايه: 900 };
// بيرجع { v: الرقم بالجنيه, from, to } لأول رقم في الكلام (أرقام أو كلمات)
function findAmount(tokens) {
  const isN = w => w in NUMW || w in HUND || /^(الف|الاف|الفين|مليون|\d[\d,]*(\.\d+)?)$/.test(w); tokens = tokens.map(w => w.length > 2 && w[0] === 'ب' && isN(w.slice(1)) ? w.slice(1) : w);
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i].replace(/,/g, ''); if (/^\d+(\.\d+)?$/.test(t)) { let v = Number(t), j = i + 1; const nx = tokens[j]; if (nx && /^(الف|الاف|الفين)$/.test(nx)) { v *= nx === 'الفين' ? 2000 : 1000; j++; } else if (nx && /^(مليون)$/.test(nx)) { v *= 1e6; j++; } if (tokens[j] === 'ونص') { v += v >= 1000 ? 500 : 0.5; j++; } return { v, from: i, to: j }; }
  }
  for (let i = 0; i < tokens.length; i++) {
    let j = i, total = 0, cur = 0, got = false, last = 0;
    while (j < tokens.length) {
      let w = tokens[j]; if (w.length > 2 && w[0] === 'و' && (w.slice(1) in NUMW || w.slice(1) in HUND || /^(الف|الاف|الفين|نص|ربع)$/.test(w.slice(1)))) w = w.slice(1);
      if (w in NUMW) { cur += NUMW[w]; got = true; last = 1; } else if (w in HUND) { cur += HUND[w]; got = true; last = 100; } else if (w === 'الف') { total += (cur || 1) * 1000; cur = 0; got = true; last = 1000; } else if (w === 'الفين') { total += 2000; cur = 0; got = true; last = 1000; } else if (w === 'الاف') { total += (cur || 1) * 1000; cur = 0; got = true; last = 1000; } else if (w === 'نص' && got) { total += last >= 1000 ? 500 : last === 100 ? 50 : 0.5; last = 0; } else if (w === 'ربع' && got) { total += last >= 1000 ? 250 : last === 100 ? 25 : 0.25; last = 0; } else break; j++;
    }
    if (got && (total + cur) > 0) return { v: total + cur, from: i, to: j };
  }
  return null;
}
const FILL = new Set('انا ده دي دا ال علشان عشان في على من مني منه ليه له لي ليا الي اللي ب و ف يا يعني سجل سجلي اكتب حساب عند عن مع جنيه جنية جنيها جنيهات الجنيه بس كده كدا بتاع بتاعه عميل العميل الاستاذ استاذ اسطي معلم المعلم حاج الحاج'.split(' '));
const lev = (a, b) => { const d = []; for (let i = 0; i <= a.length; i++) { d[i] = [i]; for (let j = 1; j <= b.length; j++) d[i][j] = i ? 0 : j; } for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const strip = x => x.replace(/^ال/, '');
// درجة تطابق كلمة منطوقة مع كلمة من الاسم: 1 مطابقة، .8 أول الكلمة، .6 غلطة حرف
const tokSc = (t, n) => t === n ? 1 : (n.length >= 3 && t.length >= 3 && (n.startsWith(t) || t.startsWith(n))) ? .8 : (Math.min(n.length, t.length) >= 3 && Math.max(n.length, t.length) >= 4 && t[0] === n[0] && lev(t, n) <= 1) ? .6 : 0;
function matchName(tokens, pool) {
  const tk = tokens.map(strip); const out = [];
  for (const it of pool) { const nt = nrm(it.name).split(' ').map(strip).filter(x => x.length > 1); if (!nt.length) continue; let sc = 0, hit = 0; const used = new Set(); for (const n of nt) { let best = 0, bi = -1; tk.forEach((t, i) => { if (used.has(i)) return; const s = tokSc(t, n); if (s > best) { best = s; bi = i; } }); if (best) { sc += best; hit++; used.add(bi); } } if (hit) out.push(Object.assign({ sc: sc + (hit === nt.length ? .5 : 0), used: [...used] }, it)); }
  return out.sort((a, b) => b.sc - a.sc);
}
// كل الأرقام في الكلام: { v, from, to, priced }  (priced = قبله «ب» أو «بسعر»)
function findAmounts(tokens) {
  const out = []; let i = 0;
  while (i < tokens.length) { const s = tokens.slice(i), r = findAmount(s); if (!r) break; const from = i + r.from, to = i + r.to; const prev = tokens[from - 1], raw = tokens[from]; out.push({ v: r.v, from, to, priced: prev === 'ب' || prev === 'بسعر' || prev === 'سعر' || prev === 'سعره' || (raw && raw.length > 2 && raw[0] === 'ب' && raw !== 'بنزين' && !(raw in NUMW) && !(raw in HUND) && !/^\d/.test(raw)) }); i = to; }
  return out;
}
const VERB = new Set('خد اخد خدت اخدت سحب سحبت استلم استلمت دفع دفعت دفعلي دفعتله سدد سددلي حول حوللي رجع رجعت رجعلي رد ردلي سلم حاسب حاسبت صرف صرفت اشتري اشتريت جاب جابلي شال اتاني اداني ادالي ادتله اديته انا هو سجل'.split(' '));
function voiceParse(text) {
  const raw = String(text || ''), n = nrm(raw); let tokens = n.split(' ').filter(Boolean).map(t => t.length > 2 && t[0] === 'و' && VERB.has(t.slice(1)) ? t.slice(1) : t); const res = { text: raw, kind: null, amount: null, paid: 0, qty: 1, date: today(), cands: [], note: '', ambiguous: false, confident: false };
  // «على» حرف جر مش اسم علي: لو بعدها اسم تاني
  const poolAll = PARTNERS().filter(p => p.active !== false).map(p => ({ type: 'p', id: p.id, name: p.name })).concat(D.customers.filter(c => !c.deleted).map(c => ({ type: 'c', id: c.id, name: c.name })));
  const nameTok = new Set(); for (const it of poolAll) nrm(it.name).split(' ').forEach(x => { if (x !== 'علي') nameTok.add(strip(x)); });
  const mtokens = tokens.map((t, i) => t === 'علي' && tokens[i + 1] && (nameTok.has(strip(tokens[i + 1])) || /^(حساب|العميل|عميل)$/.test(tokens[i + 1])) ? '_' : t);
  const ams = findAmounts(tokens); let am = null, qty = 1;
  const PAIDM = /^(دفع|منهم|منها|مقدم|عربون|سدد|دفعلي|اداني|ادالي|واصل)$/; const paidAt = ams.length >= 2 && !ams[1].priced && tokens.slice(Math.max(ams[0].to, ams[1].from - 3), ams[1].from).some(t => PAIDM.test(t));
  if (paidAt) { am = { v: ams[0].v, idx: [0, 1] }; res.paid = Math.round(ams[1].v * 100); }
  else if (ams.length >= 2 && ams[1].priced && !ams[0].priced) { qty = ams[0].v; am = { v: ams[1].v * qty, idx: [0, 1] }; }
  else if (ams.length) { const pr = ams.find(a => a.priced); const pick = pr || ams.reduce((b, a) => a.v > b.v ? a : b, ams[0]); am = { v: pick.v, idx: [ams.indexOf(pick)] }; }
  if (am) { res.amount = Math.round(am.v * 100); res.qty = qty; res.unit = ams[am.idx[am.idx.length - 1]].v; }
  const has = (...ws) => tokens.some(t => ws.includes(t)), hasS = re => re.test(n);
  const iTook = has('خدت', 'اخدت', 'سحبت', 'استلمت', 'اشتريت', 'جبت', 'شلت'), iPaid = has('دفعتله', 'دفعتلو', 'ادتله', 'اديتله', 'سلمتله', 'حولتله', 'ادّيته') || hasS(/\b(دفعت|سلمت|حولت|اديت|ادّيت) (له|لو|ليه)\b/);
  const heTook = has('خد', 'اخد', 'سحب', 'استلم', 'شال', 'جاب', 'جابلي', 'اشتري'), gaveMe = has('دفع', 'دفعلي', 'سدد', 'سددلي', 'حول', 'حوللي', 'اداني', 'ادالي', 'ادّاني', 'ورد', 'حط');
  const spendV = has('دفع', 'صرف', 'صرفت', 'حاسب', 'حاسبت', 'دفعت', 'اشتري', 'اشتريت', 'جاب', 'جبت'), ret = has('رجع', 'رجعت', 'رجعلي', 'رد', 'ردلي', 'رجّع', 'سلم', 'سلّم');
  const when = n.includes('اول امبارح') || n.includes('اول امس') ? -2 : n.includes('امبارح') || n.includes('امس') ? -1 : 0; if (when) res.date = addDays(today(), when);
  const dm = n.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})/); if (dm) { const iso = dmyToIso(dm[1] + '/' + dm[2] + '/' + dm[3]); if (iso) res.date = iso; }
  const cands = matchName(mtokens, poolAll); let nameUsed = [];
  if (cands.length) { const top = cands[0].sc; const best = cands.filter(c => c.sc >= top - .001); res.ambiguous = best.length > 1; res.cands = cands.slice(0, 6); nameUsed = cands[0].used; }
  else if (/(^| )انا( |$)/.test(n) && me()) { const mine = matchName(nrm(me().name || '').split(' '), poolAll.filter(p => p.type === 'p')); if (mine.length) res.cands = mine.slice(0, 1); }
  const tp = res.cands[0] && res.cands[0].type;
  // البيان
  const drop = new Set(); if (am) for (const k of am.idx) for (let i = ams[k].from; i < ams[k].to; i++) drop.add(i); nameUsed.forEach(i => drop.add(i)); if (tp === 'p' && !nameUsed.length) { /* "انا" */ }
  res.note = tokens.filter((t, i) => !drop.has(i) && !FILL.has(t) && !VERB.has(t) && t !== 'ب' && t !== 'بسعر' && t !== 'علي' && !/^\d+([\/\-]\d+)*$/.test(t) && !(t in NUMW) && !(t in HUND) && !/^(امبارح|امس|اول|الف|الاف|ونص|منهم|منها|مقدم|عربون|واصل)$/.test(t)).join(' ').trim();
  const moneyWord = /(فلوس|كاش|نقدي|تحويل|حواله|دفعه|عربون)/.test(n);
  if (tp === 'p' || !tp) res.kind = ret ? 'return' : (spendV && !(heTook && !spendV)) && !(has('خد', 'اخد') && !has('دفع', 'صرف', 'حاسب', 'اشتري')) ? 'spend' : (iTook || heTook) ? 'take' : null;
  else res.kind = iPaid ? 'pay_out' : iTook ? 'op_in' : gaveMe || ret ? 'pay_in' : heTook ? (moneyWord && !res.note.replace(/فلوس|كاش|نقدي|تحويل|حواله|دفعه|عربون/g, '').trim() ? 'pay_in' : 'op_out') : (res.note && res.amount ? 'op_out' : null);
  if (tp === 'c' && res.kind === 'op_out' && !res.paid && /(^| )(دفعه|عربون)( |$)/.test(n)) res.kind = 'pay_in';
  if (tp === 'c' && res.paid) res.kind = iTook ? 'op_in' : 'op_out';
  if (tp !== 'c') res.paid = 0;
  res.confident = !!(res.amount && res.paid <= res.amount && res.kind && res.cands.length && !res.ambiguous && !(res.kind === 'spend' && !res.note) && res.cands[0].sc >= (tp === 'p' ? .6 : .8));
  return res;
}
let recog = null;
function voiceDlg() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const ta = h('textarea', { rows: 2, placeholder: 'اضغط المايك وقول مثلاً: حسن شد شاسيه بألف ومية — أو — علي خد خمسة آلاف', style: { fontSize: '18px', width: '100%' } }); const out = h('div', {}); const mic = h('button', { class: 'btn pri big mic-big', type: 'button' }, '🎤 اضغط وتكلم'); let listening = false, last = null;
  const say = t => { try { if (!window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-EG'; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { } };
  const m = modal({ title: 'سجّل بالصوت', wide: true, body: h('div', {}, h('div', { class: 'row', style: { marginBottom: '10px' } }, mic, h('span', { class: 'small mut' }, SR ? 'قول جملة واحدة وبعدين استنى، هيسجلها لوحده' : 'اكتب هنا أو استخدم المايك اللي على كيبورد التليفون')), ta, h('div', { style: { marginTop: '10px' } }, h('button', { class: 'btn', type: 'button', onclick: () => handle(ta.value, true) }, 'سجّل الكلام المكتوب')), out), foot: [h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إغلاق')], onClose: () => { try { recog && recog.abort(); } catch (e) { } } });
  const nm = (type, id) => type === 'p' ? (partnerById(id) || {}).name : ((D.customers.find(c => c.id === id)) || {}).name;
  const KL = { take: 'أخد من الورشة', spend: 'صرف', return: 'رجّع', op_out: 'أخد (عليه)', op_in: 'أنا أخدت منه', pay_in: 'دفعلي', pay_out: 'أنا دفعتله' };
  async function save(type, id, k, a, date, note, bxv, r, paid) {
    const T0 = r ? r.text : ''; let undo;
    if (type === 'p') { const x = await api('POST', '/api/pmoves', { partner: id, kind: k, amount: a, date, note, who: '', box: k === 'spend' ? null : bxv, src: 'voice' }); undo = () => api('POST', '/api/pmoves/' + x.id + '/delete', { reason: 'تراجع عن تسجيل بالصوت' }); }
    else if (k === 'op_out' || k === 'op_in') { const qty = r && r.qty > 1 ? r.qty : 1; const x = await api('POST', '/api/ops', { customer: id, date, items: [{ desc: note || 'محتاج وصف', qty, price: qty > 1 ? Math.round(a / qty) : a }], notes: 'اتسجلت بالصوت: ' + T0, paid: paid || 0, box: paid && defBox() ? Number(defBox()) : undefined, acct: 0, dir: k === 'op_out' ? 'out' : 'in', review: true }); undo = async () => { await load(); for (const p of D.payments.filter(p => !p.deleted && p.op === x.id)) await api('POST', '/api/payments/' + p.id + '/delete', { reason: 'تراجع عن تسجيل بالصوت' }); await api('POST', '/api/ops/' + x.id + '/delete', { reason: 'تراجع عن تسجيل بالصوت' }); }; }
    else { const x = await api('POST', '/api/payments', { customer: id, amount: a, date, op: null, acct: 0, dir: k === 'pay_in' ? 'in' : 'out', notes: (note ? note + ' — ' : '') + 'بالصوت', box: bxv, review: true }); undo = () => api('POST', '/api/payments/' + x.id + '/delete', { reason: 'تراجع عن تسجيل بالصوت' }); }
    await load(); render(); return undo;
  }
  async function done(type, id, k, a, date, note, bxv, r, paid) {
    paid = /^op_/.test(k) ? paid || 0 : 0; const undo = await save(type, id, k, a, date, note, bxv, r, paid); const txt = nm(type, id) + ' — ' + KL[k] + ' ' + (a / 100) + ' جنيه' + (paid ? '، دفع ' + (paid / 100) + '، باقي ' + ((a - paid) / 100) : '') + (note ? ' (' + note + ')' : '') + (date !== today() ? ' بتاريخ ' + dshow(date) : '');
    out.innerHTML = ''; ta.value = ''; say('اتسجل. ' + txt);
    out.appendChild(h('div', { class: 'card', style: { marginTop: '12px', borderColor: 'var(--ok,#16a34a)' } }, h('h3', { style: { color: '#16a34a' } }, '✅ اتسجل'), h('p', { style: { fontSize: '18px', margin: '6px 0' } }, txt), h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap' } }, busyBtn('↩ تراجع', 'btn', async () => { await undo(); await load(); render(); out.innerHTML = ''; toast('اتلغى', 'ok'); }), h('button', { class: 'btn pri', type: 'button', onclick: () => mic.onclick() }, '🎤 سجّل حاجة تانية'))));
  }
  function review(r) {
    out.innerHTML = ''; const partners = PARTNERS().filter(p => p.active !== false); const sel = h('select', {}); const seen = new Set(); const add = (type, id, name) => { const k = type + id; if (seen.has(k)) return; seen.add(k); sel.appendChild(h('option', { value: k }, (type === 'p' ? '🤝 شريك: ' : '👤 عميل: ') + name)); };
    for (const c of r.cands) add(c.type, c.id, c.name); for (const p of partners) add('p', p.id, p.name); for (const c of D.customers.filter(c => !c.deleted).slice(0, 300)) add('c', c.id, c.name);
    if (!sel.options.length) { out.appendChild(h('p', { class: 'c-bad' }, 'مفيش شركاء ولا عملاء متسجلين')); return; }
    const tie = r.cands.length ? r.cands.filter(c => c.sc >= r.cands[0].sc - .001) : [];
    if (r.cands[0]) sel.value = r.cands[0].type + r.cands[0].id; else sel.insertBefore(h('option', { value: '' }, '— اختار —'), sel.firstChild), sel.value = '';
    const kd = h('select', {}), amount = moneyInp(r.amount || ''), paidI = moneyInp(r.paid || ''), date = dateInp({ value: r.date }), note = inp({ value: r.note }); const bx = boxSel(null, true); if (!BOXES().length) bx.value = '';
    const KP = ['take', 'spend', 'return'], KC = ['op_out', 'pay_in', 'pay_out', 'op_in'];
    const fillK = () => { const isP = sel.value.startsWith('p'); kd.innerHTML = ''; for (const v of (isP ? KP : KC)) kd.appendChild(h('option', { value: v }, KL[v])); kd.value = (isP ? KP : KC).includes(r.kind) ? r.kind : ''; if (!kd.value) kd.insertBefore(h('option', { value: '' }, '— اختار —'), kd.firstChild), kd.value = ''; boxRow.style.display = isP && kd.value !== 'spend' || !isP && /^pay/.test(kd.value) ? '' : 'none'; paidRow.style.display = !isP && /^op_/.test(kd.value) ? '' : 'none'; };
    const boxRow = fld('الخزنة / البنك', bx), paidRow = fld('دفع منهم كام (اختياري)', paidI); sel.addEventListener('change', fillK); kd.addEventListener('change', fillK); fillK();
    const go2 = async () => { const a = toP(amount.value); if (!sel.value) throw new Error('اختار الاسم'); if (!kd.value) throw new Error('اختار هو عمل إيه'); if (!a || Number.isNaN(a)) throw new Error('اكتب المبلغ'); if (!date.value) throw new Error('اكتب التاريخ صح'); await done(sel.value[0], Number(sel.value.slice(1)), kd.value, a, date.value, note.value, bx.value ? Number(bx.value) : null, r, toP(paidI.value) || 0); };
    out.appendChild(h('div', { class: 'card', style: { marginTop: '12px' } }, h('h3', {}, tie.length > 1 ? 'مين فيهم؟ دوس على الاسم' : 'راجع وبعدين سجّل'),
      tie.length > 1 ? h('div', { class: 'row', style: { gap: '8px', flexWrap: 'wrap', marginBottom: '10px' } }, tie.slice(0, 6).map(c => h('button', { class: 'btn pri', type: 'button', onclick: () => { sel.value = c.type + c.id; fillK(); if (r.amount && r.kind && !(r.kind === 'spend' && !r.note)) go2().catch(e => toast(e.message, 'err')); } }, (c.type === 'p' ? '🤝 ' : '') + c.name))) : (!r.cands.length ? h('p', { class: 'small c-bad' }, 'ماعرفتش الاسم، اختاره من القايمة') : null),
      h('div', { class: 'fg' }, fld('مين', sel), fld('عمل إيه', kd), fld('المبلغ', amount), paidRow, fld('التاريخ', date), boxRow, fld('على إيه / ملاحظات', note, { full: true })),
      h('div', { class: 'row', style: { marginTop: '12px', flexWrap: 'wrap' } }, h('div', { class: 'sp' }), busyBtn('سجّل', 'pri big', go2))));
  }
  async function handle(text, manual) {
    const t = String(text || '').trim(); if (!t) return; ta.value = t; out.innerHTML = ''; const r = voiceParse(t); last = r;
    if (r.confident) { const c = r.cands[0]; try { await done(c.type, c.id, r.kind, r.amount, r.date, r.note, c.type === 'p' && r.kind !== 'spend' || c.type === 'c' && /^pay/.test(r.kind) ? (defBox() || null) : null, r, r.paid); } catch (e) { toast(e.message, 'err'); review(r); } } else review(r);
  }
  if (SR) {
    mic.onclick = () => {
      if (listening) { try { recog.stop(); } catch (e) { } return; }
      try { recog = new SR(); } catch (e) { return toast('الميكروفون مش متاح', 'err'); } recog.lang = 'ar-EG'; recog.interimResults = true; recog.continuous = false; out.innerHTML = '';
      recog.onstart = () => { listening = true; mic.textContent = '⏹ بسمعك… اضغط لما تخلص'; mic.classList.add('rec'); };
      recog.onresult = e => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript + ' '; ta.value = t.trim(); };
      recog.onerror = e => { listening = false; mic.textContent = '🎤 اضغط وتكلم'; mic.classList.remove('rec'); toast(e.error === 'not-allowed' ? 'لازم تسمح للمتصفح بالميكروفون' : e.error === 'no-speech' ? 'ماسمعتش حاجة، جرب تاني' : 'حصلت مشكلة في الصوت (' + e.error + ')', 'err'); };
      recog.onend = () => { listening = false; mic.textContent = '🎤 اضغط وتكلم'; mic.classList.remove('rec'); if (ta.value.trim()) handle(ta.value, false); };
      try { recog.start(); } catch (e) { toast('الميكروفون مشغول، جرب تاني', 'err'); }
    };
    setTimeout(() => { try { mic.onclick(); } catch (e) { } }, 150);
  } else mic.onclick = () => ta.focus();
  return m;
}

// ---------- السيولة ----------
function boxDlg(b) {
  const name = inp({ value: b ? b.name : '', placeholder: 'مثال: الخزنة، بنك مصر، فودافون كاش' }); const kind = h('select', {}, h('option', { value: 'cash' }, 'كاش (خزنة / درج)'), h('option', { value: 'bank' }, 'بنك / محفظة')); kind.value = b ? b.kind : 'cash';
  const op = moneyInp(b ? b.opening : ''), neg = h('input', { type: 'checkbox', checked: b ? !!b.neg : false }), since = dateInp({ value: b ? b.since : today() }); const act = h('input', { type: 'checkbox', checked: b ? b.active !== false : true });
  const m = modal({ title: b ? 'تعديل ' + b.name : 'إضافة خزنة أو بنك', body: h('div', { class: 'fg' }, fld('الاسم', name), fld('النوع', kind), fld('الرصيد اللي فيه', op), fld('في يوم', since), h('label', { class: 'row full small', style: { gap: '8px', cursor: 'pointer' } }, neg, 'الرصيد بالسالب (مسحوب على المكشوف)'), h('p', { class: 'small mut full', style: { margin: 0 } }, 'اكتب الفلوس اللي فيه فعلًا في اليوم ده. أي دفعة أو مصروف بتاريخ قبل اليوم ده مش هيأثر عليه (لأنه محسوب في الرصيد).'), b ? h('label', { class: 'row full', style: { gap: '8px', cursor: 'pointer' } }, act, 'شغال') : null),
    foot: [busyBtn('حفظ', 'pri big', async () => { const v = toP(op.value); if (Number.isNaN(v)) throw new Error('الرصيد غير صحيح'); if (!since.value) throw new Error('اكتب التاريخ صح'); const body = { name: name.value, kind: kind.value, opening: v || 0, neg: neg.checked, since: since.value, active: b ? act.checked : true }; if (b) await api('PUT', '/api/boxes/' + b.id, body); else await api('POST', '/api/boxes', body); m.close(); toast('تم الحفظ', 'ok'); await load(); render(); }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
}
function moveDlg(kind, boxId) {
  if (!BOXES().some(b => b.active !== false)) return toast('ضيف خزنة أو بنك الأول', 'err');
  const bx = boxSel(boxId || null), to = boxSel(null); const others = BOXES().filter(b => b.active !== false); if (kind === 'xfer' && others.length < 2) return toast('محتاج خزنتين أو بنك عشان التحويل', 'err');
  const fixTo = () => { if (to.value === bx.value) { const o = others.find(b => String(b.id) !== bx.value); if (o) to.value = String(o.id); } }; bx.addEventListener('change', fixTo); fixTo();
  const amount = moneyInp(''), date = dateInp({ value: today() }), note = inp({ placeholder: kind === 'out' ? 'مثال: كهربا، إيجار، عدة، أكل' : kind === 'in' ? 'مثال: فلوس من البيت' : 'اختياري' });
  const m = modal({ title: kind === 'out' ? 'مصروف / سحب' : kind === 'in' ? 'إيداع / فلوس داخلة' : 'تحويل بين الخزنة والبنك', body: h('div', { class: 'fg' }, fld(kind === 'xfer' ? 'من' : kind === 'out' ? 'اتدفع من' : 'اتحط في', bx), kind === 'xfer' ? fld('إلى', to) : null, fld('المبلغ', amount), fld('التاريخ', date), fld(kind === 'out' ? 'على إيه؟' : kind === 'in' ? 'منين؟' : 'ملاحظات', note, { full: true })),
    foot: [busyBtn('حفظ', 'pri big', async () => { const a = toP(amount.value); if (!a || Number.isNaN(a)) throw new Error('اكتب المبلغ'); if (!date.value) throw new Error('اكتب التاريخ صح'); await api('POST', '/api/moves', { kind, box: Number(bx.value), to: kind === 'xfer' ? Number(to.value) : null, amount: a, date: date.value, note: note.value }); m.close(); toast('تم الحفظ', 'ok'); await load(); render(); }), h('button', { class: 'btn ghost', onclick: () => m.close() }, 'إلغاء')] });
  setTimeout(() => amount.focus(), 60);
}
async function delMove(mv) { const r = await reasonDlg('حذف الحركة', fm(mv.amount) + (mv.note ? ' — ' + mv.note : '')); if (!r) return; try { await api('POST', '/api/moves/' + mv.id + '/delete', { reason: r }); toast('تم الحذف', 'ok'); await load(); render(); } catch (e) { toast(e.message, 'err'); } }
function liq() {
  const bs = BOXES().filter(b => b.active !== false || boxBal(b) !== 0); const cash = bs.filter(b => b.kind !== 'bank').reduce((t, b) => t + boxBal(b), 0), bank = bs.filter(b => b.kind === 'bank').reduce((t, b) => t + boxBal(b), 0);
  const adv = WORKERS().reduce((t, w) => t + Math.max(0, advOut(w.id)), 0); const wk = wkEnd(today()); const wages = WORKERS().filter(w => w.active !== false && (!w.start || w.start <= wk) && !paidOf(w.id, wk)).reduce((t, w) => t + weekRow(w, wk).net, 0);
  const par = PARTNERS().reduce((t, p) => t + pBal(p.id), 0);
  return { bs, cash, bank, adv, par, wages, due: TOT.due, credit: TOT.credit, total: cash + bank + TOT.due + adv + par - TOT.credit };
}
let cashBox = 0, cashFrom = '', cashTo = '';
function pageCash() {
  if (!canMoney()) return [h('div', { class: 'empty' }, 'الصفحة دي للمدير أو اللي المدير يسمحله')];
  const L = liq(); const box = h('div');
  const allLines = () => { const out = []; for (const b of BOXES()) if (!cashBox || cashBox === b.id) for (const x of boxLines(b).lines) out.push(Object.assign({ b }, x)); return out.filter(x => (!cashFrom || x.d >= cashFrom) && (!cashTo || x.d <= cashTo)).sort((a, b) => b.d.localeCompare(a.d) || String(b.at).localeCompare(String(a.at))); };
  const mk = () => { const r = allLines(); const one = cashBox ? BOXES().find(b => b.id === cashBox) : null; return { file: 'cash', title: 'حركة ' + (one ? one.name : 'الخزنة والبنوك'), sub: cashFrom || cashTo ? 'من ' + (dshow(cashFrom) || 'البداية') + ' إلى ' + (dshow(cashTo) || dshow(today())) : 'كل الحركات', cols: [{ h: 'التاريخ', w: 140 }, { h: 'المكان', w: 160 }, { h: 'البيان' }, { h: 'داخل', n: 1, w: 140 }, { h: 'خارج', n: 1, w: 140 }].concat(one ? [{ h: 'الرصيد', n: 1, w: 150 }] : []), rows: r.map(x => [dshow(x.d), x.b.name, x.desc, x.amt > 0 ? x.amt : '', x.amt < 0 ? -x.amt : ''].concat(one ? [x.bal] : [])), foot: ['', '', r.length + ' حركة', r.reduce((t, x) => t + Math.max(0, x.amt), 0), r.reduce((t, x) => t + Math.max(0, -x.amt), 0)].concat(one ? [''] : []), lines: r, one }; };
  const draw = () => { box.innerHTML = ''; const r = mk(); box.appendChild(h('div', { class: 'tw' }, h('table', {}, h('thead', {}, h('tr', {}, r.cols.map((c, i) => h('th', { class: (c.n ? 'n' : '') + (i === 1 && r.one ? ' hide-m' : '') }, c.h)), h('th', {}, ''))), h('tbody', {}, r.lines.length ? r.lines.map((x, i) => h('tr', { class: x.href ? 'click' : '', onclick: x.href ? e => { if (!e.target.closest('button')) go(x.href); } : null }, r.rows[i].map((v, j) => h('td', { class: (r.cols[j].n ? 'n' : '') + (j === 1 && r.one ? ' hide-m' : '') }, r.cols[j].n && typeof v === 'number' ? M(v, j === 3 ? 'c-ok' : j === 4 ? 'c-bad' : '') : v)), h('td', {}, x.k === 'move' && can('delete') ? h('button', { class: 'btn sm ghost', title: 'حذف', onclick: () => delMove(x.m) }, ic('trash')) : null))) : h('tr', {}, h('td', { colspan: r.cols.length + 1, class: 'empty' }, rangeBad(cashFrom, cashTo) || 'مفيش حركات'))), h('tfoot', {}, h('tr', {}, r.foot.map((v, j) => h('td', { class: r.cols[j].n ? 'n' : '' }, typeof v === 'number' ? M(v) : v)), h('td', {}, '')))))); };
  draw();
  const sel = h('select', { onchange: e => { cashBox = Number(e.target.value) || 0; draw(); } }, h('option', { value: '0' }, 'كل الأماكن'), BOXES().map(b => h('option', { value: b.id }, b.name))); sel.value = String(cashBox);
  const f = dateInp({ value: cashFrom, onchange: e => { cashFrom = e.target.value; draw(); } }), t = dateInp({ value: cashTo, onchange: e => { cashTo = e.target.value; draw(); } });
  const card = (label, v, sub, tone, icon, act) => kpi(label, M(v, v < 0 ? 'c-bad' : ''), sub, tone, icon, act, act ? 'التفاصيل' : null);
  return [h('div', { class: 'top' }, h('h1', {}, 'السيولة'), isMgr() ? h('button', { class: 'btn pri', onclick: () => boxDlg() }, ic('plus'), 'خزنة أو بنك') : null),
    h('div', { class: 'card liq-hero' }, h('div', { class: 'small' }, 'كل فلوسك (كاش + بنوك + اللي في السوق + سلف العمال − اللي علينا للعملاء)'), h('div', { class: 'lv' }, M(L.total)), h('div', { class: 'small' }, 'بعد قبض الأسبوع ده: ', M(L.total - L.wages))),
    h('div', { class: 'grid g3 liq-grid', style: { margin: '16px 0' } }, card('الكاش', L.cash, L.bs.filter(b => b.kind !== 'bank').length + ' خزنة', 'ok', 'money'), card('البنوك والمحافظ', L.bank, L.bs.filter(b => b.kind === 'bank').length + ' حساب', 'sky', 'bank'), card('في السوق (على العملاء)', L.due, TOT.debtors ? TOT.debtors + ' عميل عليهم فلوس' : 'مفيش حد عليه', 'bad', 'due', () => go('#/customers?f=debt')), card('علينا للعملاء', L.credit, 'فلوس العملاء عندنا', 'amb', 'users'), card('سلف عند العمال', L.adv, 'لسه متسددتش', 'pri', 'team', () => go('#/workers')), PARTNERS().length ? card('عند الشركاء', L.par, L.par < 0 ? 'ليهم عند الورشة' : 'أخدوها من الورشة ولسه معاهم', 'amb', 'users', () => go('#/partners')) : null, card('أجور الأسبوع ده (لسه)', L.wages, weekLbl(wkEnd(today())), 'mut', 'pay', () => go('#/workers'))),
    BOXES().length ? h('div', { class: 'card', style: { marginBottom: '16px' } }, h('h3', {}, 'الخزن والبنوك'), h('div', { class: 'list' }, BOXES().map(b => { const x = boxLines(b); return h('div', { class: 'it' }, h('div', { class: 'av' + (b.kind === 'bank' ? '' : ' pay') }, b.kind === 'bank' ? ic('bank') : ic('money')), h('div', { class: 'tx' }, h('b', {}, b.name + (b.active === false ? ' (موقوف)' : '')), h('span', { class: 'small mut' }, 'البداية ' + fm(x.open) + ' (' + dshow(b.since).slice(0, 5) + ') • ' + x.lines.length + ' حركة')), M(x.bal, x.bal < 0 ? 'c-bad' : ''), h('button', { class: 'btn sm hide-m', onclick: () => { cashBox = b.id; sel.value = String(b.id); draw(); box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }, 'الحركة'), isMgr() ? h('button', { class: 'btn sm ghost', title: 'تعديل', onclick: () => boxDlg(b) }, ic('edit')) : null); })),
      h('div', { class: 'row', style: { marginTop: '12px' } }, h('button', { class: 'btn bad', onclick: () => moveDlg('out') }, '− مصروف / سحب'), h('button', { class: 'btn ok', onclick: () => moveDlg('in') }, '＋ إيداع'), h('button', { class: 'btn', onclick: () => moveDlg('xfer') }, '⇄ تحويل'))) : h('div', { class: 'card', style: { marginBottom: '16px' } }, h('h3', {}, 'ابدأ بالخزنة والبنوك'), h('p', { class: 'mut' }, isMgr() ? 'ضيف الخزنة وكل بنك أو محفظة، واكتب الفلوس اللي فيهم النهارده. بعد كده أي دفعة من عميل أو مصروف أو قبض عمال بيتحسب لوحده.' : 'المدير لسه مضافش الخزنة والبنوك.'), isMgr() ? h('button', { class: 'btn pri big', onclick: () => boxDlg() }, ic('plus'), 'إضافة الخزنة') : null),
    BOXES().length ? h('div', {}, h('div', { class: 'row filters', style: { marginBottom: '12px', alignItems: 'flex-end' } }, fld('المكان', sel), fld('من', f), fld('إلى', t), h('div', { class: 'sp' }), can('reports') ? repBtns(mk) : null), box) : null,
    h('p', { class: 'small mut', style: { marginTop: '12px' } }, 'الدفعات اللي بتختار لها خزنة أو بنك بتتحسب هنا لوحدها. «في السوق» = الفلوس اللي على العملاء من صفحة العملاء.')];
}
// ================= الدخول والتهيئة =================
async function pageLogin() {
  let info = {}; try { info = await (await fetch('/api/ping')).json(); } catch (e) { }
  const root = h('div', { class: 'login' }); const card = h('div', { class: 'card' }, h('img', { src: 'icon.svg', alt: '' }));
  if (info.setup === false) {
    const code = inp({ placeholder: 'كود التهيئة من إعدادات السيرفر' }), co = inp({ placeholder: 'اسم الورشة' }), nm = inp({ placeholder: 'اسمك' }), un = inp({ dir: 'ltr', placeholder: 'admin' }), pw = inp({ type: 'password', autocomplete: 'new-password' });
    card.append(h('h1', {}, 'تجهيز الدفتر لأول مرة'), h('p', { class: 'mut', style: { textAlign: 'center' } }, 'هتعمل حساب المدير'), h('form', { onsubmit: async e => { e.preventDefault(); try { const r = await api('POST', '/api/setup', { code: code.value, company: co.value, name: nm.value, username: un.value, password: pw.value }); TOKEN = r.token; localStorage.setItem('lg_token', TOKEN); render(); } catch (x) { toast(x.message, 'err'); } } }, info.needCode ? fld('كود التهيئة', code) : null, fld('اسم الورشة', co), fld('اسمك', nm), fld('اسم الدخول (إنجليزي)', un), fld('كلمة السر', pw), h('button', { class: 'btn pri big', type: 'submit' }, 'ابدأ')));
  } else {
    const un = inp({ dir: 'ltr', autocomplete: 'username', autocapitalize: 'none' }), pw = inp({ type: 'password', autocomplete: 'current-password' }); const b = h('button', { class: 'btn pri big', type: 'submit' }, 'دخول'); const rem = h('input', { type: 'checkbox', checked: true });
    card.append(h('h1', {}, info.company || 'دفتر حسابات الورشة'), h('p', { class: 'mut', style: { textAlign: 'center', margin: 0 } }, 'سجّل الدخول للمتابعة'), h('form', { onsubmit: async e => { e.preventDefault(); b.disabled = true; try { const r = await api('POST', '/api/login', { username: un.value, password: pw.value, remember: rem.checked }); TOKEN = r.token; localStorage.setItem('lg_token', TOKEN); render(); } catch (x) { toast(x.message, 'err'); } finally { b.disabled = false; } } }, fld('اسم الدخول', un), fld('كلمة السر', pw), h('label', { class: 'row small', style: { gap: '8px', cursor: 'pointer' } }, rem, 'تذكرني على الجهاز ده 30 يوم'), b));
    if (!info.ok && info.setup === undefined) card.append(h('p', { class: 'small mut', style: { textAlign: 'center' } }, 'السيرفر ممكن يكون نايم، أول فتح بياخد لحد دقيقة.'));
  }
  root.appendChild(card); return root;
}

// ================= التطبيق على الموبايل =================
let installEvt = null; const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (D) render(); });
window.addEventListener('appinstalled', () => { installEvt = null; toast('اتثبت التطبيق على الشاشة الرئيسية 👌', 'ok'); render(); });
if ('serviceWorker' in navigator && location.protocol !== 'file:') window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => { }));
const canInstall = () => !standalone() && (installEvt || isIOS);
async function installApp() {
  if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice.catch(() => null); installEvt = null; if (r && r.outcome !== 'accepted') toast('ممكن تثبته بعدين من نفس الزرار'); render(); return; }
  modal({ title: 'تثبيت الدفتر على الآيفون', body: h('ol', { style: { lineHeight: 2, margin: 0, paddingRight: '20px' } }, h('li', {}, 'افتح الدفتر من متصفح Safari.'), h('li', {}, 'دوس على زرار المشاركة (المربع اللي طالع منه سهم) تحت.'), h('li', {}, 'اختار «إضافة إلى الشاشة الرئيسية» ثم «إضافة».'), h('li', {}, 'هتلاقي أيقونة «دفتر الورشة» على الشاشة زي أي تطبيق.')) });
}
const installBtn = cls => canInstall() ? h('button', { class: 'btn ' + (cls || 'pri'), onclick: installApp }, '📲 ثبّت التطبيق على الموبايل') : null;

// الجداول على الموبايل بتتعرض كروت: كل خانة بتاخد اسم عمودها
function labelTables(root) { root.querySelectorAll('.tw table:not([data-lb])').forEach(t => { t.setAttribute('data-lb', '1'); const hs = [...t.querySelectorAll('thead th')].map(th => th.textContent.trim()); if (!hs.length) { t.classList.add('nohead'); return; } t.querySelectorAll('tbody tr, tfoot tr').forEach(tr => { let i = 0; [...tr.children].forEach(td => { const span = Number(td.getAttribute('colspan') || 1); if (!td.hasAttribute('data-label')) td.setAttribute('data-label', span > 1 ? '' : (hs[i] || '')); i += span; }); }); }); }
let lblQ = false; new MutationObserver(() => { if (lblQ) return; lblQ = true; requestAnimationFrame(() => { lblQ = false; labelTables(document); }); }).observe(document.getElementById('app'), { childList: true, subtree: true });

// ================= الخصوصية: إخفاء المبالغ + عرض حساب عميل واحد =================
let PRIV = localStorage.getItem('lg_priv') === '1';
const applyPriv = () => document.body.classList.toggle('privacy', PRIV);
function togglePriv() { PRIV = !PRIV; try { localStorage.setItem('lg_priv', PRIV ? '1' : '0'); } catch (e) { } applyPriv(); toast(PRIV ? 'المبالغ مخفية — دوس على أي رقم يظهر لثواني' : 'المبالغ ظاهرة'); render(); }
// أول دوسة على رقم مخفي بتظهره ٤ ثواني بس (ومش بتفتح الصفحة اللي تحته)
document.addEventListener('click', e => { if (!PRIV) return; const m = e.target.closest('.money, .badge, .kpi .v, .chart'); if (!m || m.classList.contains('peek') || m.closest('.chip, .md')) return; e.preventDefault(); e.stopPropagation(); m.classList.add('peek'); setTimeout(() => m.classList.remove('peek'), 4000); }, true);
let VIEW = null; try { VIEW = JSON.parse(localStorage.getItem('lg_view') || 'null'); } catch (e) { }
const sha = async t => { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ledger-pin|' + t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); };
const pinInp = () => inp({ type: 'password', inputmode: 'numeric', autocomplete: 'off', maxlength: '8', placeholder: '••••', style: { textAlign: 'center', fontSize: '1.6rem', letterSpacing: '8px' } });
async function startView(cid, a) {
  const go2 = () => { VIEW = { cid, a: a || 0 }; try { localStorage.setItem('lg_view', JSON.stringify(VIEW)); } catch (e) { } window.scrollTo(0, 0); render(); };
  if (localStorage.getItem('lg_pin')) return go2();
  const p1 = pinInp(), p2 = pinInp();
  const m = modal({ title: 'اختار رقم سري للشاشة', body: [h('p', { class: 'mut', style: { marginTop: 0 } }, 'الرقم ده هتكتبه عشان تخرج من «عرض العميل»، فالعميل مايقدرش يشوف حسابات حد تاني. بيتحفظ على الجهاز ده بس.'), h('div', { class: 'fg' }, fld('الرقم السري (٤ أرقام أو أكتر)', p1), fld('اكتبه تاني', p2))],
    foot: [busyBtn('حفظ وابدأ العرض', 'pri big', async () => { const v = digits(p1.value); if (!/^\d{4,8}$/.test(v)) throw new Error('الرقم السري ٤ أرقام على الأقل'); if (v !== digits(p2.value)) throw new Error('الرقمين مش زي بعض'); localStorage.setItem('lg_pin', await sha(v)); m.close(); go2(); })] });
}
function exitView() {
  const p = pinInp();
  const m = modal({ title: '🔒 خروج من عرض العميل', body: [fld('الرقم السري', p), h('button', { class: 'btn ghost sm', style: { marginTop: '10px' }, onclick: async () => { if (!(await confirmDlg('لو نسيت الرقم، هتخرج من الحساب وتدخل تاني بكلمة السر، وبعدها تقدر تختار رقم جديد. تكمل؟'))) return; localStorage.removeItem('lg_pin'); localStorage.removeItem('lg_view'); VIEW = null; m.close(); logout(); } }, 'نسيت الرقم؟')],
    foot: [busyBtn('خروج', 'pri big', async () => { if ((await sha(digits(p.value))) !== localStorage.getItem('lg_pin')) { p.value = ''; throw new Error('الرقم غلط'); } const cid = VIEW.cid; VIEW = null; localStorage.removeItem('lg_view'); m.close(); go('#/c/' + cid); render(); })] });
  p.addEventListener('keydown', e => { if (e.key === 'Enter') m.md.querySelector('.mf .btn').click(); });
}
function pageView() {
  const c = CUST.get(VIEW.cid); if (!c) { VIEW = null; localStorage.removeItem('lg_view'); return h('div', { class: 'empty' }, 'العميل مش موجود'); }
  const accts = custAccts(c.id); const A = accts.includes(VIEW.a) ? VIEW.a : 0; const s = stat(c.id, A); const multi = isMulti(c.id); const st = D.settings || {};
  const opRows = s.ops.slice().reverse().map(o => { const v = OPV.get(o.id); const IN = oDir(o) === 'in'; return h('div', { class: 'op' + (IN ? ' op-in' : '') }, h('div', { class: 'hd' }, h('b', {}, (IN ? 'استلام ' : 'فاتورة ') + o.no), h('span', { class: 'mut num' }, dshow(o.date)), h('div', { class: 'sp' }), v.rem > 0 ? h('span', { class: 'badge ' + (IN ? 'b-amb' : 'b-bad') }, 'باقي ', M(v.rem)) : h('span', { class: 'badge b-ok' }, 'مدفوعة')),
    h('table', {}, h('thead', {}, h('tr', {}, h('th', { class: 'hide-m' }, 'التاريخ'), h('th', {}, 'البيان'), h('th', { class: 'n' }, 'العدد'), h('th', { class: 'n' }, 'السعر'), h('th', { class: 'n' }, 'الإجمالي'))), h('tbody', {}, o.items.map(i => h('tr', {}, h('td', { class: 'small hide-m' }, h('span', { class: 'num' }, dshow(i.date || o.date))), h('td', {}, h('div', { class: 'show-m small mut num' }, dshow(i.date || o.date)), i.desc, i.note ? h('div', { class: 'small mut' }, '📝 ' + i.note) : null), h('td', { class: 'n' }, h('span', { class: 'num' }, String(i.qty))), h('td', { class: 'n' }, M(i.price)), h('td', { class: 'n' }, M(i.total)))))),
    h('div', { class: 'ft' }, h('span', {}, 'الإجمالي: ', h('b', {}, M(o.total))), h('span', { class: 'c-ok' }, (IN ? 'دفعنالك: ' : 'المدفوع: '), h('b', {}, M(v.paid))), h('span', {}, 'الباقي: ', h('b', {}, M(v.rem))))); });
  const payRows = s.pays.slice().reverse().map(p => h('div', { class: 'it' }, h('div', { class: 'av pay' }, ic('pay')), h('div', { class: 'tx' }, h('b', {}, pDir(p) === 'out' ? 'دفعنالك' : 'دفعة منك'), h('span', { class: 'small mut' }, dshow(p.date) + ' — ' + payLabel(p) + (p.notes ? ' — ' + p.notes : ''))), M(p.amount, pDir(p) === 'out' ? '' : 'c-ok')));
  return h('div', { class: 'cview' },
    h('div', { class: 'cv-head' }, h('div', { class: 'row' }, h('img', { src: 'icon.svg', alt: '', style: { width: '40px' } }), h('div', { class: 'sp' }, h('b', { style: { fontSize: '1.1rem' } }, st.company || 'الورشة'), h('div', { class: 'small', style: { opacity: .85 } }, 'كشف حساب')), h('button', { class: 'btn sm', onclick: exitView }, '🔒 خروج')),
      h('h1', {}, c.name), h('div', { class: 'small', style: { opacity: .85 } }, 'حتى ' + dshow(today()) + (multi ? ' — حساب ' + acctName(A) : ''))),
    multi && accts.length > 1 ? h('div', { class: 'acctbar', style: { marginTop: '14px' } }, accts.map(a => h('button', { class: 'chip' + (a === A ? ' on' : ''), onclick: () => { VIEW.a = a; localStorage.setItem('lg_view', JSON.stringify(VIEW)); render(); } }, h('b', {}, acctName(a))))) : null,
    h('div', { class: 'grid g3 k3', style: { marginTop: '14px' } }, kpi(multi ? 'اللي أخدته مننا' : 'إجمالي الشغل', M(s.work), s.ops.length + ' عملية', 'sky', 'work'), kpi(multi ? 'دفعت لنا' : 'إجمالي المدفوع', M(s.paid), s.pays.length + ' دفعة', 'ok', 'money'), kpi(s.bal >= 0 ? 'الباقي عليك' : 'ليك عندنا', M(Math.abs(s.bal)), s.bal === 0 ? 'الحساب خالص ✅' : '', s.bal > 0 ? 'bad' : 'ok', 'due')),
    h('div', { class: 'row', style: { margin: '14px 0' } }, h('button', { class: 'btn pri', onclick: () => { const r = stmtRep(c.id, A, '', ''); const d = docFromRep(r); d.meta = ['*العميل: ' + c.name]; sharePdf(d, 'statement-' + c.id + '.pdf'); } }, ic('xls'), 'كشف الحساب PDF')),
    h('div', { class: 'card' }, h('h3', {}, 'الفواتير والبنود'), opRows.length ? opRows : h('div', { class: 'empty' }, 'لا يوجد')),
    h('div', { class: 'card', style: { marginTop: '14px' } }, h('h3', {}, 'الدفعات'), payRows.length ? h('div', { class: 'list' }, payRows) : h('div', { class: 'empty' }, 'لا يوجد')),
    h('p', { class: 'small mut', style: { textAlign: 'center', margin: '18px 0' } }, (st.phone ? 'للاستفسار: ' + st.phone : '')));
}
// ================= التوجيه والإطار =================
const go = hash => { if (location.hash === hash) render(); else location.hash = hash; };
function route() { const raw = (location.hash || '#/').slice(1); const [p, qs] = raw.split('?'); const q = Object.fromEntries(new URLSearchParams(qs || '')); const parts = p.split('/').filter(Boolean); return { name: parts[0] || 'home', id: parts[1] ? Number(parts[1]) : null, q }; }
const NAV = () => [['home', 'الرئيسية', 'home'], ['customers', 'العملاء', 'users'], ['ops', 'العمليات', 'ops'], ['pays', 'المدفوعات', 'pay'], ['late', 'المتأخرين', 'due'], canMoney() ? ['workers', 'العمال', 'team'] : null, canMoney() ? ['cash', 'السيولة', 'bank'] : null, canMoney() ? ['partners', 'الشركاء', 'users'] : null, can('reports') ? ['reports', 'التقارير', 'chart'] : null, isMgr() ? ['users', 'المستخدمون', 'users'] : null, isMgr() ? ['audit', 'سجل التعديلات', 'log'] : null, ['settings', 'الإعدادات', 'gear']].filter(Boolean);
let rendering = false, again = false;
async function render() {
  if (rendering) { again = true; return; } rendering = true; again = false;
  try {
    const app = $('#app');
    if (!TOKEN) { app.innerHTML = ''; app.appendChild(await pageLogin()); return; }
    if (!D) { try { await load(); } catch (e) { if (!TOKEN) { app.innerHTML = ''; app.appendChild(await pageLogin()); return; } app.innerHTML = ''; app.appendChild(h('div', { class: 'boot' }, h('p', {}, e.message), h('button', { class: 'btn pri', onclick: () => { rendering = false; render(); } }, 'حاول تاني'))); return; } }
    applyPriv();
    if (VIEW) { app.innerHTML = ''; app.appendChild(pageView()); app.dataset.route = 'view'; return; }
    let r = route(); if (r.name === 'new-op' || r.name === 'new-pay') { const k = r.name; history.replaceState(null, '', location.pathname + location.search + '#/'); r = route(); setTimeout(() => k === 'new-op' ? opDlg() : payDlg(), 50); } const cur = r.name === 'c' ? 'customers' : r.name === 'w' ? 'workers' : r.name;
    const content = r.name === 'customers' ? pageCustomers(r.q) : r.name === 'c' ? pageCustomer(r.id) : r.name === 'ops' ? pageOps('ops') : r.name === 'pays' ? pageOps('pays') : r.name === 'reports' ? pageReports() : r.name === 'late' ? pageLate() : r.name === 'workers' ? pageWorkers(r.q) : r.name === 'w' ? pageWorker(r.id) : r.name === 'cash' ? pageCash() : r.name === 'partners' ? pagePartners() : r.name === 'p' ? pagePartner(r.id) : r.name === 'users' && isMgr() ? pageUsers() : r.name === 'audit' && isMgr() ? pageAudit() : r.name === 'settings' ? pageSettings() : pageDash();
    const y = window.scrollY; const same = app.dataset.route === location.hash;
    const side = h('aside', { class: 'side' }, h('div', { class: 'brand' }, h('img', { src: 'icon.svg', alt: '' }), h('div', {}, D.settings.company || 'الورشة', h('small', {}, 'دفتر الحسابات'))), h('nav', { class: 'nav' }, NAV().map(([k, t, i]) => h('a', { href: '#/' + (k === 'home' ? '' : k), class: cur === k ? 'on' : '' }, ic(i), t))), h('button', { class: 'btn sm privside', onclick: togglePriv }, PRIV ? '🙈 إظهار المبالغ' : '👁️ إخفاء المبالغ'), canInstall() && !isIOS ? h('button', { class: 'btn sm', style: { margin: '8px 0', background: 'rgba(255,255,255,.12)', color: '#fff', borderColor: 'transparent' }, onclick: installApp }, '📲 ثبّت كتطبيق') : null, h('div', { class: 'who' }, h('b', {}, me().name), isMgr() ? 'مدير' : 'محاسب'));
    const mob = h('nav', { class: 'mob' }, h('a', { href: '#/', class: cur === 'home' ? 'on' : '' }, ic('home'), 'الرئيسية'), h('a', { href: '#/customers', class: cur === 'customers' ? 'on' : '' }, ic('users'), 'العملاء'), h('button', { class: 'plus', 'aria-label': 'تسجيل جديد', onclick: newChooser }, ic('plus')), h('a', { href: '#/ops', class: cur === 'ops' ? 'on' : '' }, ic('ops'), 'العمليات'), h('button', { onclick: () => { const m = modal({ title: 'المزيد', body: h('div', { class: 'grid', style: { gap: '8px' } }, NAV().filter(n => !['home', 'customers', 'ops'].includes(n[0])).map(([k, t, i]) => h('a', { class: 'btn big', href: '#/' + k, onclick: () => m.close(), style: { justifyContent: 'flex-start' } }, ic(i), t)), canInstall() ? h('button', { class: 'btn pri big', onclick: () => { m.close(); installApp(); } }, '📲 ثبّت التطبيق على الموبايل') : null, h('button', { class: 'btn bad big', onclick: () => { m.close(); logout(); } }, ic('out'), 'تسجيل الخروج')) }); } }, ic('more'), 'المزيد'));
    app.innerHTML = ''; app.appendChild(h('div', { class: 'shell' + (r.name === 'home' ? ' is-dash' : '') }, side, h('main', { class: 'main' }, content), mob, canMoney() ? h('button', { class: 'mic-fab', type: 'button', 'aria-label': 'سجّل بالصوت', title: 'سجّل بالصوت', onclick: voiceDlg }, '🎤') : null)); { const tp = app.querySelector('.main .dash-hero .dh-txt, .main .top'); if (tp) tp.appendChild(h('button', { class: 'privtop' + (PRIV ? ' on' : ''), title: PRIV ? 'إظهار المبالغ' : 'إخفاء المبالغ', 'aria-label': 'إخفاء المبالغ', onclick: togglePriv }, PRIV ? '🙈' : '👁️')); } app.dataset.route = location.hash;
    window.scrollTo(0, same ? y : 0);
  } finally { rendering = false; if (again) setTimeout(render, 0); }
}
window.addEventListener('hashchange', render);
// تحديث تلقائي لو حد تاني سجّل حاجة من جهاز تاني
setInterval(async () => { if (!TOKEN || !D || document.hidden || openModals || document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) return; try { const v = await api('GET', '/api/ver'); if (v.ver !== D.ver) { await load(); render(); } } catch (e) { } }, 15000);
window.__api = api;
window.__ledger = { tshow, voiceParse, findAmount, pBal, get D() { return D; }, S: () => S, OPV: () => OPV, TOT: () => TOT, waPhone, today, dmyToIso, isoToDmy, stat, statement, custAccts, lateList, liq, boxLines, wkEnd, weekRow, wcalc, advOut, advSuggest, chartData, ACC: () => ACC };
render();
})();
