// كل التعامل مع قاعدة البيانات D1 موجود هنا
import SCHEMA_SQL from "../migrations/0001_init.sql";
import SEED from "./seed.json";
import { CATEGORIES, COUNTRIES, HttpError, round, str, slugify } from "./lib.js";

const SCHEMA_VERSION = "1";

export const DEFAULT_SETTINGS = {
  whatsapp: "97460010506",
  whatsapp_kw: "",
  instagram: "limitedoud",
  email: "",
  announcement_ar: "",
  announcement_en: "",
  shipping_fee_qa: "0",
  shipping_fee_kw: "0",
};

let schemaReady = null;

/** يتأكد إن جداول القاعدة موجودة (مرة وحدة لكل تشغيل للخادم) ويعبّي المنتجات أول مرة */
export function ensureDb(env) {
  if (!env.DB) throw new HttpError(503, "db_not_configured");
  if (!schemaReady) {
    schemaReady = (async () => {
      const v = await env.DB.prepare("SELECT v FROM meta WHERE k='schema_version'").first("v").catch(() => null);
      if (v !== SCHEMA_VERSION) {
        const stmts = SCHEMA_SQL.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n")
          .split(";").map((s) => s.trim()).filter(Boolean).map((s) => env.DB.prepare(s));
        await env.DB.batch(stmts);
        await env.DB.prepare("INSERT OR REPLACE INTO meta (k,v) VALUES ('schema_version',?)").bind(SCHEMA_VERSION).run();
      }
      const seeded = await env.DB.prepare("SELECT v FROM meta WHERE k='seeded'").first("v");
      if (!seeded) await initialData(env);
    })().catch((e) => {
      schemaReady = null;
      throw e;
    });
  }
  return schemaReady;
}

/** أول تشغيل: ينقل البيانات من النسخة القديمة (إن وجدت) أو يعبّي المنتجات الأصلية */
async function initialData(env) {
  const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM products").first("n");
  if (count > 0) {
    await env.DB.prepare("INSERT OR REPLACE INTO meta (k,v) VALUES ('seeded','existing')").run();
    return;
  }
  let source = "seed";
  let legacy = null;
  if (env.STORE) {
    try {
      const stub = env.STORE.get(env.STORE.idFromName("main"));
      legacy = await stub.exportAll();
    } catch (e) {
      console.error("legacy export failed", e);
    }
  }
  const now = Date.now();
  if (legacy && Array.isArray(legacy.products) && legacy.products.length) {
    source = "legacy";
    const seedBySlug = Object.fromEntries(SEED.products.map((p) => [p.slug, p]));
    for (const lp of legacy.products) {
      const sp = seedBySlug[lp.slug];
      let image = String(lp.image || "");
      // صور المنتجات الأصلية صارت بصيغة أخف (webp)
      const m = image.match(/^\/assets\/img\/products\/(.+)\.jpg$/);
      if (m) image = `/assets/img/products/${m[1]}.webp`;
      await insertProduct(env, {
        slug: lp.slug, name_ar: lp.name, name_en: lp.name_en || "", category: CATEGORIES.includes(lp.cat) ? lp.cat : "oud",
        description_ar: lp.desc || "", description_en: "", image, is_hidden: lp.hidden ? 1 : 0,
        is_featured: sp ? sp.is_featured : 0, sort_order: Number.isFinite(lp.sort) ? lp.sort : 999,
        sizes: (lp.sizes || []).map((s) => {
          const ss = sp && sp.sizes.find((x) => x.label_ar === s.label);
          return { label_ar: s.label || "", label_en: ss ? ss.label_en : "", price_qa: Number(s.qa) > 0 ? Number(s.qa) : null, price_kw: Number(s.kw) > 0 ? Number(s.kw) : null };
        }),
      }, now);
    }
    for (const img of legacy.images || []) {
      await env.DB.prepare("INSERT OR IGNORE INTO images (id, content_type, size, data, created_at) VALUES (?,?,?,?,?)")
        .bind(img.id, img.type, img.data.byteLength, img.data, now).run();
    }
    for (const o of legacy.orders || []) await importLegacyOrder(env, o);
  } else {
    for (const p of SEED.products) await insertProduct(env, p, now);
  }
  const ins = Object.entries(DEFAULT_SETTINGS).map(([k, v]) => env.DB.prepare("INSERT OR IGNORE INTO settings (key,value) VALUES (?,?)").bind(k, v));
  await env.DB.batch(ins);
  await env.DB.prepare("INSERT OR REPLACE INTO meta (k,v) VALUES ('seeded',?)").bind(source).run();
}

async function importLegacyOrder(env, o) {
  const country = o.country === "KW" ? "KW" : "QA";
  const statusMap = { new: "new", preparing: "preparing", shipped: "shipped", delivered: "delivered", cancelled: "cancelled" };
  const payMap = { unpaid: "unpaid", pending: "pending", paid: "paid", failed: "failed", error: "failed" };
  const c = o.customer || {};
  const items = Array.isArray(o.items) ? o.items : [];
  const stmts = [
    env.DB.prepare(`INSERT OR IGNORE INTO orders (id, created_at, updated_at, country, currency, status, payment_method, payment_status, payment_ref,
      subtotal, shipping, total, customer_name, phone, email, area, address, notes, admin_note, lang, view_key) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(String(o.id), o.created || Date.now(), o.created || Date.now(), country, COUNTRIES[country].currency, statusMap[o.status] || "new",
        o.invoiceId ? "myfatoorah" : "cod", payMap[o.pay] || "unpaid", o.paymentId || o.invoiceId ? String(o.paymentId || o.invoiceId) : null,
        Number(o.total) || 0, 0, Number(o.total) || 0, str(c.name, 120) || "—", str(c.phone, 40) || "—", str(c.email, 120), str(c.area, 80),
        str(c.address, 500), str(c.notes, 500), "منقول من النسخة السابقة", "ar", ""),
  ];
  for (const it of items) {
    const qty = Math.max(1, parseInt(it.qty, 10) || 1);
    stmts.push(env.DB.prepare("INSERT INTO order_items (order_id, product_id, slug, name, size_label, unit_price, qty, line_total) VALUES (?,?,?,?,?,?,?,?)")
      .bind(String(o.id), null, String(it.slug || ""), String(it.name || ""), String(it.size || ""), Number(it.price) || 0, qty, round((Number(it.price) || 0) * qty)));
  }
  await env.DB.batch(stmts);
}

async function insertProduct(env, p, now) {
  const r = await env.DB.prepare(`INSERT INTO products (slug, name_ar, name_en, category, description_ar, description_en, image, is_hidden, is_featured, sort_order, created_at, updated_at)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id`)
    .bind(p.slug, p.name_ar, p.name_en || "", p.category, p.description_ar || "", p.description_en || "", p.image || "", p.is_hidden ? 1 : 0, p.is_featured ? 1 : 0, p.sort_order ?? 999, now, now)
    .first();
  const stmts = (p.sizes || []).map((s, i) =>
    env.DB.prepare("INSERT INTO product_sizes (product_id, label_ar, label_en, price_qa, price_kw, sort_order) VALUES (?,?,?,?,?,?)")
      .bind(r.id, s.label_ar || "", s.label_en || "", s.price_qa ?? null, s.price_kw ?? null, i));
  if (stmts.length) await env.DB.batch(stmts);
  return r.id;
}

/* ============================ المنتجات ============================ */

function shapeProducts(rows, sizes) {
  const byId = new Map();
  for (const r of rows) byId.set(r.id, { ...r, is_hidden: !!r.is_hidden, is_featured: !!r.is_featured, sizes: [] });
  for (const s of sizes) {
    const p = byId.get(s.product_id);
    if (p) p.sizes.push({ id: s.id, label_ar: s.label_ar, label_en: s.label_en, price_qa: s.price_qa, price_kw: s.price_kw });
  }
  return [...byId.values()];
}

export async function listProducts(env, { includeHidden = false } = {}) {
  const where = includeHidden ? "" : "WHERE is_hidden = 0";
  const [rows, sizes] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM products ${where} ORDER BY sort_order, id`),
    env.DB.prepare(`SELECT s.* FROM product_sizes s JOIN products p ON p.id = s.product_id ${includeHidden ? "" : "WHERE p.is_hidden = 0"} ORDER BY s.product_id, s.sort_order, s.id`),
  ]);
  return shapeProducts(rows.results, sizes.results);
}

export async function getProductBySlug(env, slug) {
  const p = await env.DB.prepare("SELECT * FROM products WHERE slug = ?").bind(slug).first();
  if (!p) return null;
  const { results } = await env.DB.prepare("SELECT * FROM product_sizes WHERE product_id = ? ORDER BY sort_order, id").bind(p.id).all();
  return shapeProducts([p], results)[0];
}

/** المنتج متوفر بالدولة إذا عنده حجم واحد على الأقل بسعر لهالدولة */
export const priceKey = (country) => (country === "KW" ? "price_kw" : "price_qa");
export function availableSizes(p, country) {
  const k = priceKey(country);
  return p.sizes.filter((s) => s[k] > 0);
}
export function minPrice(p, country) {
  const v = availableSizes(p, country).map((s) => s[priceKey(country)]);
  return v.length ? Math.min(...v) : null;
}

export function validateProductInput(input) {
  const errors = [];
  const name_ar = str(input.name_ar, 140);
  const name_en = str(input.name_en, 140);
  const category = String(input.category || "");
  if (!name_ar) errors.push("اسم المنتج بالعربي مطلوب");
  if (!CATEGORIES.includes(category)) errors.push("اختر فئة صحيحة");
  let slug = slugify(input.slug || name_en);
  const image = str(input.image, 300);
  if (image && !/^\/(assets\/img\/products\/[a-z0-9-]+\.(webp|jpg|png)|img\/[a-f0-9]{32}\.(jpg|png|webp))$/.test(image)) errors.push("رابط الصورة غير صالح");
  const rawSizes = Array.isArray(input.sizes) ? input.sizes.slice(0, 20) : [];
  const sizes = [];
  for (const s of rawSizes) {
    const qa = s.price_qa === "" || s.price_qa == null ? null : Number(s.price_qa);
    const kw = s.price_kw === "" || s.price_kw == null ? null : Number(s.price_kw);
    const label_ar = str(s.label_ar, 80), label_en = str(s.label_en, 80);
    if (!label_ar && qa == null && kw == null) continue;
    if ((qa != null && !(qa > 0 && qa < 1e6)) || (kw != null && !(kw > 0 && kw < 1e6))) { errors.push(`سعر غير صحيح للحجم "${label_ar || "—"}"`); continue; }
    if (qa == null && kw == null) { errors.push(`الحجم "${label_ar}" يحتاج سعر قطر أو سعر الكويت`); continue; }
    sizes.push({ label_ar, label_en, price_qa: qa == null ? null : round(qa, 2), price_kw: kw == null ? null : round(kw, 3) });
  }
  if (!sizes.length) errors.push("أضف حجمًا واحدًا على الأقل مع سعره");
  const labels = sizes.map((s) => s.label_ar);
  if (new Set(labels).size !== labels.length) errors.push("أسماء الأحجام مكررة");
  return {
    errors,
    product: {
      slug, name_ar, name_en, category, image,
      description_ar: str(input.description_ar, 3000), description_en: str(input.description_en, 3000),
      is_hidden: input.is_hidden ? 1 : 0, is_featured: input.is_featured ? 1 : 0, sizes,
    },
  };
}

export async function saveProduct(env, id, p) {
  const now = Date.now();
  if (!p.slug) p.slug = "p-" + crypto.randomUUID().slice(0, 8);
  const clash = await env.DB.prepare("SELECT id FROM products WHERE slug = ?").bind(p.slug).first("id");
  if (clash && clash !== id) {
    if (id) throw new HttpError(409, "رابط المنتج مستخدم لمنتج آخر، غيّره");
    p.slug = `${p.slug}-${Math.random().toString(36).slice(2, 6)}`;
  }
  if (!id) {
    const max = await env.DB.prepare("SELECT COALESCE(MAX(sort_order), 0) AS m FROM products").first("m");
    return insertProduct(env, { ...p, sort_order: max + 1 }, now);
  }
  const exists = await env.DB.prepare("SELECT id FROM products WHERE id = ?").bind(id).first("id");
  if (!exists) throw new HttpError(404, "المنتج غير موجود");
  const stmts = [
    env.DB.prepare(`UPDATE products SET slug=?, name_ar=?, name_en=?, category=?, description_ar=?, description_en=?, image=?, is_hidden=?, is_featured=?, updated_at=? WHERE id=?`)
      .bind(p.slug, p.name_ar, p.name_en, p.category, p.description_ar, p.description_en, p.image, p.is_hidden, p.is_featured, now, id),
    env.DB.prepare("DELETE FROM product_sizes WHERE product_id = ?").bind(id),
    ...p.sizes.map((s, i) => env.DB.prepare("INSERT INTO product_sizes (product_id, label_ar, label_en, price_qa, price_kw, sort_order) VALUES (?,?,?,?,?,?)")
      .bind(id, s.label_ar, s.label_en, s.price_qa, s.price_kw, i)),
  ];
  await env.DB.batch(stmts);
  return id;
}

export async function deleteProduct(env, id) {
  const r = await env.DB.batch([
    env.DB.prepare("DELETE FROM product_sizes WHERE product_id = ?").bind(id),
    env.DB.prepare("DELETE FROM products WHERE id = ?").bind(id),
  ]);
  return r[1].meta.changes > 0;
}

export async function reorderProducts(env, ids) {
  const stmts = ids.slice(0, 1000).map((id, i) => env.DB.prepare("UPDATE products SET sort_order = ? WHERE id = ?").bind(i, id));
  if (stmts.length) await env.DB.batch(stmts);
}

/* ============================ الإعدادات ============================ */

export async function getSettings(env) {
  const { results } = await env.DB.prepare("SELECT key, value FROM settings").all();
  const s = { ...DEFAULT_SETTINGS };
  for (const r of results) if (r.key in DEFAULT_SETTINGS) s[r.key] = r.value;
  return s;
}

export function validateSettings(input) {
  const out = {};
  const errors = [];
  const digits = (v) => String(v || "").replace(/[^0-9]/g, "");
  if ("whatsapp" in input) { out.whatsapp = digits(input.whatsapp); if (out.whatsapp.length < 8 || out.whatsapp.length > 15) errors.push("رقم الواتساب غير صحيح (اكتبه مع رمز الدولة بدون +)"); }
  if ("whatsapp_kw" in input) { out.whatsapp_kw = digits(input.whatsapp_kw); if (out.whatsapp_kw && (out.whatsapp_kw.length < 8 || out.whatsapp_kw.length > 15)) errors.push("رقم واتساب الكويت غير صحيح"); }
  if ("instagram" in input) out.instagram = str(input.instagram, 60).replace(/^@/, "").replace(/[^A-Za-z0-9._]/g, "");
  if ("email" in input) { out.email = str(input.email, 120); if (out.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email)) errors.push("البريد الإلكتروني غير صحيح"); }
  if ("announcement_ar" in input) out.announcement_ar = str(input.announcement_ar, 160);
  if ("announcement_en" in input) out.announcement_en = str(input.announcement_en, 160);
  for (const k of ["shipping_fee_qa", "shipping_fee_kw"]) {
    if (k in input) {
      const n = Number(input[k] === "" ? 0 : input[k]);
      if (!(n >= 0 && n < 1000)) errors.push("رسوم الشحن غير صحيحة");
      else out[k] = String(round(n, 3));
    }
  }
  return { errors, values: out };
}

export async function saveSettings(env, values) {
  const stmts = Object.entries(values).map(([k, v]) => env.DB.prepare("INSERT INTO settings (key,value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(k, v));
  if (stmts.length) await env.DB.batch(stmts);
}

/* ============================ الصور ============================ */

export async function putImage(env, id, type, buf) {
  if (env.MEDIA) {
    await env.MEDIA.put(id, buf, { httpMetadata: { contentType: type, cacheControl: "public, max-age=31536000, immutable" } });
    return;
  }
  await env.DB.prepare("INSERT INTO images (id, content_type, size, data, created_at) VALUES (?,?,?,?,?)").bind(id, type, buf.byteLength, buf, Date.now()).run();
}

export async function getImage(env, id) {
  if (env.MEDIA) {
    const o = await env.MEDIA.get(id);
    if (o) return { type: o.httpMetadata?.contentType || "image/jpeg", body: o.body };
  }
  const r = await env.DB.prepare("SELECT content_type, data FROM images WHERE id = ?").bind(id).first();
  return r ? { type: r.content_type, body: new Uint8Array(r.data) } : null;
}
