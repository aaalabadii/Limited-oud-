// منطق السلة والطلبات: الأسعار دائمًا تُحسب هنا بالخادم، مش من المتصفح
import { COUNTRIES, HttpError, ORDER_STATUSES, PAYMENT_STATUSES, randomToken, round, str } from "./lib.js";
import { getSettings, priceKey } from "./db.js";
import { AREAS } from "./i18n.js";

const MAX_LINES = 30;
const MAX_QTY = 20;

/** يحوّل محتوى السلة (من المتصفح) إلى أسعار حقيقية من القاعدة */
export async function quoteCart(env, rawItems, country, lang) {
  country = country === "KW" ? "KW" : "QA";
  const items = (Array.isArray(rawItems) ? rawItems : []).slice(0, MAX_LINES)
    .map((i) => ({ size_id: parseInt(i && i.size_id, 10), qty: Math.min(MAX_QTY, Math.max(1, parseInt(i && i.qty, 10) || 1)) }))
    .filter((i) => i.size_id > 0);
  const settings = await getSettings(env);
  const fee = Number(country === "KW" ? settings.shipping_fee_kw : settings.shipping_fee_qa) || 0;
  if (!items.length) return { country, currency: COUNTRIES[country].currency, lines: [], removed: [], subtotal: 0, shipping: 0, total: 0 };

  const ids = [...new Set(items.map((i) => i.size_id))];
  const { results } = await env.DB.prepare(
    `SELECT s.id AS size_id, s.label_ar, s.label_en, s.price_qa, s.price_kw, p.id AS product_id, p.slug, p.name_ar, p.name_en, p.image, p.is_hidden
     FROM product_sizes s JOIN products p ON p.id = s.product_id WHERE s.id IN (${ids.map(() => "?").join(",")})`
  ).bind(...ids).all();
  const bySize = new Map(results.map((r) => [r.size_id, r]));
  const k = priceKey(country);
  const merged = new Map();
  const removed = [];
  for (const it of items) {
    const r = bySize.get(it.size_id);
    if (!r || r.is_hidden || !(r[k] > 0)) { removed.push(it.size_id); continue; }
    const prev = merged.get(it.size_id);
    if (prev) prev.qty = Math.min(MAX_QTY, prev.qty + it.qty);
    else merged.set(it.size_id, { ...it, r });
  }
  const en = lang === "en";
  const lines = [...merged.values()].map(({ size_id, qty, r }) => ({
    size_id, qty, product_id: r.product_id, slug: r.slug,
    name: en && r.name_en ? r.name_en : r.name_ar, name_ar: r.name_ar,
    size: en && r.label_en ? r.label_en : r.label_ar, size_ar: r.label_ar,
    image: r.image, unit_price: r[k], line_total: round(r[k] * qty),
  }));
  const subtotal = round(lines.reduce((s, l) => s + l.line_total, 0));
  const shipping = lines.length ? fee : 0;
  return { country, currency: COUNTRIES[country].currency, lines, removed, subtotal, shipping, total: round(subtotal + shipping) };
}

function makeOrderId() {
  const d = new Date();
  const ymd = String(d.getUTCFullYear()).slice(2) + String(d.getUTCMonth() + 1).padStart(2, "0") + String(d.getUTCDate()).padStart(2, "0");
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rnd = [...crypto.getRandomValues(new Uint8Array(5))].map((b) => alphabet[b % alphabet.length]).join("");
  return `LO-${ymd}-${rnd}`;
}

export function validateCustomer(c, country) {
  const errors = {};
  const name = str(c.name, 100);
  const phoneDigits = String(c.phone || "").replace(/[^0-9]/g, "");
  const email = str(c.email, 120);
  const areaList = AREAS[country].map((a) => a[0]);
  let area = str(c.area, 80);
  const address = str(c.address, 500);
  if (name.length < 2) errors.name = "required";
  if (phoneDigits.length < 7 || phoneDigits.length > 15) errors.phone = "err_phone";
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "err_email";
  // المنطقة تُرسل بالعربي دائمًا
  if (!areaList.includes(area)) errors.area = "required";
  if (address.length < 5) errors.address = "required";
  let phone = str(c.phone, 30);
  return { errors, customer: { name, phone, email, area, address, notes: str(c.notes, 500) } };
}

export async function createOrder(env, body, lang) {
  const country = body.country === "KW" ? "KW" : "QA";
  const quote = await quoteCart(env, body.items, country, "ar");
  if (!quote.lines.length) throw new HttpError(400, "checkout_empty", "empty");
  if (quote.removed.length) throw new HttpError(409, "cart_changed", "cart_changed");
  // إذا تغيّر الإجمالي عن اللي شافه الزبون، نرجّع السلة الجديدة بدل ما نحاسبه بسعر مختلف
  if (body.expected_total != null && Math.abs(Number(body.expected_total) - quote.total) > 0.001) {
    throw new HttpError(409, "cart_changed", "price_changed");
  }
  const { errors, customer } = validateCustomer(body.customer || {}, country);
  if (Object.keys(errors).length) {
    const e = new HttpError(422, "invalid", "invalid");
    e.fields = errors;
    throw e;
  }
  const now = Date.now();
  const id = makeOrderId();
  const viewKey = randomToken(12);
  const stmts = [
    env.DB.prepare(`INSERT INTO orders (id, created_at, updated_at, country, currency, status, payment_method, payment_status, subtotal, shipping, total,
      customer_name, phone, email, area, address, notes, lang, view_key) VALUES (?,?,?,?,?,'new','cod','unpaid',?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(id, now, now, country, quote.currency, quote.subtotal, quote.shipping, quote.total, customer.name, customer.phone, customer.email,
        customer.area, customer.address, customer.notes, lang === "en" ? "en" : "ar", viewKey),
    ...quote.lines.map((l) => env.DB.prepare("INSERT INTO order_items (order_id, product_id, slug, name, size_label, unit_price, qty, line_total) VALUES (?,?,?,?,?,?,?,?)")
      .bind(id, l.product_id, l.slug, l.name_ar, l.size_ar, l.unit_price, l.qty, l.line_total)),
  ];
  await env.DB.batch(stmts);
  return { id, view_key: viewKey, total: quote.total, currency: quote.currency };
}

export async function getOrder(env, id) {
  const o = await env.DB.prepare("SELECT * FROM orders WHERE id = ?").bind(id).first();
  if (!o) return null;
  const { results } = await env.DB.prepare("SELECT slug, name, size_label, unit_price, qty, line_total FROM order_items WHERE order_id = ? ORDER BY id").bind(id).all();
  o.items = results;
  return o;
}

export async function listOrders(env, { status, q, limit = 50, offset = 0 }) {
  const where = [];
  const args = [];
  if (status && ORDER_STATUSES.includes(status)) { where.push("status = ?"); args.push(status); }
  if (q) {
    where.push("(id LIKE ? OR customer_name LIKE ? OR phone LIKE ?)");
    const like = `%${q.replace(/[%_]/g, "")}%`;
    args.push(like, like, like);
  }
  const w = where.length ? "WHERE " + where.join(" AND ") : "";
  const [rows, count] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM orders ${w} ORDER BY created_at DESC LIMIT ? OFFSET ?`).bind(...args, limit, offset),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM orders ${w}`).bind(...args),
  ]);
  const orders = rows.results;
  if (orders.length) {
    const ids = orders.map((o) => o.id);
    const { results } = await env.DB.prepare(`SELECT order_id, name, size_label, unit_price, qty, line_total FROM order_items WHERE order_id IN (${ids.map(() => "?").join(",")}) ORDER BY id`).bind(...ids).all();
    const map = new Map(orders.map((o) => [o.id, (o.items = [], o)]));
    for (const it of results) map.get(it.order_id)?.items.push(it);
  }
  return { orders, total: count.results[0].n };
}

export async function updateOrder(env, id, input) {
  const sets = [];
  const args = [];
  if ("status" in input) {
    if (!ORDER_STATUSES.includes(input.status)) throw new HttpError(400, "حالة غير معروفة");
    sets.push("status = ?"); args.push(input.status);
  }
  if ("payment_status" in input) {
    if (!PAYMENT_STATUSES.includes(input.payment_status)) throw new HttpError(400, "حالة دفع غير معروفة");
    sets.push("payment_status = ?"); args.push(input.payment_status);
  }
  if ("admin_note" in input) { sets.push("admin_note = ?"); args.push(str(input.admin_note, 1000)); }
  if (!sets.length) throw new HttpError(400, "لا يوجد تعديل");
  sets.push("updated_at = ?"); args.push(Date.now());
  const r = await env.DB.prepare(`UPDATE orders SET ${sets.join(", ")} WHERE id = ?`).bind(...args, id).run();
  if (!r.meta.changes) throw new HttpError(404, "الطلب غير موجود");
  return getOrder(env, id);
}

export async function dashboardStats(env) {
  const since = Date.now() - 30 * 864e5;
  const [a, b, c, d] = await env.DB.batch([
    env.DB.prepare("SELECT COUNT(*) AS n FROM orders WHERE status = 'new'"),
    env.DB.prepare("SELECT country, COUNT(*) AS n, COALESCE(SUM(total),0) AS sum FROM orders WHERE created_at >= ? AND status != 'cancelled' GROUP BY country").bind(since),
    env.DB.prepare("SELECT COUNT(*) AS n FROM messages WHERE is_read = 0"),
    env.DB.prepare("SELECT COUNT(*) AS n, SUM(is_hidden) AS hidden FROM products"),
  ]);
  return {
    new_orders: a.results[0].n,
    last30: b.results,
    unread_messages: c.results[0].n,
    products: d.results[0].n,
    hidden_products: d.results[0].hidden || 0,
  };
}
