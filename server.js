/* دفتر حسابات الورشة — سيرفر بسيط بدون أي حزم (Node فقط)
   التخزين: Neon (DATABASE_URL) أو ملف JSON محلي للتجربة. المبالغ كلها بالقروش (أعداد صحيحة). */
'use strict';
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const PORT = Number(process.env.PORT || 8080);
const PUB = fs.existsSync(path.join(__dirname, 'public', 'index.html')) ? path.join(__dirname, 'public') : __dirname;   // يعمل سواء الملفات في public/ أو بجوار السيرفر
const STATIC = { '/': 'index.html', '/index.html': 'index.html', '/app.js': 'app.js', '/style.css': 'style.css', '/icon.svg': 'icon.svg', '/manifest.webmanifest': 'manifest.webmanifest', '/sw.js': 'sw.js', '/icon-192.png': 'icon-192.png', '/icon-512.png': 'icon-512.png', '/icon-maskable-512.png': 'icon-maskable-512.png', '/apple-touch-icon.png': 'apple-touch-icon.png' };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json', '.png': 'image/png' };
const TABLES = ['users', 'customers', 'ops', 'payments', 'audit', 'acct_types', 'workers', 'wlog', 'payrolls', 'boxes', 'moves', 'partners', 'pmoves'];
const MONEY_T = ['workers', 'wlog', 'payrolls', 'boxes', 'moves', 'partners', 'pmoves'];
const SNAP_KEEP = 30, SNAP_EVERY = 24 * 3600 * 1000;

// ---------------- التخزين ----------------
class FilePersist {
  constructor(file) { this.file = file; this.snapFile = file.replace(/\.json$/, '') + '-backups.json'; }
  async init() { fs.mkdirSync(path.dirname(this.file), { recursive: true }); }
  _read() { try { return JSON.parse(fs.readFileSync(this.file, 'utf8')); } catch (e) { return { rows: {}, kv: {} }; } }
  _write(d) { const tmp = this.file + '.tmp'; fs.writeFileSync(tmp, JSON.stringify(d)); fs.renameSync(tmp, this.file); }
  async load() { return this._read(); }
  async save(changes, kv) { const d = this._read(); for (const c of changes) { (d.rows[c.t] = d.rows[c.t] || {})[c.row.id] = c.row; } Object.assign(d.kv, kv); this._write(d); }
  async replaceRows(tables, rows) { const d = this._read(); for (const t of tables) { d.rows[t] = {}; for (const r of rows[t] || []) d.rows[t][r.id] = r; } this._write(d); }
  _snaps() { try { return JSON.parse(fs.readFileSync(this.snapFile, 'utf8')); } catch (e) { return []; } }
  async snapSave(label, data) { const s = this._snaps(); const id = (s.length ? s[s.length - 1].id : 0) + 1; const body = JSON.stringify(data); s.push({ id, at: data.at, label, bytes: body.length, data }); while (s.length > SNAP_KEEP) s.shift(); fs.writeFileSync(this.snapFile, JSON.stringify(s)); return id; }
  async snapList() { return this._snaps().map(({ id, at, label, bytes }) => ({ id, at, label, bytes })).reverse(); }
  async snapGet(id) { const x = this._snaps().find(s => s.id === Number(id)); return x ? x.data : null; }
  async erpUsers() { return []; }
}
class NeonPersist {
  constructor(url) { this.url = url; this.base = process.env.NEON_HTTP_BASE || ('https://' + new URL(url).hostname); }
  async q(queries) {
    const body = queries.length === 1 ? queries[0] : { queries };
    const r = await fetch(this.base + '/sql', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Neon-Connection-String': this.url, 'Neon-Raw-Text-Output': 'true' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error('Neon ' + r.status + ': ' + String(j.message || JSON.stringify(j)).slice(0, 300));
    return queries.length === 1 ? [j] : (j.results || []);
  }
  async init() {
    await this.q([
      { query: 'create table if not exists ledger_rows(t text not null, id bigint not null, data jsonb not null, primary key(t,id))' },
      { query: 'create table if not exists ledger_kv(k text primary key, v jsonb not null)' },
      { query: 'create table if not exists ledger_backups(id bigserial primary key, at timestamptz not null default now(), label text, bytes int, data jsonb not null)' }]);
  }
  _j(v) { return typeof v === 'string' ? JSON.parse(v) : v; }
  async load() {
    const kv = {}; for (const r of (await this.q([{ query: 'select k, v from ledger_kv' }]))[0].rows || []) kv[r.k] = this._j(r.v);
    const rows = {};
    for (const t of TABLES) { rows[t] = {}; let last = 0; for (;;) { const rs = (await this.q([{ query: 'select id, data from ledger_rows where t=$1 and id>$2 order by id limit 4000', params: [t, String(last)] }]))[0].rows || []; for (const r of rs) { rows[t][r.id] = this._j(r.data); last = Number(r.id); } if (rs.length < 4000) break; } }
    return { rows, kv };
  }
  async save(changes, kv) {
    const qs = changes.map(c => ({ query: 'insert into ledger_rows(t,id,data) values($1,$2,$3::jsonb) on conflict (t,id) do update set data=excluded.data', params: [c.t, String(c.row.id), JSON.stringify(c.row)] }));
    for (const [k, v] of Object.entries(kv)) qs.push({ query: 'insert into ledger_kv(k,v) values($1,$2::jsonb) on conflict (k) do update set v=excluded.v', params: [k, JSON.stringify(v)] });
    await this.q(qs);   // طلب واحد = معاملة واحدة في Neon
  }
  async replaceRows(tables, rows) {
    const qs = [{ query: 'delete from ledger_rows where t = any($1::text[])', params: ['{' + tables.join(',') + '}'] }];
    for (const t of tables) for (const r of rows[t] || []) qs.push({ query: 'insert into ledger_rows(t,id,data) values($1,$2,$3::jsonb)', params: [t, String(r.id), JSON.stringify(r)] });
    await this.q(qs);
  }
  async snapSave(label, data) { const body = JSON.stringify(data); const r = (await this.q([{ query: 'insert into ledger_backups(at,label,bytes,data) values($1::timestamptz,$2,$3,$4::jsonb) returning id', params: [data.at, label, String(body.length), body] }]))[0].rows || []; await this.q([{ query: 'delete from ledger_backups where id not in (select id from ledger_backups order by id desc limit $1)', params: [String(SNAP_KEEP)] }]); return r[0] ? Number(r[0].id) : null; }
  async snapList() { return ((await this.q([{ query: 'select id, at, label, bytes from ledger_backups order by id desc limit 100' }]))[0].rows || []).map(r => ({ id: Number(r.id), at: new Date(r.at).toISOString(), label: r.label, bytes: Number(r.bytes) })); }
  async snapGet(id) { const r = (await this.q([{ query: 'select data from ledger_backups where id=$1', params: [String(Number(id))] }]))[0].rows || []; return r[0] ? this._j(r[0].data) : null; }
  // نقل حسابات المستخدمين من النظام القديم (نفس قاعدة البيانات) أول مرة فقط
  async erpUsers() { try { return ((await this.q([{ query: "select data from erp_rows where t='users'" }]))[0].rows || []).map(r => this._j(r.data)); } catch (e) { return []; } }
}
const persist = process.env.DATABASE_URL ? new NeonPersist(process.env.DATABASE_URL) : new FilePersist(process.env.DATA_FILE || path.join(__dirname, 'data', 'ledger.json'));

// ---------------- الحالة في الذاكرة ----------------
const T = {}; for (const t of TABLES) T[t] = new Map();
let meta = { seq: {}, ver: 0, settings: { company: 'الورشة', phone: '', address: '' } };
let secret = ''; let lastSnap = null; let snapBusy = false; let booted = false; let bootErr = null;
let chain = Promise.resolve(); const lock = fn => { const p = chain.then(fn, fn); chain = p.catch(() => {}); return p; };
const nowIso = () => new Date().toISOString();
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const all = t => [...T[t].values()];
const nid = t => (meta.seq[t] = (meta.seq[t] || 0) + 1);

async function boot() {
  await persist.init();
  const d = await persist.load();
  for (const t of TABLES) for (const r of Object.values((d.rows || {})[t] || {})) T[t].set(r.id, r);
  if (d.kv && d.kv.meta) meta = Object.assign(meta, d.kv.meta);
  secret = d.kv && d.kv.secret;
  if (!secret) { secret = crypto.randomBytes(32).toString('hex'); await persist.save([], { secret }); }
  if (!T.users.size) {   // أول تشغيل: نقل المستخدمين من النظام القديم إن وُجدوا
    const old = (await persist.erpUsers()).filter(u => u && u.username && u.active !== false && /^p1:/.test(u.hash || ''));
    if (old.length) {
      const ch = []; const map = { super_admin: 'manager', owner: 'manager', admin: 'manager', manager: 'manager' };
      for (const u of old) { const row = { id: nid('users'), name: u.name || u.username, username: String(u.username).toLowerCase(), role: map[u.role] || 'accountant', salt: u.salt, hash: u.hash, active: true, can_edit: true, can_delete: false, can_reports: true, pwv: 1, created_at: nowIso(), created_by: null, imported: true }; ch.push({ t: 'users', row }); }
      ch.push({ t: 'audit', row: { id: nid('audit'), at: nowIso(), user: null, uname: 'النظام', action: 'import', t: 'users', rid: null, desc: 'نقل ' + old.length + ' مستخدم من النظام السابق بنفس كلمات السر' } });
      const c = await persist.erpCompany?.(); if (c) meta.settings.company = c;
      await persist.save(ch, { meta }); for (const c2 of ch) T[c2.t].set(c2.row.id, c2.row);
      console.log('نُقل ' + old.length + ' مستخدم من النظام السابق');
    }
  }
  try { const l = await persist.snapList(); lastSnap = l[0] || null; } catch (e) { }
  booted = true;
  console.log('جاهز — الإصدار ' + meta.ver + ' — عملاء: ' + T.customers.size + ' — مستخدمون: ' + T.users.size + ' — التخزين: ' + persist.constructor.name);
}
// اسم الشركة من النظام القديم
NeonPersist.prototype.erpCompany = async function () { try { const r = ((await this.q([{ query: "select v from erp_kv where k='meta'" }]))[0].rows || [])[0]; const m = r ? this._j(r.v) : null; return m && m.settings && m.settings.company_name || null; } catch (e) { return null; } };

// كل تعديل: نحفظ في قاعدة البيانات أولًا، وبعد النجاح فقط نحدّث الذاكرة
async function commit(changes) {
  const m2 = JSON.parse(JSON.stringify(meta)); m2.ver = meta.ver + 1;
  await persist.save(changes, { meta: m2 });
  meta.ver = m2.ver; for (const c of changes) T[c.t].set(c.row.id, c.row);
  maybeSnapshot();
}
function dataSnapshot() { const rows = {}; for (const t of TABLES) rows[t] = all(t).map(r => t === 'users' ? pubUser(r) : r); return { app: 'workshop-ledger', at: nowIso(), ver: meta.ver, settings: meta.settings, rows }; }
async function takeSnapshot(label) { if (snapBusy) return null; snapBusy = true; try { const s = dataSnapshot(); const id = await persist.snapSave(label, s); lastSnap = { id, at: s.at, label }; return lastSnap; } finally { snapBusy = false; } }
function maybeSnapshot() { if (!lastSnap || Date.now() - Date.parse(lastSnap.at) > SNAP_EVERY) takeSnapshot(lastSnap ? 'تلقائي' : 'أول نسخة').catch(e => console.error('snapshot', e.message)); }

// ---------------- الأمان ----------------
const pbkdf = (pw, salt) => new Promise((res, rej) => crypto.pbkdf2(String(pw), String(salt), 150000, 32, 'sha256', (e, b) => e ? rej(e) : res('p1:' + b.toString('hex'))));
const safeEq = (a, b) => { a = Buffer.from(String(a)); b = Buffer.from(String(b)); return a.length === b.length && crypto.timingSafeEqual(a, b); };
const COMMON = ['12345678', '123456789', '1234567890', 'password', 'password1', 'qwertyui', '11111111', '00000000', 'admin123', 'admin1234', 'abcd1234', '01234567', '87654321'];
function pwProblem(pw, un) { pw = String(pw || ''); if (pw.length < 8) return 'كلمة السر 8 أحرف على الأقل'; if (/^\d+$/.test(pw)) return 'كلمة السر لا تكون أرقامًا فقط'; if (un && un.length >= 3 && pw.toLowerCase().includes(un.toLowerCase())) return 'كلمة السر لا تحتوي اسم الدخول'; if (COMMON.includes(pw.toLowerCase())) return 'كلمة سر شائعة وسهلة التخمين'; return null; }
const b64 = s => Buffer.from(s).toString('base64url');
function signToken(u, days) { const body = b64(JSON.stringify({ u: u.id, v: u.pwv || 1, e: Date.now() + (days ? days * 24 : 12) * 3600 * 1000 })); return body + '.' + crypto.createHmac('sha256', secret).update(body).digest('base64url'); }
function auth(req) {
  const tok = String(req.headers.authorization || '').replace(/^Bearer /, ''); const [body, sig] = tok.split('.'); if (!body || !sig) return null;
  if (!safeEq(sig, crypto.createHmac('sha256', secret).update(body).digest('base64url'))) return null;
  let p; try { p = JSON.parse(Buffer.from(body, 'base64url').toString()); } catch (e) { return null; }
  if (!p || p.e < Date.now()) return null; const u = T.users.get(p.u); if (!u || !u.active || (u.pwv || 1) !== p.v) return null; return u;
}
const fails = new Map(), ipHits = new Map();
setInterval(() => { const now = Date.now(); for (const [k, v] of fails) if (now - v.t > 3600000) fails.delete(k); for (const [k, v] of ipHits) if (now - v.t > 600000) ipHits.delete(k); }, 300000).unref();
const ipOf = req => String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
const pubUser = u => { const c = Object.assign({}, u); delete c.salt; delete c.hash; return c; };
const isMgr = u => u && u.role === 'manager';
const may = (u, what) => isMgr(u) || (what === 'edit' ? u.can_edit !== false : what === 'delete' ? !!u.can_delete : what === 'reports' ? u.can_reports !== false : what === 'create');
class E extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }
const need = (u, what) => { if (!may(u, what)) throw new E('غير مسموح لك بهذا الإجراء — اطلب من المدير', 403); };

// ---------------- التحقق من البيانات ----------------
const str = (v, max = 300) => String(v == null ? '' : v).trim().slice(0, max);
const money = (v, label) => { const n = Number(v); if (!Number.isInteger(n) || n < 0 || n > 1e13) throw new E('المبلغ غير صحيح' + (label ? ' في «' + label + '»' : '')); return n; };
const date = v => { v = str(v || today(), 10); const d = /^\d{4}-\d{2}-\d{2}$/.test(v) ? new Date(v + 'T00:00:00Z') : null; if (!d || isNaN(d) || d.toISOString().slice(0, 10) !== v) throw new E('التاريخ غير صحيح'); return v; };
function items(list, defDate) {
  if (!Array.isArray(list)) throw new E('البنود غير صحيحة');
  const out = []; for (const it of list) {
    const desc = str(it.desc, 200); const price = it.price === '' || it.price == null ? 0 : money(it.price, desc || 'السعر');
    let qty = it.qty === '' || it.qty == null ? 1 : Number(it.qty); if (!(qty > 0) || qty > 1e6) throw new E('الكمية غير صحيحة في «' + (desc || 'بند') + '»'); qty = Math.round(qty * 1000) / 1000;
    if (!desc && !price) continue; if (!desc) throw new E('اكتب اسم البند (مثال: شد شاسيه)');
    const it2 = { desc, qty, price, total: Math.round(qty * price), date: it.date ? date(it.date) : defDate }; const note = str(it.note, 300); if (note) it2.note = note; out.push(it2);
  }
  if (!out.length) throw new E('أضف بندًا واحدًا على الأقل');
  return out;
}
const live = r => r && !r.deleted;
const custOf = id => { const c = T.customers.get(Number(id)); if (!live(c)) throw new E('العميل غير موجود'); return c; };
// الحسابات: 0 = «الشغل» (الأساسي)، وأي رقم تاني = نوع حساب يضيفه المدير (حديد، أوراق…)
const acctOf = (v, allowInactive) => { const n = Number(v) || 0; if (!n) return 0; const t = T.acct_types.get(n); if (!t || t.deleted || (!allowInactive && t.active === false)) throw new E('نوع الحساب غير موجود أو موقوف'); return n; };
const acctName = n => n ? ((T.acct_types.get(n) || {}).name || 'حساب') : 'الشغل';
const opDir = v => v === 'in' ? 'in' : 'out';      // out = هو أخد مني (عليه) ، in = أنا أخدت منه (ليه)
const payDir = v => v === 'out' ? 'out' : 'in';    // in = هو دفع لي ، out = أنا دفعت له
const linkedPaid = (opId, exceptPay) => all('payments').filter(p => live(p) && p.op === opId && p.id !== exceptPay).reduce((a, p) => a + p.amount, 0);
const stamp = (u, row, isNew) => { const t = nowIso(); if (isNew) { row.created_at = t; row.created_by = u.id; } row.updated_at = t; row.updated_by = u.id; return row; };
const aud = (u, action, t, rid, desc, extra) => ({ t: 'audit', row: Object.assign({ id: nid('audit'), at: nowIso(), user: u ? u.id : null, uname: u ? u.name : 'النظام', action, t, rid, desc }, extra || {}) });
const fm = p => (p / 100).toLocaleString('en-US', { maximumFractionDigits: 2 });

// ---------------- العمليات ----------------
const H = {};
H['POST /api/setup'] = async (u, b) => {
  if (T.users.size) throw new E('النظام مُعدّ بالفعل');
  const code = process.env.SETUP_CODE; if (code && !safeEq(str(b.code), code)) throw new E('كود التهيئة غير صحيح', 403);
  const un = str(b.username, 40).toLowerCase(); if (!/^[a-z0-9_.\-]{3,40}$/.test(un)) throw new E('اسم الدخول بالإنجليزي 3 أحرف فأكثر');
  const pr = pwProblem(b.password, un); if (pr) throw new E(pr); if (!str(b.name)) throw new E('اكتب اسمك');
  const salt = crypto.randomBytes(16).toString('hex');
  const row = { id: nid('users'), name: str(b.name, 80), username: un, role: 'manager', salt, hash: await pbkdf(b.password, salt), active: true, pwv: 1, created_at: nowIso(), created_by: null };
  if (str(b.company)) meta.settings.company = str(b.company, 100);
  await commit([{ t: 'users', row }, aud(row, 'setup', 'users', row.id, 'تهيئة النظام وإنشاء حساب المدير')]);
  return { token: signToken(row), me: pubUser(row) };
};
H['POST /api/login'] = async (u0, b, req) => {
  const un = str(b.username, 40).toLowerCase(), ip = ipOf(req);
  const ih = ipHits.get(ip) || { n: 0, t: Date.now() }; if (Date.now() - ih.t > 600000) { ih.n = 0; ih.t = Date.now(); } if (++ih.n > 40) throw new E('محاولات كثيرة، حاول بعد 10 دقائق', 429); ipHits.set(ip, ih);
  const f = fails.get(un); if (f && f.n >= 5 && Date.now() - f.t < 15 * 60000) throw new E('الحساب مقفول 15 دقيقة بسبب محاولات خاطئة', 429);
  const u = all('users').find(x => x.username === un);
  const h = await pbkdf(b.password || '', u ? u.salt : 'x');
  if (!u || !u.active || !safeEq(h, u.hash)) { fails.set(un, { n: (f && Date.now() - f.t < 15 * 60000 ? f.n : 0) + 1, t: Date.now() }); throw new E('اسم الدخول أو كلمة السر غير صحيحة', 401); }
  fails.delete(un); const row = Object.assign({}, u, { last_login: nowIso() });
  await commit([{ t: 'users', row }, aud(row, 'login', 'users', u.id, 'تسجيل دخول' + (b.remember ? ' (تذكرني 30 يوم)' : ''), { ip })]);
  return { token: signToken(row, b.remember ? 30 : 0), me: pubUser(row), days: b.remember ? 30 : 0 };
};
H['GET /api/data'] = async u => {
  const users = all('users').map(x => ({ id: x.id, name: x.name, role: x.role, active: x.active }));
  const out = { ver: meta.ver, today: today(), settings: meta.settings, me: pubUser(u), users, customers: all('customers'), ops: all('ops'), payments: all('payments'), acct_types: all('acct_types').filter(t => !t.deleted) };
  if (canMoney(u)) { for (const t of MONEY_T) out[t] = all(t).filter(live); } else out.boxes = all('boxes').filter(live).map(b => ({ id: b.id, name: b.name, kind: b.kind, active: b.active }));
  return out;
};
H['GET /api/ver'] = async () => ({ ver: meta.ver });

H['POST /api/customers'] = async (u, b) => {
  need(u, 'create'); const name = str(b.name, 120); if (!name) throw new E('اكتب اسم العميل');
  const row = stamp(u, { id: nid('customers'), name, phone: str(b.phone, 40), address: str(b.address, 200), notes: str(b.notes, 1000) }, true);
  await commit([{ t: 'customers', row }, aud(u, 'create', 'customers', row.id, 'إضافة عميل: ' + name)]); return { id: row.id };
};
H['PUT /api/customers/:id'] = async (u, b, req, id) => {
  need(u, 'edit'); const c = custOf(id); const name = str(b.name, 120); if (!name) throw new E('اكتب اسم العميل');
  const row = stamp(u, Object.assign({}, c, { name, phone: str(b.phone, 40), address: str(b.address, 200), notes: str(b.notes, 1000) }));
  await commit([{ t: 'customers', row }, aud(u, 'update', 'customers', c.id, 'تعديل بيانات العميل: ' + name, { before: { name: c.name, phone: c.phone, address: c.address }, after: { name, phone: row.phone, address: row.address } })]); return { id: c.id };
};
H['POST /api/customers/:id/accts'] = async (u, b, req, id) => { need(u, 'create'); const c = custOf(id); const a = acctOf(b.acct); if (!a) throw new E('اختار نوع الحساب'); const cur = Array.isArray(c.accts) ? c.accts : [];
  if (b.remove) { if (all('ops').some(o => live(o) && o.customer === c.id && (o.acct || 0) === a) || all('payments').some(p => live(p) && p.customer === c.id && (p.acct || 0) === a)) throw new E('الحساب ده فيه عمليات أو دفعات، مينفعش يتشال'); if (!cur.includes(a)) return { ok: true };
    const row = stamp(u, Object.assign({}, c, { accts: cur.filter(x => x !== a) })); await commit([{ t: 'customers', row }, aud(u, 'update', 'customers', c.id, 'شيل حساب ' + acctName(a) + ' من العميل ' + c.name)]); return { ok: true }; }
  if (cur.includes(a)) return { ok: true };
  const row = stamp(u, Object.assign({}, c, { accts: cur.concat(a) })); await commit([{ t: 'customers', row }, aud(u, 'update', 'customers', c.id, 'فتح حساب ' + acctName(a) + ' للعميل ' + c.name)]); return { ok: true }; };
H['POST /api/customers/:id/delete'] = async (u, b, req, id) => {
  need(u, 'delete'); const c = custOf(id);
  if (all('ops').some(o => live(o) && o.customer === c.id) || all('payments').some(p => live(p) && p.customer === c.id)) throw new E('العميل له عمليات أو دفعات. احذفها أولًا، أو اترك العميل كما هو');
  const reason = str(b.reason, 300); if (!reason) throw new E('اكتب سبب الحذف');
  const row = stamp(u, Object.assign({}, c, { deleted: true, del_reason: reason, del_by: u.id, del_at: nowIso() }));
  await commit([{ t: 'customers', row }, aud(u, 'delete', 'customers', c.id, 'حذف العميل: ' + c.name, { reason })]); return { ok: true };
};

H['POST /api/ops'] = async (u, b) => {
  need(u, 'create'); let newCust = null; if (!b.customer && str(b.new_customer, 120)) newCust = stamp(u, { id: nid('customers'), name: str(b.new_customer, 120), phone: '', address: '', notes: '' }, true); const c = newCust || custOf(b.customer); const its = items(b.items, date(b.date)); const total = its.reduce((a, i) => a + i.total, 0);
  const paid = b.paid === '' || b.paid == null ? 0 : money(b.paid, 'المدفوع'); if (paid > total) throw new E('المدفوع أكبر من إجمالي العملية');
  const d = date(b.date); const acct = acctOf(b.acct), dir = opDir(b.dir);
  const op = stamp(u, { id: nid('ops'), no: nid('op_no'), customer: c.id, acct, dir, date: d, items: its, total, notes: str(b.notes, 1000) }, true); if (b.review) op.review = true;
  const tag = (acct ? ' [' + acctName(acct) + ']' : '') + (dir === 'in' ? ' (أنا أخدت منه)' : '');
  const ch = (newCust ? [{ t: 'customers', row: newCust }, aud(u, 'create', 'customers', newCust.id, 'إضافة عميل: ' + newCust.name)] : []).concat([{ t: 'ops', row: op }, aud(u, 'create', 'ops', op.id, 'عملية رقم ' + op.no + tag + ' للعميل ' + c.name + ' بقيمة ' + fm(total))]);
  if (paid > 0) { const pd = dir === 'in' ? 'out' : 'in'; const box = optBox(b.box); const p = stamp(u, { id: nid('payments'), no: nid('pay_no'), customer: c.id, acct, dir: pd, op: op.id, date: d, amount: paid, notes: 'مدفوع مع العملية ' + op.no, box, method: box && T.boxes.get(box).kind === 'bank' ? 'transfer' : 'cash' }, true); if (b.review) p.review = true; ch.push({ t: 'payments', row: p }, aud(u, 'create', 'payments', p.id, (pd === 'out' ? 'دفعة ' + fm(paid) + ' مني لـ ' : 'دفعة ' + fm(paid) + ' من ') + c.name + ' مع العملية ' + op.no + tag)); }
  await commit(ch); return { id: op.id, no: op.no, customer: c.id };
};
H['PUT /api/ops/:id'] = async (u, b, req, id) => {
  need(u, 'edit'); const o = T.ops.get(Number(id)); if (!live(o)) throw new E('العملية غير موجودة');
  const its = items(b.items, date(b.date)); const total = its.reduce((a, i) => a + i.total, 0); const lp = linkedPaid(o.id);
  if (total < lp) throw new E('إجمالي العملية أقل من المدفوع عليها (' + fm(lp) + '). عدّل الدفعة أولًا');
  const patch = { date: date(b.date), items: its, total, notes: str(b.notes, 1000) };
  if (b.dir !== undefined || b.acct !== undefined) { const nd = b.dir !== undefined ? opDir(b.dir) : (o.dir || 'out'), na = b.acct !== undefined ? acctOf(b.acct, (o.acct || 0) === (Number(b.acct) || 0)) : (o.acct || 0); if ((nd !== (o.dir || 'out') || na !== (o.acct || 0)) && lp > 0) throw new E('العملية عليها دفعات، مينفعش تغيّر الحساب أو الاتجاه. عدّل الدفعات الأول'); patch.dir = nd; patch.acct = na; }
  const row = stamp(u, Object.assign({}, o, patch)); delete row.review;
  await commit([{ t: 'ops', row }, aud(u, 'update', 'ops', o.id, 'تعديل العملية ' + o.no + (o.total !== total ? ': الإجمالي من ' + fm(o.total) + ' إلى ' + fm(total) : ''), { reason: str(b.reason, 300), before: { date: o.date, total: o.total, items: o.items }, after: { date: row.date, total, items: its } })]); return { id: o.id };
};
H['POST /api/reviewed'] = async (u, b) => { need(u, 'edit'); const t = b.t === 'payments' ? 'payments' : 'ops'; const r = T[t].get(Number(b.id)); if (!live(r)) throw new E('غير موجود'); if (!r.review) return { ok: true };
  const row = stamp(u, Object.assign({}, r)); delete row.review; await commit([{ t, row }, aud(u, 'update', t, r.id, 'تمت مراجعة ' + (t === 'ops' ? 'العملية ' : 'الدفعة ') + r.no + ' (كانت مسجّلة بالصوت)')]); return { ok: true }; };
H['POST /api/ops/:id/delete'] = async (u, b, req, id) => {
  need(u, 'delete'); const o = T.ops.get(Number(id)); if (!live(o)) throw new E('العملية غير موجودة');
  const reason = str(b.reason, 300); if (!reason) throw new E('اكتب سبب الحذف (يظهر في سجل التعديلات)');
  const ch = [{ t: 'ops', row: stamp(u, Object.assign({}, o, { deleted: true, del_reason: reason, del_by: u.id, del_at: nowIso() })) }];
  const linked = all('payments').filter(p => live(p) && p.op === o.id);
  for (const p of linked) ch.push({ t: 'payments', row: stamp(u, Object.assign({}, p, { op: null, notes: (p.notes ? p.notes + ' — ' : '') + 'كانت على العملية المحذوفة ' + o.no })) });
  ch.push(aud(u, 'delete', 'ops', o.id, 'حذف العملية ' + o.no + ' بقيمة ' + fm(o.total) + (linked.length ? ' (دفعاتها بقت على الحساب العام)' : ''), { reason, before: { total: o.total, items: o.items } }));
  await commit(ch); return { ok: true };
};

function payBody(u, b, self) {
  const c = custOf(b.customer != null ? b.customer : self.customer); const amount = money(b.amount, 'المبلغ'); if (!amount) throw new E('اكتب المبلغ المدفوع');
  let op = b.op ? Number(b.op) : null; let acct, dir;
  if (op) { const o = T.ops.get(op); if (!live(o) || o.customer !== c.id) throw new E('العملية غير صحيحة'); acct = o.acct || 0; dir = (o.dir || 'out') === 'in' ? 'out' : 'in'; const rem = o.total - linkedPaid(op, self && self.id); if (amount > rem) throw new E('المبلغ أكبر من الباقي على العملية ' + o.no + ' (' + fm(rem) + '). اختار «على الحساب» لو دفع زيادة'); }
  if (!op) { acct = acctOf(b.acct !== undefined ? b.acct : (self ? self.acct : 0), self && (self.acct || 0) === (Number(b.acct) || 0)); dir = payDir(b.dir !== undefined ? b.dir : (self ? self.dir : 'in')); }
  const box = optBox(b.box, self ? self.box : null); const method = box ? (T.boxes.get(box).kind === 'bank' ? 'transfer' : 'cash') : b.method === 'transfer' ? 'transfer' : b.method === undefined && self ? self.method || 'cash' : 'cash';
  return { customer: c.id, op, acct, dir, amount, date: date(b.date), notes: str(b.notes, 500), method, box, cname: c.name };
}
H['POST /api/payments'] = async (u, b) => {
  need(u, 'create'); const v = payBody(u, b, null); const cname = v.cname; delete v.cname; if (b.review) v.review = true;
  const row = stamp(u, Object.assign({ id: nid('payments'), no: nid('pay_no') }, v), true);
  await commit([{ t: 'payments', row }, aud(u, 'create', 'payments', row.id, (row.dir === 'out' ? 'دفعة ' + fm(row.amount) + ' مني لـ ' : 'دفعة ' + fm(row.amount) + ' من ') + cname + (row.acct ? ' [' + acctName(row.acct) + ']' : ''))]); return { id: row.id, no: row.no };
};
H['PUT /api/payments/:id'] = async (u, b, req, id) => {
  need(u, 'edit'); const p = T.payments.get(Number(id)); if (!live(p)) throw new E('الدفعة غير موجودة');
  const v = payBody(u, Object.assign({}, b, { customer: p.customer }), p); delete v.cname;
  const row = stamp(u, Object.assign({}, p, v)); delete row.review;
  await commit([{ t: 'payments', row }, aud(u, 'update', 'payments', p.id, 'تعديل الدفعة ' + p.no + (p.amount !== row.amount ? ': من ' + fm(p.amount) + ' إلى ' + fm(row.amount) : ''), { reason: str(b.reason, 300), before: { amount: p.amount, date: p.date, op: p.op }, after: { amount: row.amount, date: row.date, op: row.op } })]); return { id: p.id };
};
H['POST /api/payments/:id/delete'] = async (u, b, req, id) => {
  need(u, 'delete'); const p = T.payments.get(Number(id)); if (!live(p)) throw new E('الدفعة غير موجودة');
  const reason = str(b.reason, 300); if (!reason) throw new E('اكتب سبب الحذف (يظهر في سجل التعديلات)');
  await commit([{ t: 'payments', row: stamp(u, Object.assign({}, p, { deleted: true, del_reason: reason, del_by: u.id, del_at: nowIso() })) }, aud(u, 'delete', 'payments', p.id, 'حذف الدفعة ' + p.no + ' بقيمة ' + fm(p.amount), { reason, before: { amount: p.amount, date: p.date } })]); return { ok: true };
};

// ---- أنواع الحسابات (حديد، أوراق…) ----
H['POST /api/accts'] = async (u, b) => { if (u.role !== 'manager') throw new E('للمدير فقط', 403); const name = str(b.name, 40); if (!name) throw new E('اكتب اسم الحساب (مثال: حديد)'); if (name === 'الشغل' || all('acct_types').some(t => !t.deleted && t.name === name)) throw new E('الاسم ده موجود'); const row = stamp(u, { id: nid('acct_types'), name, active: true }, true); await commit([{ t: 'acct_types', row }, aud(u, 'create', 'acct_types', row.id, 'إضافة نوع حساب: ' + name)]); return { id: row.id }; };
H['PUT /api/accts/:id'] = async (u, b, req, id) => { if (u.role !== 'manager') throw new E('للمدير فقط', 403); const t = T.acct_types.get(Number(id)); if (!t || t.deleted) throw new E('غير موجود'); const name = str(b.name, 40) || t.name; if (name === 'الشغل' || all('acct_types').some(x => !x.deleted && x.id !== t.id && x.name === name)) throw new E('الاسم ده موجود'); const row = stamp(u, Object.assign({}, t, { name, active: b.active !== false })); await commit([{ t: 'acct_types', row }, aud(u, 'update', 'acct_types', t.id, 'تعديل نوع الحساب: ' + t.name + (name !== t.name ? ' ← ' + name : '') + (row.active ? '' : ' (موقوف)'))]); return { ok: true }; };
// ---- المستخدمون والإعدادات (المدير فقط) ----
const mgr = u => { if (!isMgr(u)) throw new E('هذه الصفحة للمدير فقط', 403); };
// ================= العمال والسيولة =================
// الأسبوع: من الخميس للأربع (6 أيام شغل، الجمعة إجازة)، والقبض يوم الأربع
const canMoney = u => isMgr(u) || !!(u && u.can_money);
const needMoney = u => { if (!canMoney(u)) throw new E('العمال والسيولة للمدير أو اللي المدير يسمحله', 403); };
const addD = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const dow = d => new Date(d + 'T00:00:00Z').getUTCDay();
const wkEnd = d => addD(d, (3 - dow(d) + 7) % 7);
const WDAYS = 6;
const workerOf = id => { const w = T.workers.get(Number(id)); if (!live(w)) throw new E('العامل غير موجود'); return w; };
const boxOf = (id, allowInactive) => { const b = T.boxes.get(Number(id)); if (!live(b) || (!allowInactive && b.active === false)) throw new E('الخزنة / البنك غير موجود'); return b; };
const optBox = (v, cur) => v === undefined ? (cur || null) : (v === null || v === '' || v === 0 || v === '0') ? null : boxOf(v, Number(v) === cur).id;
const advOut = (wid, exceptLog, exceptPr) => { let t = 0; for (const l of all('wlog')) if (live(l) && l.worker === wid && l.id !== exceptLog) { if (l.kind === 'advance') t += l.amount; else if (l.kind === 'repay') t -= l.amount; } for (const p of all('payrolls')) if (live(p) && p.worker === wid && p.id !== exceptPr) t -= p.adv || 0; return t; };
const paidWeek = (wid, week) => all('payrolls').find(p => live(p) && p.worker === wid && p.week === week);
const wname = w => w.name;
const WK = { absent: 'غياب', bonus: 'زيادة', deduct: 'خصم', advance: 'سلفة', repay: 'رد سلفة' };

H['POST /api/workers'] = async (u, b) => { needMoney(u); need(u, 'create'); const name = str(b.name, 80); if (!name) throw new E('اكتب اسم العامل'); if (all('workers').some(w => live(w) && w.name === name)) throw new E('في عامل بنفس الاسم'); const wage = money(b.wage, 'الأجر'); if (!wage) throw new E('اكتب أجر الأسبوع');
  const row = stamp(u, { id: nid('workers'), name, phone: str(b.phone, 40), wage, start: b.start ? date(b.start) : today(), notes: str(b.notes, 500), active: true }, true);
  await commit([{ t: 'workers', row }, aud(u, 'create', 'workers', row.id, 'إضافة عامل: ' + name + ' بأجر ' + fm(wage) + ' في الأسبوع')]); return { id: row.id }; };
H['PUT /api/workers/:id'] = async (u, b, req, id) => { needMoney(u); need(u, 'edit'); const w = workerOf(id); const name = str(b.name, 80) || w.name; if (all('workers').some(x => live(x) && x.id !== w.id && x.name === name)) throw new E('في عامل بنفس الاسم'); const wage = b.wage === undefined ? w.wage : money(b.wage, 'الأجر'); if (!wage) throw new E('اكتب أجر الأسبوع');
  const row = stamp(u, Object.assign({}, w, { name, phone: b.phone === undefined ? w.phone : str(b.phone, 40), wage, start: b.start ? date(b.start) : w.start, notes: b.notes === undefined ? w.notes : str(b.notes, 500), active: b.active !== false }));
  await commit([{ t: 'workers', row }, aud(u, 'update', 'workers', w.id, 'تعديل العامل ' + name + (wage !== w.wage ? ': الأجر من ' + fm(w.wage) + ' إلى ' + fm(wage) : '') + (w.active !== false && !row.active ? ' (ساب الشغل)' : !w.active && row.active ? ' (رجع الشغل)' : ''))]); return { id: w.id }; };
H['POST /api/workers/:id/delete'] = async (u, b, req, id) => { needMoney(u); need(u, 'delete'); const w = workerOf(id); if (all('wlog').some(l => live(l) && l.worker === w.id) || all('payrolls').some(p => live(p) && p.worker === w.id)) throw new E('العامل ليه سجلات. خليه «ساب الشغل» بدل الحذف'); const reason = str(b.reason, 300); if (!reason) throw new E('اكتب سبب الحذف');
  await commit([{ t: 'workers', row: stamp(u, Object.assign({}, w, { deleted: true, del_reason: reason, del_at: nowIso(), del_by: u.id })) }, aud(u, 'delete', 'workers', w.id, 'حذف العامل: ' + w.name, { reason })]); return { ok: true }; };

function wlogBody(b) {
  const w = workerOf(b.worker); const kind = WK[b.kind] ? b.kind : null; if (!kind) throw new E('نوع الحركة غير صحيح'); const d = date(b.date); const row = { worker: w.id, kind, date: d, note: str(b.note, 300) };
  if (kind === 'absent') { const days = Number(b.days || 1); if (!(days > 0) || days > WDAYS || Math.round(days * 2) !== days * 2) throw new E('عدد أيام الغياب غير صحيح (يوم أو نص يوم)'); if (dow(d) === 5) throw new E('الجمعة إجازة أصلًا'); row.days = days; row.week = wkEnd(d); }
  else { row.amount = money(b.amount, WK[kind]); if (!row.amount) throw new E('اكتب المبلغ'); }
  if (kind === 'bonus' || kind === 'deduct') row.week = wkEnd(d);
  if (kind === 'advance') { row.per_week = b.per_week ? money(b.per_week, 'القسط') : 0; row.box = optBox(b.box); }
  if (kind === 'repay') row.box = optBox(b.box);
  if (row.week && paidWeek(w.id, row.week)) throw new E('أسبوع ' + w.name + ' اللي بيخلص ' + row.week.split('-').reverse().join('/') + ' اتقبض خلاص. امسح القبض الأول لو عايز تعدّل');
  return { w, row };
}
H['POST /api/wlog'] = async (u, b) => { needMoney(u); need(u, 'create'); const { w, row } = wlogBody(b);
  if (row.kind === 'absent' && all('wlog').some(l => live(l) && l.worker === w.id && l.kind === 'absent' && l.date === row.date)) throw new E('الغياب ده متسجل قبل كده لنفس اليوم');
  if (row.kind === 'repay' && row.amount > advOut(w.id)) throw new E('المبلغ أكبر من باقي السلفة (' + fm(advOut(w.id)) + ')');
  const r = stamp(u, Object.assign({ id: nid('wlog') }, row), true);
  await commit([{ t: 'wlog', row: r }, aud(u, 'create', 'wlog', r.id, WK[r.kind] + ' — ' + w.name + (r.kind === 'absent' ? ': ' + r.days + ' يوم بتاريخ ' + r.date : ': ' + fm(r.amount)))]); return { id: r.id }; };
H['POST /api/wlog/:id/delete'] = async (u, b, req, id) => { needMoney(u); need(u, 'delete'); const l = T.wlog.get(Number(id)); if (!live(l)) throw new E('الحركة غير موجودة'); const w = T.workers.get(l.worker);
  if (l.week && paidWeek(l.worker, l.week)) throw new E('الأسبوع ده اتقبض. امسح القبض الأول');
  if (l.kind === 'advance' && advOut(l.worker, l.id) < 0) throw new E('السلفة دي اتخصم منها. امسح القبض أو رد السلفة الأول');
  const reason = str(b.reason, 300); if (!reason) throw new E('اكتب سبب الحذف');
  await commit([{ t: 'wlog', row: stamp(u, Object.assign({}, l, { deleted: true, del_reason: reason, del_at: nowIso(), del_by: u.id })) }, aud(u, 'delete', 'wlog', l.id, 'حذف ' + WK[l.kind] + ' — ' + (w ? w.name : '') + (l.amount ? ': ' + fm(l.amount) : ': ' + l.days + ' يوم ' + l.date), { reason })]); return { ok: true }; };

// حساب أسبوع عامل (نفس الحساب في الواجهة)
function weekCalc(w, week) {
  const logs = all('wlog').filter(l => live(l) && l.worker === w.id && l.week === week);
  const absent = logs.filter(l => l.kind === 'absent').reduce((a, l) => a + l.days, 0);
  const bonus = logs.filter(l => l.kind === 'bonus').reduce((a, l) => a + l.amount, 0), deduct = logs.filter(l => l.kind === 'deduct').reduce((a, l) => a + l.amount, 0);
  const absAmt = Math.round(w.wage * Math.min(absent, WDAYS) / WDAYS);
  return { wage: w.wage, absent, abs_amt: absAmt, bonus, deduct, gross: w.wage - absAmt + bonus - deduct };
}
H['POST /api/payrolls'] = async (u, b) => { needMoney(u); need(u, 'create'); const week = date(b.week); if (dow(week) !== 3) throw new E('أسبوع القبض لازم يخلص يوم أربع'); if (addD(week, -6) > today()) throw new E('الأسبوع ده لسه مبدأش');
  const pd = date(b.date || today()); const box = optBox(b.box); if (!Array.isArray(b.lines) || !b.lines.length) throw new E('اختار عامل واحد على الأقل');
  const ch = []; const seen = new Set(); let tot = 0;
  for (const ln of b.lines) { const w = workerOf(ln.worker); if (seen.has(w.id)) continue; seen.add(w.id); if (paidWeek(w.id, week)) throw new E(w.name + ' اتقبض الأسبوع ده قبل كده');
    const c = weekCalc(w, week); const adv = ln.adv ? money(ln.adv, 'قسط السلفة') : 0; const out = advOut(w.id); if (adv > out) throw new E('قسط السلفة لـ ' + w.name + ' أكبر من الباقي عليه (' + fm(out) + ')');
    const net = c.gross - adv; if (net < 0) throw new E('صافي ' + w.name + ' بالسالب. قلّل قسط السلفة أو الخصم');
    const row = stamp(u, Object.assign({ id: nid('payrolls'), worker: w.id, week, date: pd, box }, c, { adv, net, note: str(ln.note, 300) }), true); tot += net;
    ch.push({ t: 'payrolls', row }, aud(u, 'create', 'payrolls', row.id, 'قبض ' + w.name + ' أسبوع ' + week + ': صافي ' + fm(net) + (adv ? ' (اتخصم سلفة ' + fm(adv) + ')' : ''))); }
  await commit(ch); return { ok: true, total: tot, n: seen.size }; };
H['POST /api/payrolls/:id/delete'] = async (u, b, req, id) => { needMoney(u); need(u, 'delete'); const p = T.payrolls.get(Number(id)); if (!live(p)) throw new E('القبض غير موجود'); const reason = str(b.reason, 300); if (!reason) throw new E('اكتب سبب الحذف'); const w = T.workers.get(p.worker);
  await commit([{ t: 'payrolls', row: stamp(u, Object.assign({}, p, { deleted: true, del_reason: reason, del_at: nowIso(), del_by: u.id })) }, aud(u, 'delete', 'payrolls', p.id, 'إلغاء قبض ' + (w ? w.name : '') + ' أسبوع ' + p.week + ' (' + fm(p.net) + ')', { reason })]); return { ok: true }; };

// الخزن والبنوك
H['POST /api/boxes'] = async (u, b) => { mgr(u); const name = str(b.name, 60); if (!name) throw new E('اكتب الاسم (مثال: الخزنة، بنك مصر)'); if (all('boxes').some(x => live(x) && x.name === name)) throw new E('الاسم ده موجود');
  const row = stamp(u, { id: nid('boxes'), name, kind: b.kind === 'bank' ? 'bank' : 'cash', opening: b.opening === '' || b.opening == null ? 0 : money(b.opening, 'الرصيد'), neg: !!b.neg, since: date(b.since), active: true }, true);
  await commit([{ t: 'boxes', row }, aud(u, 'create', 'boxes', row.id, 'إضافة ' + (row.kind === 'bank' ? 'بنك' : 'خزنة') + ': ' + name + ' برصيد ' + (row.neg ? '-' : '') + fm(row.opening) + ' من ' + row.since)]); return { id: row.id }; };
H['PUT /api/boxes/:id'] = async (u, b, req, id) => { mgr(u); const x = boxOf(id, true); const name = str(b.name, 60) || x.name; if (all('boxes').some(y => live(y) && y.id !== x.id && y.name === name)) throw new E('الاسم ده موجود');
  const row = stamp(u, Object.assign({}, x, { name, kind: b.kind === undefined ? x.kind : b.kind === 'bank' ? 'bank' : 'cash', opening: b.opening === undefined ? x.opening : money(b.opening || 0, 'الرصيد'), neg: b.neg === undefined ? x.neg : !!b.neg, since: b.since ? date(b.since) : x.since, active: b.active !== false }));
  await commit([{ t: 'boxes', row }, aud(u, 'update', 'boxes', x.id, 'تعديل ' + name + (row.opening !== x.opening || row.since !== x.since || !!row.neg !== !!x.neg ? ': رصيد البداية من ' + (x.neg ? '-' : '') + fm(x.opening) + ' إلى ' + (row.neg ? '-' : '') + fm(row.opening) + ' من ' + row.since : '') + (row.active ? '' : ' (موقوف)'))]); return { ok: true }; };
H['POST /api/moves'] = async (u, b) => { needMoney(u); need(u, 'create'); const kind = ['in', 'out', 'xfer'].includes(b.kind) ? b.kind : null; if (!kind) throw new E('نوع الحركة غير صحيح'); const bx = boxOf(b.box); const amount = money(b.amount, 'المبلغ'); if (!amount) throw new E('اكتب المبلغ');
  const row = { id: nid('moves'), kind, box: bx.id, amount, date: date(b.date), note: str(b.note, 300) };
  if (kind === 'xfer') { const to = boxOf(b.to); if (to.id === bx.id) throw new E('اختار مكان تاني للتحويل'); row.to = to.id; } else if (!row.note) throw new E(kind === 'out' ? 'اكتب المصروف ده كان على إيه' : 'اكتب الفلوس دي جت منين');
  stamp(u, row, true); const lbl = kind === 'xfer' ? 'تحويل ' + fm(amount) + ' من ' + bx.name + ' إلى ' + T.boxes.get(row.to).name : (kind === 'in' ? 'إيداع ' : 'مصروف ') + fm(amount) + ' — ' + bx.name + ': ' + row.note;
  await commit([{ t: 'moves', row }, aud(u, 'create', 'moves', row.id, lbl)]); return { id: row.id }; };
H['POST /api/moves/:id/delete'] = async (u, b, req, id) => { needMoney(u); need(u, 'delete'); const m = T.moves.get(Number(id)); if (!live(m)) throw new E('الحركة غير موجودة'); const reason = str(b.reason, 300); if (!reason) throw new E('اكتب سبب الحذف');
  await commit([{ t: 'moves', row: stamp(u, Object.assign({}, m, { deleted: true, del_reason: reason, del_at: nowIso(), del_by: u.id })) }, aud(u, 'delete', 'moves', m.id, 'حذف حركة خزنة ' + fm(m.amount) + (m.note ? ': ' + m.note : ''), { reason })]); return { ok: true }; };
// الشركاء: اللي بياخده من الورشة، واللي بيصرفه / بيحاسب بيه، واللي بيرجّعه
const partnerOf = id => { const p = T.partners.get(Number(id)); if (!live(p)) throw new E('الشريك غير موجود'); return p; };
const PK = { take: 'أخد من الورشة', spend: 'صرف / حاسب', return: 'رجّع للورشة' };
const pBal = id => { let t = 0; for (const m of all('pmoves')) if (live(m) && m.partner === id) t += m.kind === 'take' ? m.amount : -m.amount; return t; };
H['POST /api/partners'] = async (u, b) => { mgr(u); const name = str(b.name, 80); if (!name) throw new E('اكتب اسم الشريك'); if (all('partners').some(x => live(x) && x.name === name)) throw new E('في شريك بنفس الاسم');
  const row = stamp(u, { id: nid('partners'), name, notes: str(b.notes, 300), active: true }, true);
  await commit([{ t: 'partners', row }, aud(u, 'create', 'partners', row.id, 'إضافة شريك: ' + name)]); return { id: row.id }; };
H['PUT /api/partners/:id'] = async (u, b, req, id) => { mgr(u); const x = partnerOf(id); const name = str(b.name, 80) || x.name; if (all('partners').some(y => live(y) && y.id !== x.id && y.name === name)) throw new E('في شريك بنفس الاسم');
  const row = stamp(u, Object.assign({}, x, { name, notes: b.notes === undefined ? x.notes : str(b.notes, 300), active: b.active !== false }));
  await commit([{ t: 'partners', row }, aud(u, 'update', 'partners', x.id, 'تعديل الشريك ' + name + (x.name !== name ? ' (كان ' + x.name + ')' : ''))]); return { ok: true }; };
H['POST /api/partners/:id/delete'] = async (u, b, req, id) => { mgr(u); const x = partnerOf(id); if (all('pmoves').some(m => live(m) && m.partner === x.id)) throw new E('الشريك ده عليه حركات. امسحها الأول أو وقّفه بدل ما تمسحه'); const reason = str(b.reason, 300); if (!reason) throw new E('اكتب سبب الحذف');
  await commit([{ t: 'partners', row: stamp(u, Object.assign({}, x, { deleted: true, del_reason: reason, del_at: nowIso(), del_by: u.id })) }, aud(u, 'delete', 'partners', x.id, 'حذف الشريك: ' + x.name, { reason })]); return { ok: true }; };
H['POST /api/pmoves'] = async (u, b) => { needMoney(u); need(u, 'create'); const p = partnerOf(b.partner); if (p.active === false) throw new E('الشريك ده موقوف'); const kind = ['take', 'spend', 'return'].includes(b.kind) ? b.kind : null; if (!kind) throw new E('نوع الحركة غير صحيح');
  const amount = money(b.amount, 'المبلغ'); if (!amount) throw new E('اكتب المبلغ'); const note = str(b.note, 300); const who = str(b.who, 100);
  if (kind === 'spend' && !note && !who) throw new E('اكتب صرف على إيه أو حاسب مين');
  const box = kind === 'spend' ? null : optBox(b.box);
  const row = stamp(u, { id: nid('pmoves'), partner: p.id, kind, amount, date: date(b.date), note, who, box, src: b.src === 'voice' ? 'voice' : undefined }, true); if (!row.src) delete row.src;
  await commit([{ t: 'pmoves', row }, aud(u, 'create', 'pmoves', row.id, p.name + ' — ' + PK[kind] + ' ' + fm(amount) + (who ? ' (' + who + ')' : '') + (note ? ': ' + note : '') + (b.src === 'voice' ? ' [بالصوت]' : ''))]); return { id: row.id, bal: pBal(p.id) }; };
H['POST /api/pmoves/:id/delete'] = async (u, b, req, id) => { needMoney(u); need(u, 'delete'); const m = T.pmoves.get(Number(id)); if (!live(m)) throw new E('الحركة غير موجودة'); const reason = str(b.reason, 300); if (!reason) throw new E('اكتب سبب الحذف'); const p = T.partners.get(m.partner);
  await commit([{ t: 'pmoves', row: stamp(u, Object.assign({}, m, { deleted: true, del_reason: reason, del_at: nowIso(), del_by: u.id })) }, aud(u, 'delete', 'pmoves', m.id, 'حذف حركة ' + (p ? p.name : '') + ' — ' + PK[m.kind] + ' ' + fm(m.amount), { reason })]); return { ok: true }; };
H['GET /api/users'] = async u => { mgr(u); return { users: all('users').map(pubUser) }; };
H['POST /api/users'] = async (u, b) => {
  mgr(u); const un = str(b.username, 40).toLowerCase(); if (!/^[a-z0-9_.\-]{3,40}$/.test(un)) throw new E('اسم الدخول بالإنجليزي 3 أحرف فأكثر (حروف وأرقام)');
  if (all('users').some(x => x.username === un)) throw new E('اسم الدخول مستخدم من قبل'); if (!str(b.name)) throw new E('اكتب اسم الشخص');
  const pr = pwProblem(b.password, un); if (pr) throw new E(pr); const salt = crypto.randomBytes(16).toString('hex');
  const row = stamp(u, { id: nid('users'), name: str(b.name, 80), username: un, role: b.role === 'manager' ? 'manager' : 'accountant', salt, hash: await pbkdf(b.password, salt), active: true, can_edit: b.can_edit !== false, can_delete: !!b.can_delete, can_reports: b.can_reports !== false, can_money: !!b.can_money, pwv: 1 }, true);
  await commit([{ t: 'users', row }, aud(u, 'create', 'users', row.id, 'إضافة مستخدم: ' + row.name + ' (' + (row.role === 'manager' ? 'مدير' : 'محاسب') + ')')]); return { id: row.id };
};
H['PUT /api/users/:id'] = async (u, b, req, id) => {
  mgr(u); const x = T.users.get(Number(id)); if (!x) throw new E('المستخدم غير موجود');
  const row = Object.assign({}, x, { name: str(b.name, 80) || x.name, role: b.role === 'manager' ? 'manager' : 'accountant', active: b.active !== false, can_edit: b.can_edit !== false, can_delete: !!b.can_delete, can_reports: b.can_reports !== false, can_money: !!b.can_money });
  if (x.id === u.id && (row.role !== 'manager' || !row.active)) throw new E('لا يمكنك إلغاء صلاحية المدير أو إيقاف حسابك أنت');
  if (b.password) { const pr = pwProblem(b.password, x.username); if (pr) throw new E(pr); row.salt = crypto.randomBytes(16).toString('hex'); row.hash = await pbkdf(b.password, row.salt); row.pwv = (x.pwv || 1) + 1; }
  if (!row.active) row.pwv = (row.pwv || 1) + 1;
  stamp(u, row); await commit([{ t: 'users', row }, aud(u, 'update', 'users', x.id, 'تعديل المستخدم ' + row.name + (b.password ? ' (تغيير كلمة السر)' : '') + (!row.active ? ' (إيقاف)' : ''))]); return { id: x.id };
};
H['POST /api/me/password'] = async (u, b) => {
  if (!safeEq(await pbkdf(b.old || '', u.salt), u.hash)) throw new E('كلمة السر الحالية غير صحيحة', 403);
  const pr = pwProblem(b.password, u.username); if (pr) throw new E(pr);
  const row = Object.assign({}, u); row.salt = crypto.randomBytes(16).toString('hex'); row.hash = await pbkdf(b.password, row.salt); row.pwv = (u.pwv || 1) + 1;
  await commit([{ t: 'users', row }, aud(u, 'update', 'users', u.id, 'تغيير كلمة السر')]); return { token: signToken(row) };
};
H['PUT /api/settings'] = async (u, b) => { mgr(u); meta.settings = { company: str(b.company, 100) || 'الورشة', phone: str(b.phone, 60), address: str(b.address, 200) }; await commit([aud(u, 'update', 'settings', null, 'تعديل بيانات الورشة')]); return { ok: true }; };
H['GET /api/audit'] = async u => { mgr(u); return { rows: all('audit').slice(-3000).reverse() }; };
H['GET /api/backups'] = async u => { mgr(u); return { list: await persist.snapList(), last: lastSnap, keep: SNAP_KEEP }; };
H['POST /api/backups/take'] = async u => { mgr(u); const s = await takeSnapshot('يدوي'); if (!s) throw new E('في نسخة بتتعمل دلوقتي، جرّب بعد ثواني'); return s; };
H['GET /api/backups/:id'] = async (u, b, req, id) => { mgr(u); const s = await persist.snapGet(id); if (!s) throw new E('النسخة غير موجودة', 404); return s; };
H['GET /api/backup'] = async u => { mgr(u); return dataSnapshot(); };
H['POST /api/restore'] = async (u, b) => {
  mgr(u); const d = b && b.data; if (!d || d.app !== 'workshop-ledger' || !d.rows) throw new E('الملف ليس نسخة احتياطية من هذا النظام');
  const pick = ['customers', 'ops', 'payments'].concat(['acct_types'].concat(MONEY_T).filter(t => Array.isArray(d.rows[t]))); for (const t of pick) if (!Array.isArray(d.rows[t]) || d.rows[t].some(r => !r || !Number.isInteger(r.id))) throw new E('ملف النسخة تالف');
  await takeSnapshot('قبل الاستعادة');
  await persist.replaceRows(pick, d.rows);
  for (const t of pick) { T[t].clear(); for (const r of d.rows[t]) T[t].set(r.id, r); meta.seq[t] = Math.max(meta.seq[t] || 0, ...d.rows[t].map(r => r.id), 0); }
  meta.seq.op_no = Math.max(meta.seq.op_no || 0, ...d.rows.ops.map(r => r.no || 0), 0); meta.seq.pay_no = Math.max(meta.seq.pay_no || 0, ...d.rows.payments.map(r => r.no || 0), 0);
  await commit([aud(u, 'restore', 'backup', null, 'استعادة نسخة احتياطية بتاريخ ' + d.at + ' (' + d.rows.customers.length + ' عميل)')]); return { ok: true };
};

// ---- النسخ التلقائي على كمبيوتر الورشة: مفتاح خاص لا يفعل شيئًا إلا تنزيل نسخة ----
const sha = x => crypto.createHash('sha256').update(String(x)).digest('hex');
const bk = () => (meta.backup = meta.backup || {});
function backupKeyOk(k) {
  k = String(k || '').trim(); if (k.length < 20) return false; const b = bk();
  if (b.key_hash && safeEq(sha(k), b.key_hash)) return true;
  return !!(process.env.BACKUP_KEY && !b.env_off && safeEq(k, process.env.BACKUP_KEY));
}
const pullHits = new Map();
function pullGuard(req) { const ip = ipOf(req); const x = pullHits.get(ip) || { n: 0, bad: 0, t: Date.now() }; if (Date.now() - x.t > 3600000) { x.n = 0; x.bad = 0; x.t = Date.now(); } pullHits.set(ip, x); if (x.bad >= 10 || x.n >= 30) throw new E('محاولات كثيرة، حاول بعد ساعة', 429); x.n++; return x; }
async function saveMetaOnly() { await persist.save([], { meta }); }
H['GET /api/pull-backup'] = async (u, b, req) => {
  const g = pullGuard(req); if (!backupKeyOk(req.headers['x-backup-key'])) { g.bad++; throw new E('مفتاح النسخ غير صحيح أو موقوف', 403); }
  const snap = dataSnapshot(); const body = JSON.stringify(snap);
  bk().last_pull = { at: nowIso(), ip: ipOf(req), bytes: body.length }; await lock(saveMetaOnly);
  return { __raw: body, __sha: crypto.createHash('sha256').update(body).digest('hex') };
};
H['POST /api/pull-backup/done'] = async (u, b, req) => {
  const g = pullGuard(req); if (!backupKeyOk(req.headers['x-backup-key'])) { g.bad++; throw new E('مفتاح النسخ غير صحيح', 403); }
  bk().last_done = { at: nowIso(), file: str(b.file, 120), bytes: Number(b.bytes) || 0, kept: Number(b.kept) || 0, host: str(b.host, 60) }; await saveMetaOnly(); return { ok: true };
};
H['GET /api/backup-key'] = async u => { mgr(u); const x = bk(); return { active: !!(x.key_hash || (process.env.BACKUP_KEY && !x.env_off)), created_at: x.key_at || null, last_pull: x.last_pull || null, last_done: x.last_done || null }; };
H['POST /api/backup-key/new'] = async u => { mgr(u); const key = crypto.randomBytes(24).toString('hex'); const x = bk(); x.key_hash = sha(key); x.key_at = nowIso(); x.env_off = true; await commit([aud(u, 'update', 'backup', null, 'عمل مفتاح جديد للنسخ التلقائي على الكمبيوتر (القديم اتلغى)')]); return { key }; };
H['POST /api/backup-key/off'] = async u => { mgr(u); const x = bk(); x.key_hash = null; x.env_off = true; await commit([aud(u, 'update', 'backup', null, 'إيقاف مفتاح النسخ التلقائي على الكمبيوتر')]); return { ok: true }; };

// ---------------- HTTP ----------------
function headers(req, type) {
  const h = { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Permissions-Policy': 'camera=(), microphone=(self), geolocation=()',
    'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'" };
  if (req.headers['x-forwarded-proto'] === 'https') h['Strict-Transport-Security'] = 'max-age=31536000';
  return h;
}
function send(req, res, status, body) {
  const h = headers(req, 'application/json; charset=utf-8'); h['Cache-Control'] = 'no-store'; let buf = Buffer.from(JSON.stringify(body));
  if (buf.length > 2048 && /gzip/.test(req.headers['accept-encoding'] || '')) { buf = zlib.gzipSync(buf); h['Content-Encoding'] = 'gzip'; }
  res.writeHead(status, h); res.end(buf);
}
const readBody = (req, max) => new Promise((ok, no) => { const ch = []; let n = 0; req.on('data', c => { n += c.length; if (n > max) { no(new E('الطلب كبير جدًا', 413)); req.destroy(); } else ch.push(c); }); req.on('end', () => { try { ok(ch.length ? JSON.parse(Buffer.concat(ch).toString('utf8')) : {}); } catch (e) { no(new E('بيانات غير صحيحة')); } }); req.on('error', no); });
const OPEN = new Set(['POST /api/setup', 'POST /api/login', 'GET /api/pull-backup', 'POST /api/pull-backup/done']);
// الملفات الثابتة بتتقرا وتتضغط مرة واحدة بس (أسرع)
const SCACHE = new Map(); function staticFile(f) { let e = SCACHE.get(f); if (!e) { const raw = fs.readFileSync(path.join(PUB, f)); e = { raw, gz: raw.length > 1024 ? zlib.gzipSync(raw, { level: 9 }) : null, etag: '"' + crypto.createHash('sha1').update(raw).digest('hex').slice(0, 16) + '"' }; SCACHE.set(f, e); } return e; }
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'); const p = url.pathname;
  try {
    if (p === '/api/ping') return send(req, res, 200, { ok: booted, error: bootErr, setup: T.users.size > 0, company: meta.settings.company, needCode: !!process.env.SETUP_CODE });
    if (p.startsWith('/api/')) {
      if (!booted) return send(req, res, 503, { error: 'السيرفر بيبدأ، حاول بعد ثواني' });
      let key = req.method + ' ' + p, id = null; if (!H[key] && /^\/api\/[a-z-]+\/[a-z]+$/.test(p)) key = req.method + ' ' + p; if (!H[key]) { const m = p.match(/^(\/api\/[a-z]+)\/(\d+)(\/[a-z]+)?$/); if (m) { key = req.method + ' ' + m[1] + '/:id' + (m[3] || ''); id = Number(m[2]); } }
      const fn = H[key]; if (!fn) return send(req, res, 404, { error: 'غير موجود' });
      if (req.method !== 'GET' && req.headers['content-type'] && !/application\/json/.test(req.headers['content-type'])) return send(req, res, 415, { error: 'نوع غير مدعوم' });
      const user = OPEN.has(key) ? null : auth(req); if (!OPEN.has(key) && !user) return send(req, res, 401, { error: 'انتهت الجلسة، سجّل الدخول من جديد' });
      const body = req.method === 'GET' ? {} : await readBody(req, key === 'POST /api/restore' ? 40e6 : 2e6);
      const out = req.method === 'GET' ? await fn(user, body, req, id) : await lock(() => fn(user && T.users.get(user.id), body, req, id));
      if (out && out.__raw) { const hh = headers(req, 'application/json; charset=utf-8'); hh['Cache-Control'] = 'no-store'; hh['X-Backup-Sha256'] = out.__sha; res.writeHead(200, hh); return res.end(out.__raw); }
      return send(req, res, 200, out);
    }
    const f = STATIC[p]; if (!f || req.method !== 'GET') { res.writeHead(404, headers(req, 'text/plain; charset=utf-8')); return res.end('غير موجود'); }
    const h = headers(req, MIME[path.extname(f)]); h['Cache-Control'] = 'no-cache';
    const ent = staticFile(f); h['ETag'] = ent.etag; if (req.headers['if-none-match'] === ent.etag) { res.writeHead(304, h); return res.end(); }
    let buf = ent.raw; if (!f.endsWith('.png') && ent.gz && /gzip/.test(req.headers['accept-encoding'] || '')) { h['Content-Encoding'] = 'gzip'; h['Vary'] = 'Accept-Encoding'; buf = ent.gz; } if (f.endsWith('.png')) h['Cache-Control'] = 'public, max-age=604800';
    res.writeHead(200, h); return res.end(buf);
  } catch (e) {
    const st = e.status || 500; if (st === 500) console.error(e);
    send(req, res, st, { error: st === 500 ? 'حصل خطأ في السيرفر، والبيانات لم تتغير. حاول مرة أخرى' : e.message });
  }
});
boot().catch(e => { bootErr = String(e.message || e); console.error('فشل التشغيل:', e); setTimeout(() => process.exit(1), 2000); });
server.listen(PORT, () => console.log('يعمل على المنفذ ' + PORT));
module.exports = { server };
