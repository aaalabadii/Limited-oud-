// Limited Oud — الخادم الرئيسي (Cloudflare Worker)
// يعرض صفحات المتجر من قاعدة D1، يستقبل الطلبات والرسائل، ويشغّل لوحة التحكم (/admin).
import { CATEGORIES, CSP, HttpError, cookies, html, json, readJson, str, SECURITY_HEADERS } from "./lib.js";
import { makeT } from "./i18n.js";
import {
  ensureDb, getSettings, listProducts, getProductBySlug, minPrice, validateProductInput, saveProduct, deleteProduct,
  reorderProducts, validateSettings, saveSettings, putImage, getImage,
} from "./db.js";
import { quoteCart, createOrder, getOrder, listOrders, updateOrder, dashboardStats } from "./orders.js";
import { login, logout, requireAdmin } from "./auth.js";
import * as V from "./views.js";

export { Store } from "./legacy.js";

const ONE_YEAR = 60 * 60 * 24 * 365;

// روابط الموقع القديم → الجديد (حتى ما تنكسر أي روابط محفوظة أو منشورة)
const REDIRECTS = {
  "/index.html": "/", "/shop.html": "/shop", "/about.html": "/about", "/contact.html": "/contact",
  "/cart.html": "/cart", "/checkout.html": "/checkout", "/shipping.html": "/shipping", "/returns.html": "/returns",
  "/privacy.html": "/privacy", "/terms.html": "/terms",
};

async function context(req, env, url) {
  const c = cookies(req);
  const lang = c.lo_lang === "en" ? "en" : "ar";
  const country = c.lo_country === "KW" ? "KW" : "QA";
  const settings = await getSettings(env);
  return { t: makeT(lang), lang, country, settings, origin: url.origin, path: url.pathname + url.search };
}

/* ============================ واجهة الزوار (API) ============================ */
async function publicApi(req, env, url) {
  const path = url.pathname;
  const lang = cookies(req).lo_lang === "en" ? "en" : "ar";

  if (path === "/api/cart/quote" && req.method === "POST") {
    const body = await readJson(req, 16_000);
    return json(await quoteCart(env, body.items, body.country, lang));
  }
  if (path === "/api/orders" && req.method === "POST") {
    const body = await readJson(req, 24_000);
    const order = await createOrder(env, body, lang);
    return json({ ok: true, order_id: order.id, redirect: `/order/${order.id}?k=${order.view_key}` }, 201);
  }
  if (path === "/api/messages" && req.method === "POST") {
    const b = await readJson(req, 12_000);
    if (b.website) return json({ ok: true }); // فخ للرسائل المزعجة الآلية
    const name = str(b.name, 100), phone = str(b.phone, 30), email = str(b.email, 120), body = str(b.body, 2000);
    const fields = {};
    if (name.length < 2) fields.name = "required";
    if (body.length < 3) fields.body = "required";
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = "err_email";
    if (phone && phone.replace(/[^0-9]/g, "").length < 7) fields.phone = "err_phone";
    if (!phone && !email) fields.phone = "phone_or_email";
    if (Object.keys(fields).length) return json({ error: "invalid", fields }, 422);
    const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM messages WHERE created_at > ?").bind(Date.now() - 60e3).first("n");
    if (recent > 20) return json({ error: "err_generic" }, 429);
    await env.DB.prepare("INSERT INTO messages (created_at, name, phone, email, body) VALUES (?,?,?,?,?)").bind(Date.now(), name, phone, email, body).run();
    return json({ ok: true }, 201);
  }
  if (path === "/api/health") {
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM products").first("n");
    return json({ ok: true, db: "d1", products: n, media: env.MEDIA ? "r2" : "d1" });
  }
  // مخصص لربط بوابة الدفع لاحقًا (راجع worker/payments/index.js)
  if (path.startsWith("/api/payments/")) return json({ error: "payments_not_enabled" }, 404);
  return json({ error: "not_found" }, 404);
}

/* ============================ لوحة التحكم (API) ============================ */
async function adminApi(req, env, url) {
  const path = url.pathname.slice("/api/admin/".length);
  const m = req.method;

  if (path === "login" && m === "POST") {
    if (req.headers.get("x-lo-admin") !== "1") throw new HttpError(403, "طلب غير مسموح");
    const { password } = await readJson(req, 2000);
    const cookie = await login(env, req, password);
    return json({ ok: true }, 200, { "set-cookie": cookie });
  }
  if (path === "logout" && m === "POST") {
    return json({ ok: true }, 200, { "set-cookie": await logout(env, req) });
  }

  await requireAdmin(env, req);

  if (path === "me") return json({ ok: true, media: env.MEDIA ? "r2" : "d1" });
  if (path === "stats") return json(await dashboardStats(env));

  // المنتجات
  if (path === "products" && m === "GET") return json({ categories: CATEGORIES, products: await listProducts(env, { includeHidden: true }) });
  if (path === "products" && m === "POST") {
    const { errors, product } = validateProductInput(await readJson(req, 64_000));
    if (errors.length) return json({ error: errors.join("، ") }, 422);
    const id = await saveProduct(env, null, product);
    return json({ ok: true, id }, 201);
  }
  let mm = path.match(/^products\/(\d+)$/);
  if (mm && m === "PUT") {
    const { errors, product } = validateProductInput(await readJson(req, 64_000));
    if (errors.length) return json({ error: errors.join("، ") }, 422);
    await saveProduct(env, Number(mm[1]), product);
    return json({ ok: true, id: Number(mm[1]) });
  }
  if (mm && m === "DELETE") {
    const ok = await deleteProduct(env, Number(mm[1]));
    return ok ? json({ ok: true }) : json({ error: "المنتج غير موجود" }, 404);
  }
  if (path === "products/reorder" && m === "POST") {
    const { ids } = await readJson(req, 64_000);
    await reorderProducts(env, (Array.isArray(ids) ? ids : []).map(Number).filter((n) => n > 0));
    return json({ ok: true });
  }
  if (path === "upload" && m === "POST") {
    const type = (req.headers.get("content-type") || "").split(";")[0].trim();
    const ext = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" }[type];
    if (!ext) return json({ error: "الصورة لازم تكون JPG أو PNG أو WEBP" }, 415);
    const buf = await req.arrayBuffer();
    if (buf.byteLength > 1_500_000) return json({ error: "الصورة كبيرة جدًا (الحد 1.5 ميغا)" }, 413);
    const b = new Uint8Array(buf.slice(0, 12));
    const sig = { jpg: b[0] === 0xff && b[1] === 0xd8, png: b[0] === 0x89 && b[1] === 0x50, webp: b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50 }[ext];
    if (!sig) return json({ error: "الملف ليس صورة صالحة" }, 415);
    const id = crypto.randomUUID().replace(/-/g, "") + "." + ext;
    await putImage(env, id, type, buf);
    return json({ ok: true, url: "/img/" + id }, 201);
  }

  // الطلبات
  if (path === "orders" && m === "GET") {
    const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit"), 10) || 30));
    const offset = Math.max(0, parseInt(url.searchParams.get("offset"), 10) || 0);
    return json(await listOrders(env, { status: url.searchParams.get("status") || "", q: str(url.searchParams.get("q"), 60), limit, offset }));
  }
  mm = path.match(/^orders\/([A-Za-z0-9-]{4,40})$/);
  if (mm && m === "GET") {
    const o = await getOrder(env, mm[1]);
    return o ? json({ order: o }) : json({ error: "الطلب غير موجود" }, 404);
  }
  if (mm && m === "PATCH") return json({ order: await updateOrder(env, mm[1], await readJson(req, 4000)) });

  // الرسائل
  if (path === "messages" && m === "GET") {
    const { results } = await env.DB.prepare("SELECT * FROM messages ORDER BY created_at DESC LIMIT 200").all();
    return json({ messages: results });
  }
  mm = path.match(/^messages\/(\d+)$/);
  if (mm && m === "PATCH") {
    const { is_read } = await readJson(req, 500);
    await env.DB.prepare("UPDATE messages SET is_read = ? WHERE id = ?").bind(is_read ? 1 : 0, Number(mm[1])).run();
    return json({ ok: true });
  }
  if (mm && m === "DELETE") {
    await env.DB.prepare("DELETE FROM messages WHERE id = ?").bind(Number(mm[1])).run();
    return json({ ok: true });
  }

  // الإعدادات
  if (path === "settings" && m === "GET") return json({ settings: await getSettings(env) });
  if (path === "settings" && m === "PUT") {
    const { errors, values } = validateSettings(await readJson(req, 8000));
    if (errors.length) return json({ error: errors.join("، ") }, 422);
    await saveSettings(env, values);
    return json({ settings: await getSettings(env) });
  }
  return json({ error: "غير موجود" }, 404);
}

/* ============================ الصفحات ============================ */
async function pages(req, env, url) {
  const path = url.pathname;
  if (req.method !== "GET" && req.method !== "HEAD") return new Response("Method not allowed", { status: 405 });

  // تفضيلات اللغة والدولة (روابط عادية تشتغل بدون جافاسكربت)
  if (path === "/pref") {
    const next = url.searchParams.get("next") || "/";
    const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";
    const h = new Headers({ location: safeNext, "cache-control": "no-store" });
    const lang = url.searchParams.get("lang");
    const country = url.searchParams.get("country");
    const secure = url.protocol === "https:" ? "; Secure" : "";
    if (lang === "ar" || lang === "en") h.append("set-cookie", `lo_lang=${lang}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax${secure}`);
    if (country === "QA" || country === "KW") h.append("set-cookie", `lo_country=${country}; Path=/; Max-Age=${ONE_YEAR}; SameSite=Lax${secure}`);
    return new Response(null, { status: 302, headers: h });
  }

  if (REDIRECTS[path]) return Response.redirect(url.origin + REDIRECTS[path] + url.search, 301);
  const legacyProduct = path.match(/^\/products\/([a-z0-9-]+)\.html$/);
  if (legacyProduct) return Response.redirect(`${url.origin}/products/${legacyProduct[1]}`, 301);
  if (path.endsWith("/") && path.length > 1 && !path.startsWith("/admin")) return Response.redirect(url.origin + path.slice(0, -1) + url.search, 301);

  if (path === "/robots.txt") {
    return new Response(`User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /cart\nDisallow: /checkout\nDisallow: /order/\nSitemap: ${url.origin}/sitemap.xml\n`, { headers: { "content-type": "text/plain" } });
  }
  if (path === "/sitemap.xml") {
    const products = await listProducts(env);
    const urls = ["/", "/shop", ...CATEGORIES.map((c) => `/shop?cat=${c}`), "/about", "/contact", "/shipping", "/returns", "/privacy", "/terms", ...products.map((p) => `/products/${p.slug}`)];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((u) => `<url><loc>${url.origin}${u.replace(/&/g, "&amp;")}</loc></url>`).join("")}</urlset>`;
    return new Response(xml, { headers: { "content-type": "application/xml; charset=utf-8", "cache-control": "public, max-age=3600" } });
  }
  if (path === "/admin") return Response.redirect(url.origin + "/admin/", 301);

  const ctx = await context(req, env, url);

  if (path === "/") return html(V.homePage(ctx, await listProducts(env)));
  if (path === "/shop") {
    let cat = url.searchParams.get("cat") || "";
    if (!CATEGORIES.includes(cat)) cat = "";
    const sort = ["price-asc", "price-desc", "name"].includes(url.searchParams.get("sort")) ? url.searchParams.get("sort") : "";
    return html(V.shopPage(ctx, await listProducts(env), { cat, q: str(url.searchParams.get("q"), 60), sort }));
  }
  const pm = path.match(/^\/products\/([a-z0-9-]{1,80})$/);
  if (pm) {
    const p = await getProductBySlug(env, pm[1]);
    if (!p || p.is_hidden) return html(V.notFoundPage(ctx), 404);
    const all = await listProducts(env);
    let related = all.filter((x) => x.id !== p.id && x.category === p.category && minPrice(x, ctx.country) != null);
    if (related.length < 4) related = related.concat(all.filter((x) => x.id !== p.id && x.category !== p.category && minPrice(x, ctx.country) != null && x.is_featured));
    return html(V.productPage(ctx, p, related.slice(0, 4)));
  }
  if (path === "/cart") return html(V.cartPage(ctx));
  if (path === "/checkout") return html(V.checkoutPage(ctx));
  const om = path.match(/^\/order\/([A-Za-z0-9-]{4,40})$/);
  if (om) {
    const o = await getOrder(env, om[1]);
    const k = url.searchParams.get("k") || "";
    if (!o || !o.view_key || o.view_key !== k) return html(V.notFoundPage(ctx), 404);
    return html(V.orderPage(ctx, o));
  }
  if (path === "/about") return html(V.aboutPage(ctx));
  if (path === "/contact") return html(V.contactPage(ctx));
  if (["/shipping", "/returns", "/privacy", "/terms"].includes(path)) return html(V.policyPage(ctx, path.slice(1)));
  return null;
}

/* ============================ الموجّه ============================ */
export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;

    // الملفات الثابتة (تصميم، صور، سكربتات، لوحة التحكم)
    if (path.startsWith("/assets/") || path.startsWith("/admin/") || path === "/favicon.ico") {
      if (path === "/favicon.ico") return Response.redirect(url.origin + "/assets/img/favicon.svg", 301);
      const res = await env.ASSETS.fetch(req);
      const h = new Headers(res.headers);
      for (const [k, v] of Object.entries(SECURITY_HEADERS)) h.set(k, v);
      if ((path.startsWith("/assets/") && url.searchParams.has("v")) || path.startsWith("/assets/fonts/")) h.set("cache-control", `public, max-age=${ONE_YEAR}, immutable`);
      else if (path.startsWith("/assets/img/")) h.set("cache-control", "public, max-age=604800");
      if (path.startsWith("/admin/")) { h.set("cache-control", "no-store"); h.set("x-robots-tag", "noindex"); h.set("content-security-policy", CSP); }
      return new Response(res.body, { status: res.status, headers: h });
    }

    try {
      await ensureDb(env);

      if (path.startsWith("/img/")) {
        const id = path.slice(5);
        if (!/^[a-f0-9]{32}\.(jpg|png|webp)$/.test(id)) return new Response("Not found", { status: 404 });
        const img = await getImage(env, id);
        if (!img) return new Response("Not found", { status: 404 });
        return new Response(img.body, { headers: { "content-type": img.type, "cache-control": `public, max-age=${ONE_YEAR}, immutable`, "x-content-type-options": "nosniff" } });
      }
      if (path.startsWith("/api/admin/")) return await adminApi(req, env, url);
      if (path.startsWith("/api/")) return await publicApi(req, env, url);

      const res = await pages(req, env, url);
      if (res) return res;
      const ctx = await context(req, env, url);
      return html(V.notFoundPage(ctx), 404);
    } catch (e) {
      if (e instanceof HttpError) {
        const body = { error: e.message };
        if (e.code) body.code = e.code;
        if (e.fields) body.fields = e.fields;
        if (path.startsWith("/api/")) return json(body, e.status);
      }
      console.error("Unhandled error", path, e && e.stack ? e.stack : e);
      if (path.startsWith("/api/")) return json({ error: "err_generic" }, 500);
      try {
        const ctx = { t: makeT(cookies(req).lo_lang === "en" ? "en" : "ar"), country: "QA", settings: { whatsapp: "97460010506", instagram: "limitedoud" }, origin: url.origin, path };
        return html(V.notFoundPage(ctx, { error: true }), 500);
      } catch {
        return new Response("Service temporarily unavailable", { status: 503 });
      }
    }
  },
};
