// Ellie & Pip payments — Cloudflare Worker.
// Secrets/vars to set in Cloudflare (Settings → Variables and Secrets):
//   RZP_KEY_ID       rzp_test_... (later rzp_live_...)
//   RZP_KEY_SECRET   (secret) Razorpay key secret
//   RZP_WEBHOOK_SECRET (secret, optional) the secret you type when creating the Razorpay webhook
//   SHEET_URL        your Google Apps Script web-app URL
//   SHEET_TOKEN      (secret) any long random word; same as TOKEN in the Apps Script
// Prices and names come from the website's own prices.json, fetched here on the server, so nobody can change them in the browser.
// New tees and price changes need no update here. The lists below are only a backup for when the website can't be reached.
const PRICES_URL = 'https://ellieandpip.co.in/prices.json';

const PRICES = {
 "filter-coffee": 699,
 "coffee-dosa-drama": 699,
 "one-more-rep": 699,
 "huge-scoop": 579,
 "zoro": 699,
 "luffy": 649,
 "shankar-nag": 649,
 "start-tomorrow": 629,
 "yoga-punching": 529,
 "yoga-oversized": 649,
 "tasty-food": 699,
 "chaya-kudicho": 699,
 "fav-things": 519,
 "espresso": 599,
 "pawsitive-energy": 629,
 "dino-want-boys": 449,
 "dino-want-girls": 449,
 "smile-boys": 449,
 "smile-girls": 449,
 "beep-boys": 449,
 "beep-girls": 449,
 "here-comes-trouble": 449,
 "here-comes-trouble-boys": 449,
 "ellie-pip-girls": 449,
 "ellie-pip-boys": 449,
 "dino-family": {
  "family": 1399,
  "family4": 1699,
  "momkid": 949,
  "dadkid": 949,
  "mom": 599,
  "dad": 599,
  "kid": 449
 },
 "happy-abc-book": 300
};
const NAMES = {
 "filter-coffee": "Filter Coffee Tee",
 "coffee-dosa-drama": "Coffee, Dosa & Drama Oversized T-Shirt",
 "one-more-rep": "One More Rep Oversized T-Shirt",
 "huge-scoop": "Give Me A HUGe Scoop Of Protein Oversized T-Shirt",
 "zoro": "Roronoa Zoro Oversized T-Shirt",
 "luffy": "Monkey D. Luffy Oversized T-Shirt",
 "shankar-nag": "Shankar Nag Tribute Oversized T-Shirt",
 "start-tomorrow": "I'll Start Tomorrow Oversized T-Shirt",
 "yoga-punching": "Yoga Because Punching People Is Wrong Crop Top",
 "yoga-oversized": "Yoga Because Punching People Is Wrong Oversized T-Shirt",
 "tasty-food": "Tasty Food Tee",
 "chaya-kudicho": "Chaya Kudicho Tee",
 "fav-things": "Do More Of Your Fav Things Tee",
 "espresso": "More Espresso Tee",
 "pawsitive-energy": "Pawsitive Energy Oversized T-Shirt",
 "dino-want-boys": "I Do What I Want Boys Tee",
 "dino-want-girls": "I Do What I Want Girls Tee",
 "smile-boys": "My Smile Keeps Me Out of Trouble Boys Tee",
 "smile-girls": "My Smile Keeps Me Out of Trouble Girls Tee",
 "beep-boys": "BEEEP Let's Do It Boys Tee",
 "beep-girls": "BEEEP Let's Do It Girls Tee",
 "here-comes-trouble": "Here Comes Trouble Girls Tee",
 "here-comes-trouble-boys": "Here Comes Trouble Boys Tee",
 "ellie-pip-girls": "Ellie & Pip Girls Tee",
 "ellie-pip-boys": "Ellie & Pip Boys Tee",
 "dino-family": "Dino Family Tees",
 "happy-abc-book": "Let's Sing Our Happy ABC with Ellie & Pip"
};
// Coupon codes come from the website's coupons.json ({"CODE": percent}). Edit that file on GitHub; no update needed here. Max 50%.
const COUPONS_URL = 'https://ellieandpip.co.in/coupons.json';
async function couponPct(code) {
  code = String(code || '').trim().toUpperCase();
  if (!code) return 0;
  try {
    const r = await fetch(COUPONS_URL, { cf: { cacheTtl: 60, cacheEverything: true }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const list = await r.json(), pct = Object.hasOwn(list, code) ? list[code] : 0;
    return Number.isInteger(pct) && pct >= 1 && pct <= 50 ? pct : 0;
  } catch (e) { console.log('coupons.json error', e.message); return 0; }
}
const COD_FEE = 70, MAX_QTY = 5;
const ORIGINS = ['https://ellieandpip.co.in', 'https://www.ellieandpip.co.in', 'http://localhost:8844'];

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url), origin = req.headers.get('Origin') || '';
    const cors = { 'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
                   'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Vary': 'Origin' };
    const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'Content-Type': 'application/json', ...cors } });
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });
    try {
      if (url.pathname === '/api/coupon') {
        const pct = await couponPct(url.searchParams.get('code'));
        return json(pct ? { ok: true, pct } : { ok: false });
      }
      if (url.pathname === '/api/order' && req.method === 'POST') return json(await createOrder(await req.json(), env, ctx));
      if (url.pathname === '/api/verify' && req.method === 'POST') return json(await verify(await req.json(), env, ctx));
      if (url.pathname === '/api/webhook' && req.method === 'POST') return json(await webhook(req, env, ctx));
      return json({ ok: false, error: 'Not found' }, 404);
    } catch (e) {
      return json({ ok: false, error: e.message || 'Something went wrong' }, 400);
    }
  }
};

const okPrice = p => Number.isInteger(p) && p >= 1 && p <= 20000;
async function product(id) {
  id = String(id || '');
  try {
    const r = await fetch(PRICES_URL, { cf: { cacheTtl: 60, cacheEverything: true }, signal: AbortSignal.timeout(4000) });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const list = await r.json(), x = Object.hasOwn(list, id) ? list[id] : null;
    if (!x) return { price: null, name: id };
    const all = typeof x.price === 'object' && x.price ? Object.values(x.price) : [x.price];
    if (!all.length || !all.every(okPrice)) throw new Error('bad price for ' + id);
    return { price: x.price, name: clean(x.name, 120) || id };
  } catch (e) {
    console.log('prices.json error', e.message);
    return { price: Object.hasOwn(PRICES, id) ? PRICES[id] : null, name: NAMES[id] || id };
  }
}

function priceFor(p, item) {
  if (p == null) throw new Error('This product is not available');
  if (typeof p === 'number') return p;
  const k = String((item.meta || {}).set), s = Object.hasOwn(p, k) ? p[k] : null;
  if (s == null) throw new Error('Please pick a set');
  return s;
}
const clean = (s, n = 200) => String(s || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, n);

function checkCustomer(c) {
  c = c || {};
  const out = { name: clean(c.name, 80), phone: clean(c.phone, 10), email: clean(c.email, 100), addr: clean(c.addr, 200),
                area: clean(c.area, 150), pin: clean(c.pin, 6), city: clean(c.city, 60), state: clean(c.state, 60) };
  if (out.name.length < 2) throw new Error('Please enter your name');
  if (!/^[6-9]\d{9}$/.test(out.phone)) throw new Error('Please enter a 10-digit mobile number');
  if (out.addr.length < 5) throw new Error('Please enter your address');
  if (!/^[1-9]\d{5}$/.test(out.pin)) throw new Error('Please enter a 6-digit pincode');
  if (!out.city || !out.state) throw new Error('Please enter city and state');
  return out;
}

async function createOrder(b, env, ctx) {
  const qty = Math.max(1, Math.min(MAX_QTY, parseInt(b.qty, 10) || 1));
  const item = b.item || {}, c = checkCustomer(b.customer);
  const prod = await product(item.id), unit = priceFor(prod.price, item);
  const code = clean(b.coupon, 20).toUpperCase(), pct = await couponPct(code);
  const method = b.method === 'cod' ? 'cod' : 'online';
  const sub = unit * qty, disc = Math.round(sub * pct / 100), total = sub - disc + (method === 'cod' ? COD_FEE : 0);
  const ref = await nextRef(env);
  const order = { ref, product: prod.name, options: clean(item.opts, 250), qty, unit, coupon: pct ? code : '',
                  discount: disc, total, method, ...c };
  if (method === 'cod') {
    ctx.waitUntil(toSheet(env, { ...order, status: 'COD (to collect)' }));
    return { ok: true, ref, amount: total * 100 };
  }
  const notes = { ref, product: order.product, options: order.options, qty: String(qty), coupon: order.coupon,
                  name: c.name, phone: c.phone, email: c.email, address: (c.addr + ', ' + c.area).slice(0, 250),
                  city: c.city, state: c.state, pin: c.pin };
  const r = await rzp(env, 'POST', '/v1/orders', { amount: total * 100, currency: 'INR', receipt: ref, notes });
  return { ok: true, ref, key: env.RZP_KEY_ID, rzp_order: r.id, amount: r.amount };
}

async function verify(p, env, ctx) {
  const { razorpay_order_id: o, razorpay_payment_id: pay, razorpay_signature: sig } = p || {};
  if (!o || !pay || !sig) throw new Error('Missing payment details');
  if (!(await hmacOk(env.RZP_KEY_SECRET, o + '|' + pay, sig))) throw new Error('Payment could not be verified');
  ctx.waitUntil(recordPaid(env, o, pay));
  return { ok: true };
}

async function webhook(req, env, ctx) {
  const body = await req.text();
  if (!env.RZP_WEBHOOK_SECRET || !(await hmacOk(env.RZP_WEBHOOK_SECRET, body, req.headers.get('X-Razorpay-Signature') || '')))
    throw new Error('Bad signature');
  const ev = JSON.parse(body);
  if (ev.event === 'payment.captured' || ev.event === 'order.paid') {
    const pay = ev.payload.payment.entity;
    ctx.waitUntil(recordPaid(env, pay.order_id, pay.id));
  }
  return { ok: true };
}

async function recordPaid(env, orderId, paymentId) {
  const o = await rzp(env, 'GET', '/v1/orders/' + orderId);
  const n = o.notes || {};
  await toSheet(env, { ref: n.ref, product: n.product, options: n.options, qty: n.qty, coupon: n.coupon, total: o.amount_paid / 100 || o.amount / 100,
    method: 'online', status: 'PAID', payment_id: paymentId, name: n.name, phone: n.phone, email: n.email, addr: n.address,
    city: n.city, state: n.state, pin: n.pin });
}

async function rzp(env, method, path, body) {
  const r = await fetch('https://api.razorpay.com' + path, {
    method, headers: { 'Authorization': 'Basic ' + btoa(env.RZP_KEY_ID + ':' + env.RZP_KEY_SECRET), 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined });
  const j = await r.json();
  if (!r.ok) throw new Error((j.error && j.error.description) || 'Payment service error');
  return j;
}

async function hmacOk(secret, msg, sig) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg));
  const hex = [...new Uint8Array(mac)].map(x => x.toString(16).padStart(2, '0')).join('');
  if (hex.length !== sig.length) return false;
  let d = 0; for (let i = 0; i < hex.length; i++) d |= hex.charCodeAt(i) ^ sig.charCodeAt(i);
  return d === 0;
}

async function toSheet(env, row) {
  if (!env.SHEET_URL) { console.log('SHEET_URL missing'); return; }
  try {
    const r = await fetch(env.SHEET_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: env.SHEET_TOKEN, ...row }), redirect: 'follow' });
    console.log('sheet', row.ref, r.status, (await r.text()).slice(0, 300));
  } catch (e) { console.log('sheet error', row.ref, e.message); }
}

// Order numbers come from the sheet script: EP-13, EP-14, ... Falls back to a time-based one if the sheet is unreachable.
async function nextRef(env) {
  try {
    const r = await fetch(env.SHEET_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: env.SHEET_TOKEN, action: 'next' }), redirect: 'follow' });
    const j = await r.json();
    if (j.ok && j.n) return 'EP-' + j.n;
  } catch (e) { console.log('nextRef error', e.message); }
  return 'EP-' + Date.now().toString(36).toUpperCase().slice(-6);
}
