// Limited Oud — الخادم (Cloudflare Worker)
// شغلته: يعرض المتجر من المنتجات المحفوظة، يشغّل لوحة التحكم (/admin)،
// يحفظ الطلبات، ويطلب رابط الدفع من ماي فاتورة لما يكون مفتاحها موجود.
//
// الإعدادات السرية (تنحط من لوحة Cloudflare: Settings > Variables and Secrets):
//   ADMIN_PASSWORD   كلمة سر لوحة التحكم (إجباري لتشتغل اللوحة)
//   MF_KEY_QA        مفتاح ماي فاتورة لفرع قطر   (اختياري)
//   MF_KEY_KW        مفتاح ماي فاتورة لفرع الكويت (اختياري)
//   MF_LIVE          اكتب "true" لما تنتقلوا من التجربة للدفع الحقيقي

import { DurableObject } from "cloudflare:workers";
import SEED from "./seed.json";
import SHOP_TPL from "./tpl/shop.html";
import PRODUCT_TPL from "./tpl/product.html";

const CATS = SEED.categories; // {perfume:"عطور", ...}
const ORDER_STATUSES = ["new", "preparing", "shipped", "delivered", "cancelled"];

/* ======================= التخزين (Durable Object) ======================= */
export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS products (slug TEXT PRIMARY KEY, sort INTEGER, data TEXT)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, type TEXT, data BLOB)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, created INTEGER, status TEXT, pay TEXT, data TEXT)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)`);
    const seeded = this.sql.exec(`SELECT v FROM meta WHERE k='seeded'`).toArray();
    if (!seeded.length) {
      for (const p of SEED.products) this.#put(p);
      this.sql.exec(`INSERT OR REPLACE INTO meta (k,v) VALUES ('seeded','1')`);
    }
  }
  #put(p) {
    this.sql.exec(`INSERT OR REPLACE INTO products (slug, sort, data) VALUES (?,?,?)`, p.slug, p.sort ?? 999, JSON.stringify(p));
  }
  listProducts() {
    return this.sql.exec(`SELECT data FROM products ORDER BY sort, slug`).toArray().map(r => JSON.parse(r.data));
  }
  getProduct(slug) {
    const r = this.sql.exec(`SELECT data FROM products WHERE slug=?`, slug).toArray();
    return r.length ? JSON.parse(r[0].data) : null;
  }
  saveProduct(p, oldSlug) {
    if (oldSlug && oldSlug !== p.slug) this.sql.exec(`DELETE FROM products WHERE slug=?`, oldSlug);
    if (p.sort == null) {
      const m = this.sql.exec(`SELECT MAX(sort) AS m FROM products`).toArray()[0];
      p.sort = (m && m.m != null ? m.m : 0) + 1;
    }
    this.#put(p);
    return p;
  }
  deleteProduct(slug) { this.sql.exec(`DELETE FROM products WHERE slug=?`, slug); return true; }
  reorder(slugs) {
    slugs.forEach((s, i) => {
      const p = this.getProduct(s);
      if (p) { p.sort = i; this.#put(p); }
    });
    return true;
  }
  putImage(id, type, buf) { this.sql.exec(`INSERT OR REPLACE INTO images (id,type,data) VALUES (?,?,?)`, id, type, buf); return id; }
  getImage(id) {
    const r = this.sql.exec(`SELECT type, data FROM images WHERE id=?`, id).toArray();
    return r.length ? { type: r[0].type, data: r[0].data } : null;
  }
  saveOrder(o) {
    this.sql.exec(`INSERT OR REPLACE INTO orders (id, created, status, pay, data) VALUES (?,?,?,?,?)`, o.id, o.created, o.status, o.pay, JSON.stringify(o));
    return o;
  }
  getOrder(id) {
    const r = this.sql.exec(`SELECT data FROM orders WHERE id=?`, id).toArray();
    return r.length ? JSON.parse(r[0].data) : null;
  }
  listOrders(limit = 300) {
    return this.sql.exec(`SELECT data FROM orders ORDER BY created DESC LIMIT ?`, limit).toArray().map(r => JSON.parse(r.data));
  }
  updateOrder(id, patch) {
    const o = this.getOrder(id);
    if (!o) return null;
    Object.assign(o, patch);
    return this.saveOrder(o);
  }
}

/* ======================= أدوات ======================= */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const json = (data, status = 200, extra = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });
const num = n => (Math.round(Number(n) * 1000) / 1000);
const fmt = n => { const v = num(n); return Number.isInteger(v) ? String(v) : String(v); };
const minOf = arr => arr.length ? Math.min(...arr) : null;

function qaPrices(p) { return (p.sizes || []).map(s => Number(s.qa)).filter(v => v > 0); }
function kwPrices(p) { return (p.sizes || []).map(s => (s.kw == null || s.kw === "" ? NaN : Number(s.kw))).filter(v => v > 0); }

async function hmacHex(secret, msg) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(msg));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function isAdmin(req, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const h = req.headers.get("authorization") || "";
  const tok = h.startsWith("Bearer ") ? h.slice(7) : "";
  return safeEqual(tok, await hmacHex(env.ADMIN_PASSWORD, "limited-oud-admin-v1"));
}
function slugify(s) {
  const base = String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  return base || "p-" + crypto.randomUUID().slice(0, 8);
}
function cleanProduct(input) {
  const sizes = (Array.isArray(input.sizes) ? input.sizes : []).map(s => ({
    label: String(s.label || "").trim().slice(0, 60),
    qa: Number(s.qa) > 0 ? num(s.qa) : 0,
    kw: s.kw === "" || s.kw == null || !(Number(s.kw) > 0) ? null : num(s.kw),
  })).filter(s => s.qa > 0 || s.kw);
  return {
    slug: slugify(input.slug || input.name_en || ""),
    name: String(input.name || "").trim().slice(0, 120),
    name_en: String(input.name_en || "").trim().slice(0, 120),
    cat: CATS[input.cat] && input.cat !== "all" ? input.cat : "oud",
    image: String(input.image || "").slice(0, 300),
    sizes,
    desc: String(input.desc || "").trim().slice(0, 2000),
    hidden: !!input.hidden,
    sort: input.sort == null || input.sort === "" ? null : Number(input.sort),
  };
}

/* ======================= عرض صفحات المتجر ======================= */
const CART_ICON = `<svg viewBox="0 0 24 24" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="9" cy="21" r="1"/><circle cx="18" cy="21" r="1"/>
      <path d="M2 3h2l2.4 12.4a2 2 0 0 0 2 1.6h8.6a2 2 0 0 0 2-1.6L21 7H6"/>
    </svg>`;

function imgSrc(p, prefix) {
  if (!p.image) return prefix + "assets/img/logo.png";
  return p.image.startsWith("/") ? (prefix === "" ? p.image.slice(1) : prefix + p.image.slice(1)) : p.image;
}

function cardHtml(p, idx, prefix) {
  const qa = qaPrices(p), first = (p.sizes || [])[0] || { label: "", qa: 0 };
  const from = minOf(qa) ?? 0;
  const many = (p.sizes || []).length > 1;
  const kwMin = minOf(kwPrices(p));
  return `<div class="card reveal" data-card data-cat="${esc(p.cat)}" data-price="${fmt(from)}" data-idx="${idx}" data-slug="${esc(p.slug)}"${kwMin ? ` data-kw="${fmt(kwMin)}"` : ""}>
      <div class="card-media"><img src="${esc(imgSrc(p, prefix))}" alt="${esc(p.name)}" loading="lazy"></div>
      <div class="card-body">
        <span class="card-cat">${esc(CATS[p.cat] || "")}</span>
        <h3 class="card-name">${esc(p.name)}</h3>
        <div class="card-foot">
          <span class="price">${fmt(from)} ر.ق ${many ? "<small>ابتداءً من</small>" : ""}</span>
          <button class="add-btn" data-quick-add data-slug="${esc(p.slug)}" data-name="${esc(p.name)}" data-size="${esc(first.label)}" data-price="${fmt(first.qa || from)}"${first.kw ? ` data-price-kw="${fmt(first.kw)}"` : ""} aria-label="أضف إلى السلة">${CART_ICON}</button>
        </div>
      </div>
      <a class="card-link" href="${prefix}products/${esc(p.slug)}.html" aria-label="${esc(p.name)}"></a>
    </div>`;
}

function fill(tpl, map) { return tpl.replace(/\{\{([A-Z]+)\}\}/g, (m, k) => (k in map ? map[k] : m)); }

function bootScript(products) {
  const kw = {}, dict = {};
  for (const p of products) {
    const m = minOf(kwPrices(p));
    if (m) kw[p.slug] = m;
    if (p.name_en) dict[p.name] = p.name_en;
  }
  return `<script>window.LO_KW=${JSON.stringify(kw)};window.LO_EXTRA_DICT=${JSON.stringify(dict).replace(/</g, "\\u003c")};</script>`;
}

function renderShop(products) {
  const vis = products.filter(p => !p.hidden);
  const grid = vis.map((p, i) => cardHtml(p, i, "")).join("");
  return fill(SHOP_TPL, { GRID: grid }).replace("</head>", bootScript(products) + "</head>");
}

// الرئيسية: قسم "مختارات من المتجر" من المنتجات المحفوظة (أول 12 + منتجات الكويت)
function renderHome(tpl, products) {
  const vis = products.filter(p => !p.hidden);
  const picks = vis.slice(0, 12).concat(vis.slice(12).filter(p => kwPrices(p).length));
  const cards = picks.map((p, i) => cardHtml(p, i, "").replace('class="card reveal"', 'class="card"')).join("\n");
  const out = tpl.replace(/<!--FEATURED:START-->[\s\S]*?<!--FEATURED:END-->/, () => `<!--FEATURED:START-->\n${cards}\n<!--FEATURED:END-->`);
  return out.replace("</head>", bootScript(products) + "</head>");
}

function renderProduct(p, products, origin = "") {
  const sizes = p.sizes || [];
  const btns = sizes.map((s, i) =>
    `<button class="size-opt${i === 0 ? " active" : ""}" data-size="${esc(s.label)}" data-price="${fmt(s.qa)}"${s.kw ? ` data-price-kw="${fmt(s.kw)}"` : ""}>${esc(s.label || "—")}</button>`).join("");
  const related = products.filter(x => !x.hidden && x.cat === p.cat && x.slug !== p.slug).slice(0, 4)
    .map((x, i) => cardHtml(x, i, "../")).join("");
  const desc = p.desc ? `<p class="product-desc" style="margin:0 0 18px;line-height:1.9;color:inherit;opacity:.85">${esc(p.desc).replace(/\n/g, "<br>")}</p>` : "";
  return fill(PRODUCT_TPL, {
    NAME: esc(p.name), SLUG: esc(p.slug), CATKEY: esc(p.cat), CATLABEL: esc(CATS[p.cat] || ""),
    IMG: esc(imgSrc(p, "../")), PRICE: `${fmt(sizes[0] ? sizes[0].qa : 0)} ر.ق`, SIZES: btns,
    SIZEHIDE: sizes.length === 1 && !sizes[0].label ? ' style="display:none"' : "",
    DESC: desc, RELATED: related,
    OGIMG: esc(origin + (p.image ? (p.image.startsWith("/") ? p.image : "/" + p.image) : "/assets/img/og-image.jpg")),
  }).replace("</head>", bootScript(products) + "</head>");
}

/* ======================= ماي فاتورة ======================= */
function mfBase(env, country) {
  if (env.MF_LIVE !== "true") return "https://apitest.myfatoorah.com";
  return country === "QA" ? "https://api-qa.myfatoorah.com" : "https://api.myfatoorah.com";
}
function mfKey(env, country) { return country === "KW" ? env.MF_KEY_KW : env.MF_KEY_QA; }

async function createPayment(env, order, origin) {
  const key = mfKey(env, order.country);
  if (!key) return null;
  const res = await fetch(`${mfBase(env, order.country)}/v2/SendPayment`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      CustomerName: order.customer.name || "عميل",
      CustomerEmail: order.customer.email || undefined,
      CustomerMobile: (order.customer.phone || "").replace(/[^0-9]/g, "").slice(-11) || undefined,
      InvoiceValue: order.total,
      DisplayCurrencyIso: order.currency,
      NotificationOption: "LNK",
      Language: "ar",
      CustomerReference: order.id,
      CallBackUrl: `${origin}/api/pay/return?order=${order.id}`,
      ErrorUrl: `${origin}/api/pay/return?order=${order.id}&fail=1`,
      InvoiceItems: order.items.map(i => ({ ItemName: `${i.name} (${i.size})`.slice(0, 100), Quantity: i.qty, UnitPrice: i.price })),
    }),
  });
  const data = await res.json().catch(() => ({}));
  if (!data.IsSuccess) throw new Error("MyFatoorah: " + (data.Message || res.status));
  return { url: data.Data.InvoiceURL, invoiceId: data.Data.InvoiceId };
}

async function paymentStatus(env, country, paymentId) {
  const key = mfKey(env, country);
  if (!key || !paymentId) return null;
  const res = await fetch(`${mfBase(env, country)}/v2/GetPaymentStatus`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({ Key: paymentId, KeyType: "PaymentId" }),
  });
  const data = await res.json().catch(() => ({}));
  return data.IsSuccess ? data.Data : null;
}

/* ======================= الطلبات ======================= */
async function createOrder(store, env, body, origin) {
  const c = body.customer || {};
  const country = c.country === "KW" ? "KW" : "QA";
  const currency = country === "KW" ? "KWD" : "QAR";
  const items = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  if (!items.length) return json({ error: "السلة فارغة." }, 400);
  if (!String(c.name || "").trim() || !String(c.phone || "").trim()) return json({ error: "الاسم ورقم الهاتف مطلوبين." }, 400);

  const out = [];
  let total = 0;
  for (const it of items) {
    const p = await store.getProduct(String(it.slug || ""));
    if (!p || p.hidden) return json({ error: `منتج غير متوفر: ${it.name || it.slug}` }, 400);
    const size = (p.sizes || []).find(s => s.label === String(it.size ?? "")) || ((p.sizes || []).length === 1 ? p.sizes[0] : null);
    if (!size) return json({ error: `الحجم غير متوفر: ${p.name}` }, 400);
    const price = country === "KW" ? size.kw : size.qa;
    if (!(price > 0)) return json({ error: `${p.name} غير متوفر في ${country === "KW" ? "الكويت" : "قطر"}` }, 400);
    const qty = Math.min(99, Math.max(1, parseInt(it.qty, 10) || 1));
    total += price * qty;
    out.push({ slug: p.slug, name: p.name, size: size.label, price, qty });
  }
  const now = Date.now();
  const order = {
    id: "LO" + now.toString(36).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase(),
    created: now, country, currency, items: out, total: num(total),
    customer: {
      name: String(c.name || "").slice(0, 120), phone: String(c.phone || "").slice(0, 40), email: String(c.email || "").slice(0, 120),
      area: String(c.area || "").slice(0, 80), address: String(c.address || "").slice(0, 500), notes: String(c.notes || "").slice(0, 500),
    },
    status: "new", pay: "unpaid",
  };
  await store.saveOrder(order);
  if (mfKey(env, country)) {
    try {
      const pay = await createPayment(env, order, origin);
      await store.updateOrder(order.id, { pay: "pending", invoiceId: pay.invoiceId });
      return json({ ok: true, order_id: order.id, payment_url: pay.url });
    } catch (e) {
      await store.updateOrder(order.id, { pay: "error", payError: String(e.message).slice(0, 200) });
      return json({ error: "تعذّر إنشاء رابط الدفع، حاول مرة ثانية أو تواصل معنا." }, 502);
    }
  }
  return json({ ok: true, order_id: order.id });
}

/* ======================= الموجّه الرئيسي ======================= */
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;
    const store = env.STORE.get(env.STORE.idFromName("main"));

    try {
      /* ---------- صور مرفوعة ---------- */
      if (path.startsWith("/img/")) {
        const img = await store.getImage(path.slice(5));
        if (!img) return new Response("Not found", { status: 404 });
        return new Response(img.data, { headers: { "content-type": img.type, "cache-control": "public, max-age=31536000, immutable" } });
      }

      /* ---------- واجهة برمجية عامة ---------- */
      if (path === "/api/products" && req.method === "GET") {
        const all = await store.listProducts();
        return json({ categories: CATS, products: all.filter(p => !p.hidden) });
      }
      if (path === "/api/orders" && req.method === "POST") {
        const body = await req.json().catch(() => ({}));
        return createOrder(store, env, body, url.origin);
      }
      if (path === "/api/pay/return") {
        const id = url.searchParams.get("order") || "";
        const order = await store.getOrder(id);
        if (!order) return Response.redirect(url.origin + "/checkout.html?status=error", 302);
        const pid = url.searchParams.get("paymentId") || url.searchParams.get("Id");
        let paid = false;
        const st = await paymentStatus(env, order.country, pid).catch(() => null);
        if (st && st.InvoiceStatus === "Paid" && String(st.CustomerReference || order.id) === order.id) paid = true;
        await store.updateOrder(id, { pay: paid ? "paid" : "failed", paymentId: pid || null });
        return Response.redirect(`${url.origin}/checkout.html?status=${paid ? "success" : "error"}&order=${id}`, 302);
      }

      /* ---------- لوحة التحكم ---------- */
      if (path === "/api/admin/login" && req.method === "POST") {
        if (!env.ADMIN_PASSWORD) return json({ error: "لازم تحط ADMIN_PASSWORD بإعدادات Cloudflare أول." }, 503);
        const { password } = await req.json().catch(() => ({}));
        await new Promise(r => setTimeout(r, 400));
        if (!safeEqual(String(password || ""), env.ADMIN_PASSWORD)) return json({ error: "كلمة السر غلط." }, 401);
        return json({ token: await hmacHex(env.ADMIN_PASSWORD, "limited-oud-admin-v1") });
      }
      if (path.startsWith("/api/admin/")) {
        if (!(await isAdmin(req, env))) return json({ error: "سجّل دخول من جديد." }, 401);
        const sub = path.slice("/api/admin/".length);
        if (sub === "products" && req.method === "GET") return json({ categories: CATS, products: await store.listProducts() });
        if (sub === "products" && req.method === "POST") {
          const body = await req.json();
          const p = cleanProduct(body);
          if (!p.name) return json({ error: "اسم المنتج مطلوب." }, 400);
          if (!p.sizes.length) return json({ error: "ضيف حجم وسعر واحد على الأقل." }, 400);
          const old = body.oldSlug ? String(body.oldSlug) : "";
          const clash = await store.getProduct(p.slug);
          if (clash && clash.slug !== old) {
            if (old) return json({ error: "هاد الرابط مستخدم لمنتج ثاني." }, 400);
            p.slug = p.slug + "-" + Math.random().toString(36).slice(2, 6);
          }
          if (old && p.sort == null) { const prev = await store.getProduct(old); if (prev) p.sort = prev.sort; }
          return json({ product: await store.saveProduct(p, old) });
        }
        if (sub.startsWith("products/") && req.method === "DELETE") {
          await store.deleteProduct(decodeURIComponent(sub.slice(9)));
          return json({ ok: true });
        }
        if (sub === "reorder" && req.method === "POST") {
          const { slugs } = await req.json();
          await store.reorder(Array.isArray(slugs) ? slugs.map(String) : []);
          return json({ ok: true });
        }
        if (sub === "upload" && req.method === "POST") {
          const type = req.headers.get("content-type") || "";
          if (!/^image\/(jpeg|png|webp)$/.test(type)) return json({ error: "الصورة لازم تكون JPG أو PNG أو WEBP." }, 400);
          const buf = await req.arrayBuffer();
          if (buf.byteLength > 1_800_000) return json({ error: "الصورة كبيرة، جرّب صورة أصغر." }, 400);
          const id = crypto.randomUUID().replace(/-/g, "") + (type === "image/png" ? ".png" : type === "image/webp" ? ".webp" : ".jpg");
          await store.putImage(id, type, buf);
          return json({ url: "/img/" + id });
        }
        if (sub === "orders" && req.method === "GET") return json({ orders: await store.listOrders() });
        if (sub.startsWith("orders/") && req.method === "POST") {
          const { status } = await req.json();
          if (!ORDER_STATUSES.includes(status)) return json({ error: "حالة غير معروفة." }, 400);
          const o = await store.updateOrder(decodeURIComponent(sub.slice(7)), { status });
          return o ? json({ order: o }) : json({ error: "الطلب مش موجود." }, 404);
        }
        if (sub === "status" && req.method === "GET") {
          return json({ payments: { QA: !!env.MF_KEY_QA, KW: !!env.MF_KEY_KW }, live: env.MF_LIVE === "true" });
        }
        return json({ error: "غير موجود" }, 404);
      }
      if (path === "/admin") return Response.redirect(url.origin + "/admin/", 301);

      /* ---------- صفحات المتجر من المنتجات المحفوظة ---------- */
      if (path === "/shop.html" || path === "/shop") {
        const products = await store.listProducts();
        return new Response(renderShop(products), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
      }
      if (path === "/" || path === "/index.html") {
        const res = await env.ASSETS.fetch(new Request(url.origin + "/", { headers: req.headers }));
        if (res.ok) {
          const products = await store.listProducts();
          const html = renderHome(await res.text(), products);
          return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
        }
      }
      const pm = path.match(/^\/products\/([^/]+?)(?:\.html)?$/);
      if (pm) {
        const products = await store.listProducts();
        const p = products.find(x => x.slug === decodeURIComponent(pm[1]));
        if (!p || p.hidden) return Response.redirect(url.origin + "/shop.html", 302);
        return new Response(renderProduct(p, products, url.origin), { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
      }
    } catch (e) {
      console.error(e);
      if (path.startsWith("/api/")) return json({ error: "صار خطأ بالخادم، جرّب كمان شوي." }, 500);
      // لو صار أي خطأ، نرجع للنسخة الثابتة من الصفحة بدل ما يوقف المتجر
    }

    /* ---------- باقي ملفات الموقع ---------- */
    if (path === "/backend" || path.startsWith("/backend/") || path.startsWith("/worker")) return new Response("Not found", { status: 404 });
    return env.ASSETS.fetch(req);
  },
};
