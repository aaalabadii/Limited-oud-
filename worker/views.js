// قوالب صفحات الموقع (تُبنى بالخادم من قاعدة البيانات)
import { CATEGORIES, esc, fmtNumber } from "./lib.js";
import { AREAS, clientStrings } from "./i18n.js";
import { availableSizes, minPrice, priceKey } from "./db.js";

const ASSET_V = "3";
const CAT_IMAGE = { perfume: "perfume-abq", musk: "musk-althahab", oilbrand: "dohn-oud-kambodi", oud: "hindi-siofi-vip", gift: "event-stand" };

/* ----------------------------- أيقونات ----------------------------- */
const ICONS = `<svg xmlns="http://www.w3.org/2000/svg" style="display:none" aria-hidden="true">
<symbol id="i-cart" viewBox="0 0 24 24"><path d="M5 7h14l-1.3 11.2a2 2 0 0 1-2 1.8H8.3a2 2 0 0 1-2-1.8L5 7Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/></symbol>
<symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/></symbol>
<symbol id="i-menu" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10"/></symbol>
<symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
<symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></symbol>
<symbol id="i-minus" viewBox="0 0 24 24"><path d="M5 12h14"/></symbol>
<symbol id="i-arrow" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></symbol>
<symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></symbol>
<symbol id="i-wa" viewBox="0 0 24 24"><path d="M4 20l1.3-3.9A8 8 0 1 1 8.4 19L4 20Z"/><path d="M9.2 9.3c.2 2.6 2.6 5 5.4 5.4l.9-1.3-1.6-.9-.8.7a4 4 0 0 1-2.4-2.4l.7-.8-.9-1.6-1.3.9Z"/></symbol>
<symbol id="i-ig" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6"/></symbol>
<symbol id="i-truck" viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/></symbol>
<symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 19.5 6v6c0 4.6-3.2 8-7.5 9-4.3-1-7.5-4.4-7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/></symbol>
<symbol id="i-swap" viewBox="0 0 24 24"><path d="M7 7h12l-3-3M17 17H5l3 3"/></symbol>
<symbol id="i-cash" viewBox="0 0 24 24"><rect x="3" y="6.5" width="18" height="11" rx="1.5"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/></symbol>
<symbol id="i-star" viewBox="0 0 24 24"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9L12 3.5Z"/></symbol>
<symbol id="i-gift" viewBox="0 0 24 24"><rect x="3.5" y="9" width="17" height="11" rx="1"/><path d="M3.5 13h17M12 9v11M12 9c-1.5-4-6-4-5.2-1.2C7.3 9.3 12 9 12 9Zm0 0c1.5-4 6-4 5.2-1.2C16.7 9.3 12 9 12 9Z"/></symbol>
<symbol id="i-headset" viewBox="0 0 24 24"><path d="M4.5 14v-2a7.5 7.5 0 0 1 15 0v2"/><rect x="3.5" y="13" width="4" height="6" rx="1.5"/><rect x="16.5" y="13" width="4" height="6" rx="1.5"/><path d="M20 19c0 1.5-2 2.5-5 2.5"/></symbol>
<symbol id="i-leaf" viewBox="0 0 24 24"><path d="M5 19C4 10 10 5 19 5c0 9-5 15-14 14Z"/><path d="M5 19 15 9"/></symbol>
<symbol id="i-drop" viewBox="0 0 24 24"><path d="M12 3.5c4 5.5 6.5 9 6.5 12a6.5 6.5 0 0 1-13 0c0-3 2.5-6.5 6.5-12Z"/></symbol>
<symbol id="i-flower" viewBox="0 0 24 24"><circle cx="12" cy="12" r="2.6"/><path d="M12 3c2.5 0 3.5 2 3.5 4S14 9.5 12 9.5 8.5 9 8.5 7 9.5 3 12 3ZM12 21c2.5 0 3.5-2 3.5-4S14 14.5 12 14.5 8.5 15 8.5 17s1 4 3.5 4ZM3 12c0-2.5 2-3.5 4-3.5S9.5 10 9.5 12 9 15.5 7 15.5 3 14.5 3 12ZM21 12c0 2.5-2 3.5-4 3.5S14.5 14 14.5 12 15 8.5 17 8.5s4 1 4 3.5Z"/></symbol>
<symbol id="i-chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></symbol>
<symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></symbol>
</svg>`;
const icon = (id, cls = "ic") => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;

/* ----------------------------- مساعدات ----------------------------- */
export function imgSet(src) {
  const m = String(src || "").match(/^(\/assets\/img\/products\/[a-z0-9-]+)\.webp$/);
  if (m) return { src: `${m[1]}-sm.webp`, srcset: `${m[1]}-sm.webp 480w, ${m[1]}.webp 960w`, large: src };
  if (src) return { src, srcset: "", large: src };
  return { src: "/assets/img/logo.webp", srcset: "", large: "/assets/img/logo.webp" };
}
const pName = (p, t) => (t.lang === "en" && p.name_en ? p.name_en : p.name_ar);
const sLabel = (s, t) => (t.lang === "en" && s.label_en ? s.label_en : s.label_ar);
const waNumber = (ctx) => (ctx.country === "KW" && ctx.settings.whatsapp_kw ? ctx.settings.whatsapp_kw : ctx.settings.whatsapp);
export const waLink = (ctx, text) => `https://wa.me/${esc(waNumber(ctx))}${text ? "?text=" + encodeURIComponent(text) : ""}`;
const prefLink = (ctx, key, val) => `/pref?${key}=${val}&next=${encodeURIComponent(ctx.path)}`;

/* ----------------------------- الهيكل العام ----------------------------- */
export function layout(ctx, { title, description = "", body, active = "", canonical, noindex = false, jsonLd = null, pageClass = "", ogImage }) {
  const { t, country, settings, origin } = ctx;
  const other = country === "KW" ? "QA" : "KW";
  const flag = (c) => (c === "KW" ? "🇰🇼" : "🇶🇦");
  const ann = t.lang === "en" ? settings.announcement_en : settings.announcement_ar;
  const nav = [
    ["/", "nav_home", "home"],
    ["/shop", "nav_shop", "shop"],
    ["/about", "nav_about", "about"],
    ["/contact", "nav_contact", "contact"],
  ];
  const navHtml = nav.map(([href, key, id]) => `<a href="${href}"${active === id ? ' aria-current="page"' : ""}>${t(key)}</a>`).join("");
  const catLinks = CATEGORIES.map((c) => `<a href="/shop?cat=${c}">${t("cat_" + c)}</a>`).join("");
  const can = canonical || origin + ctx.path;
  const year = new Date().getUTCFullYear();
  return `<!doctype html>
<html lang="${t.lang}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
${description ? `<meta name="description" content="${esc(description)}">` : ""}
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(can)}">`}
<meta name="theme-color" content="#12261f">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Limited Oud">
<meta property="og:title" content="${esc(title)}">
${description ? `<meta property="og:description" content="${esc(description)}">` : ""}
<meta property="og:image" content="${esc(origin + (ogImage || "/assets/img/og.jpg"))}">
<meta property="og:locale" content="${t.lang === "en" ? "en_US" : "ar_QA"}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
<link rel="preload" href="/assets/fonts/tajawal-arabic-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/el-messiri-arabic-600-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${ASSET_V}">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body class="${pageClass}">
${ICONS}
<a class="skip" href="#main">${t("skip")}</a>
${ann ? `<div class="announce">${esc(ann)}</div>` : ""}
<header class="hdr" data-hdr>
  <div class="hdr-in wrap">
    <button class="icon-btn only-m" type="button" data-drawer-open aria-label="${t("menu")}" aria-controls="drawer" aria-expanded="false">${icon("menu")}</button>
    <a class="logo" href="/" aria-label="Limited Oud">
      <img src="/assets/img/logo.webp" width="46" height="46" alt="">
      <span class="logo-w">LIMITED <em>OUD</em></span>
    </a>
    <nav class="nav only-d" aria-label="${t("menu")}">${navHtml}</nav>
    <div class="hdr-act">
      <a class="pill only-d" href="${prefLink(ctx, "country", other)}" title="${t("deliver_to")}: ${t("country_" + other)}">${flag(country)} <span>${t("country_" + country)}</span></a>
      <a class="pill only-d" href="${prefLink(ctx, "lang", t.lang === "en" ? "ar" : "en")}" lang="${t.lang === "en" ? "ar" : "en"}">${t("lang_switch")}</a>
      <button class="icon-btn" type="button" data-search-open aria-label="${t("search")}">${icon("search")}</button>
      <a class="icon-btn cart-btn" href="/cart" aria-label="${t("cart")}">${icon("cart")}<span class="badge" data-cart-count hidden>0</span></a>
    </div>
  </div>
  <form class="search-bar" action="/shop" method="get" role="search" data-search hidden>
    <div class="wrap search-in">
      ${icon("search")}
      <input type="search" name="q" placeholder="${t("search_ph")}" aria-label="${t("search")}" autocomplete="off">
      <button class="icon-btn" type="button" data-search-close aria-label="${t("close")}">${icon("x")}</button>
    </div>
  </form>
</header>

<div class="drawer" id="drawer" data-drawer hidden>
  <div class="drawer-bg" data-drawer-close></div>
  <aside class="drawer-panel" role="dialog" aria-modal="true" aria-label="${t("menu")}">
    <div class="drawer-top">
      <img src="/assets/img/logo.webp" width="44" height="44" alt="Limited Oud">
      <button class="icon-btn" type="button" data-drawer-close aria-label="${t("close")}">${icon("x")}</button>
    </div>
    <nav class="drawer-nav">${navHtml}</nav>
    <div class="drawer-cats">${catLinks}</div>
    <div class="drawer-prefs">
      <span class="muted">${t("deliver_to")}</span>
      <div class="seg">
        <a href="${prefLink(ctx, "country", "QA")}"${country === "QA" ? ' aria-current="true"' : ""}>🇶🇦 ${t("country_QA")}</a>
        <a href="${prefLink(ctx, "country", "KW")}"${country === "KW" ? ' aria-current="true"' : ""}>🇰🇼 ${t("country_KW")}</a>
      </div>
      <a class="pill" href="${prefLink(ctx, "lang", t.lang === "en" ? "ar" : "en")}">${t("lang_switch")}</a>
    </div>
    <a class="btn btn-wa block" href="${waLink(ctx)}" target="_blank" rel="noopener">${icon("wa")} ${t("whatsapp")}</a>
  </aside>
</div>

<main id="main">${body}</main>

<footer class="ftr">
  <div class="wrap ftr-grid">
    <div class="ftr-brand">
      <img src="/assets/img/logo.webp" width="64" height="64" alt="Limited Oud" loading="lazy">
      <p>${t("footer_about")}</p>
      <div class="social">
        <a href="${waLink(ctx)}" target="_blank" rel="noopener" aria-label="${t("whatsapp")}">${icon("wa")}</a>
        ${settings.instagram ? `<a href="https://instagram.com/${esc(settings.instagram)}" target="_blank" rel="noopener" aria-label="${t("instagram")}">${icon("ig")}</a>` : ""}
        ${settings.email ? `<a href="mailto:${esc(settings.email)}" aria-label="Email">${icon("mail")}</a>` : ""}
      </div>
    </div>
    <div><h2 class="ftr-h">${t("footer_shop")}</h2><ul class="ftr-links"><li><a href="/shop">${t("view_all")}</a></li>${CATEGORIES.map((c) => `<li><a href="/shop?cat=${c}">${t("cat_" + c)}</a></li>`).join("")}</ul></div>
    <div><h2 class="ftr-h">${t("policies")}</h2><ul class="ftr-links">
      <li><a href="/shipping">${t("shipping_title")}</a></li><li><a href="/returns">${t("returns_title")}</a></li>
      <li><a href="/privacy">${t("privacy_title")}</a></li><li><a href="/terms">${t("terms_title")}</a></li></ul></div>
    <div><h2 class="ftr-h">${t("footer_help")}</h2><ul class="ftr-links">
      <li><a href="/about">${t("nav_about")}</a></li><li><a href="/contact">${t("nav_contact")}</a></li>
      <li><a href="${waLink(ctx)}" target="_blank" rel="noopener" dir="ltr">+${esc(waNumber(ctx))}</a></li>
      ${settings.instagram ? `<li><a href="https://instagram.com/${esc(settings.instagram)}" target="_blank" rel="noopener" dir="ltr">@${esc(settings.instagram)}</a></li>` : ""}</ul></div>
  </div>
  <div class="wrap ftr-bottom">
    <span>${t("rights", { y: year })}</span>
    <span class="ftr-prefs"><a href="${prefLink(ctx, "country", other)}">${flag(other)} ${t("country_" + other)}</a> · <a href="${prefLink(ctx, "lang", t.lang === "en" ? "ar" : "en")}">${t("lang_switch")}</a></span>
  </div>
</footer>

<div class="toast" data-toast role="status" aria-live="polite" hidden></div>
<script type="application/json" id="lo-data">${JSON.stringify({ lang: t.lang, country, wa: waNumber(ctx), strings: clientStrings(t.lang) }).replace(/</g, "\\u003c")}</script>
<script src="/assets/js/site.js?v=${ASSET_V}" defer></script>
</body>
</html>`;
}

/* ----------------------------- بطاقة المنتج ----------------------------- */
export function productCard(p, ctx, { eager = false } = {}) {
  const { t, country } = ctx;
  const sizes = availableSizes(p, country);
  const min = minPrice(p, country);
  const im = imgSet(p.image);
  const k = priceKey(country);
  const single = sizes.length === 1 ? sizes[0] : null;
  const name = pName(p, t);
  const action = single
    ? `<button class="card-add" type="button" data-add data-size-id="${single.id}" aria-label="${t("add_to_cart")}: ${esc(name)}">${icon("plus")}</button>`
    : `<a class="card-add" href="/products/${esc(p.slug)}" tabindex="-1" aria-hidden="true">${icon("plus")}</a>`;
  return `<article class="card" data-card data-name="${esc((p.name_ar + " " + p.name_en).toLowerCase())}" data-cat="${p.category}" data-price="${min ?? 0}">
  <a class="card-media" href="/products/${esc(p.slug)}">
    <img src="${im.src}" ${im.srcset ? `srcset="${im.srcset}" sizes="(max-width:600px) 50vw, (max-width:1100px) 33vw, 280px"` : ""} width="480" height="600" alt="${esc(name)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
  </a>
  <div class="card-body">
    <span class="card-cat">${t("cat_" + p.category)}</span>
    <h3 class="card-name"><a href="/products/${esc(p.slug)}">${esc(name)}</a></h3>
    <div class="card-foot">
      <span class="price">${sizes.length > 1 ? `<small>${t("from")}</small> ` : ""}${t.money(min, country)}</span>
      ${action}
    </div>
  </div>
</article>`;
}

const grid = (items, ctx, eagerCount = 0) => `<div class="grid">${items.map((p, i) => productCard(p, ctx, { eager: i < eagerCount })).join("")}</div>`;
const pageHead = (title, crumbs, sub = "") => `<section class="page-head"><div class="wrap">
  <nav class="crumbs" aria-label="breadcrumb">${crumbs}</nav>
  <h1>${title}</h1>${sub ? `<p class="lead">${sub}</p>` : ""}</div></section>`;

/* ----------------------------- الرئيسية ----------------------------- */
export function homePage(ctx, products) {
  const { t, country } = ctx;
  const avail = products.filter((p) => minPrice(p, country) != null);
  let featured = avail.filter((p) => p.is_featured);
  if (featured.length < 4) featured = featured.concat(avail.filter((p) => !p.is_featured)).slice(0, 8);
  featured = featured.slice(0, 8);
  const counts = Object.fromEntries(CATEGORIES.map((c) => [c, avail.filter((p) => p.category === c).length]));
  const cats = CATEGORIES.filter((c) => counts[c] > 0).map((c) => `<a class="cat" href="/shop?cat=${c}">
      <img src="/assets/img/products/${CAT_IMAGE[c]}-sm.webp" width="480" height="600" alt="" loading="lazy" decoding="async">
      <span class="cat-txt"><strong>${t("cat_" + c)}</strong><small>${t("catd_" + c)}</small><em>${t("products_count", { n: counts[c] })}</em></span>
    </a>`).join("");
  const faqs = [1, 2, 3, 4, 5].map((i) => `<details class="faq"><summary>${t(`faq${i}_q`)}${icon("plus")}</summary><p>${t(`faq${i}_a`)}</p></details>`).join("");
  const body = `
<section class="hero">
  <div class="wrap hero-in">
    <div class="hero-txt">
      <span class="eyebrow">${t("hero_eyebrow")}</span>
      <h1>${t("hero_title")}</h1>
      <p>${t("hero_text")}</p>
      <div class="hero-cta">
        <a class="btn btn-gold" href="/shop">${t("hero_cta")}</a>
        <a class="btn btn-ghost-l" href="/about">${t("hero_cta2")}</a>
      </div>
    </div>
    <div class="hero-media">
      <img src="/assets/img/products/perfume-abq.webp" srcset="/assets/img/products/perfume-abq-sm.webp 480w, /assets/img/products/perfume-abq.webp 960w" sizes="(max-width:900px) 90vw, 460px" width="960" height="1200" alt="${t.lang === "en" ? "Al Abq perfume by Limited Oud" : "عطر العبق من Limited Oud"}" fetchpriority="high">
      <span class="hero-seal" aria-hidden="true"><img src="/assets/img/logo.webp" width="90" height="90" alt=""></span>
    </div>
  </div>
</section>
<section class="trust" aria-label="Limited Oud">
  <div class="wrap trust-in">
    <div>${icon("shield")}<span>${t("trust_licensed")}</span></div>
    <div>${icon("truck")}<span>${t("trust_shipping")}</span></div>
    <div>${icon("swap")}<span>${t("trust_exchange")}</span></div>
    <div>${icon("cash")}<span>${t("trust_cod")}</span></div>
  </div>
</section>
<section class="sec">
  <div class="wrap">
    <div class="sec-head"><span class="eyebrow">COLLECTIONS</span><h2>${t("sec_collections")}</h2></div>
    <div class="cats">${cats}</div>
  </div>
</section>
<section class="sec sec-sand">
  <div class="wrap">
    <div class="sec-head row"><div><span class="eyebrow">SELECTION</span><h2>${t("sec_featured")}</h2><p class="muted">${t("sec_featured_sub")}</p></div><a class="link-arrow" href="/shop">${t("view_all")} ${icon("arrow", "ic flip")}</a></div>
    ${grid(featured, ctx)}
  </div>
</section>
<section class="sec">
  <div class="wrap split">
    <div class="split-media"><img src="/assets/img/products/oud-malaki.webp" srcset="/assets/img/products/oud-malaki-sm.webp 480w, /assets/img/products/oud-malaki.webp 960w" sizes="(max-width:900px) 92vw, 520px" width="960" height="1200" alt="${t.lang === "en" ? "Royal Oud by Limited Oud" : "عود ملكي من Limited Oud"}" loading="lazy" decoding="async"></div>
    <div class="split-txt">
      <span class="eyebrow">${t("story_eyebrow")}</span>
      <h2>${t("story_title")}</h2>
      <p>${t("story_p1")}</p><p>${t("story_p2")}</p>
      <a class="btn btn-outline" href="/about">${t("story_cta")}</a>
    </div>
  </div>
</section>
<section class="sec sec-cream2">
  <div class="wrap">
    <div class="sec-head center"><span class="eyebrow">FRAGRANCE EXPERIENCE</span><h2>${t("notes_title")}</h2><p class="muted">${t("notes_sub")}</p></div>
    <ol class="notes">
      <li><span class="seal">${icon("leaf")}</span><em>TOP NOTES</em><strong>${t("note1_t")}</strong><p>${t("note1_d")}</p></li>
      <li><span class="seal">${icon("flower")}</span><em>HEART NOTES</em><strong>${t("note2_t")}</strong><p>${t("note2_d")}</p></li>
      <li><span class="seal">${icon("drop")}</span><em>BASE NOTES</em><strong>${t("note3_t")}</strong><p>${t("note3_d")}</p></li>
    </ol>
  </div>
</section>
<section class="sec sec-dark">
  <div class="wrap">
    <div class="sec-head center"><span class="eyebrow">WHY LIMITED OUD</span><h2>${t("why_title")}</h2></div>
    <ul class="why">
      <li>${icon("star")}<strong>${t("why1_t")}</strong><p>${t("why1_d")}</p></li>
      <li>${icon("shield")}<strong>${t("why2_t")}</strong><p>${t("why2_d")}</p></li>
      <li>${icon("gift")}<strong>${t("why3_t")}</strong><p>${t("why3_d")}</p></li>
      <li>${icon("headset")}<strong>${t("why4_t")}</strong><p>${t("why4_d")}</p></li>
    </ul>
  </div>
</section>
<section class="sec">
  <div class="wrap faq-wrap">
    <div class="sec-head"><span class="eyebrow">FAQ</span><h2>${t("faq_title")}</h2></div>
    <div class="faqs">${faqs}</div>
  </div>
</section>
<section class="cta-band">
  <div class="wrap cta-in">
    <div><h2>${t("cta_title")}</h2><p>${t("cta_text")}</p></div>
    <a class="btn btn-wa" href="${waLink(ctx)}" target="_blank" rel="noopener">${icon("wa")} ${t("cta_btn")}</a>
  </div>
</section>`;
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Store", name: "Limited Oud", url: ctx.origin + "/",
    logo: ctx.origin + "/assets/img/logo.png", image: ctx.origin + "/assets/img/og.jpg",
    telephone: "+" + ctx.settings.whatsapp, areaServed: ["QA", "KW"],
    sameAs: ctx.settings.instagram ? ["https://instagram.com/" + ctx.settings.instagram] : [],
  };
  return layout(ctx, { title: t("home_title"), description: t("home_desc"), body, active: "home", canonical: ctx.origin + "/", jsonLd, pageClass: "is-home" });
}

/* ----------------------------- المتجر ----------------------------- */
export function shopPage(ctx, products, { cat, q, sort }) {
  const { t, country } = ctx;
  let list = products.filter((p) => minPrice(p, country) != null);
  const total = list.length;
  const countryList = list;
  if (cat) list = list.filter((p) => p.category === cat);
  if (q) {
    const needle = q.toLowerCase();
    list = list.filter((p) => (p.name_ar + " " + p.name_en + " " + t("cat_" + p.category)).toLowerCase().includes(needle));
  }
  if (sort === "price-asc") list.sort((a, b) => minPrice(a, country) - minPrice(b, country));
  if (sort === "price-desc") list.sort((a, b) => minPrice(b, country) - minPrice(a, country));
  if (sort === "name") list.sort((a, b) => pName(a, t).localeCompare(pName(b, t), t.lang));
  const qs = (c) => { const u = new URLSearchParams(); if (c) u.set("cat", c); if (q) u.set("q", q); if (sort) u.set("sort", sort); const s = u.toString(); return "/shop" + (s ? "?" + s : ""); };
  const availCats = CATEGORIES.filter((c) => countryList.some((p) => p.category === c) || c === cat);
  const chips = [["", t("cat_all")], ...availCats.map((c) => [c, t("cat_" + c)])]
    .map(([c, label]) => `<a class="chip" href="${qs(c)}"${(cat || "") === c ? ' aria-current="true"' : ""}>${label}</a>`).join("");
  const title = cat ? t("cat_" + cat) : t("shop_heading");
  const body = `
${pageHead(title, `<a href="/">${t("breadcrumb_home")}</a><span>/</span><a href="/shop">${t("nav_shop")}</a>${cat ? `<span>/</span><span>${t("cat_" + cat)}</span>` : ""}`, cat ? t("catd_" + cat) : "")}
<section class="sec tight">
  <div class="wrap">
    ${country === "KW" ? `<p class="notice">${t("kw_note")} <a href="${prefLink(ctx, "country", "QA")}">${t("kw_note_switch")}</a></p>` : ""}
    <div class="toolbar">
      <nav class="chips" aria-label="${t("cat_all")}">${chips}</nav>
      <form class="tools" action="/shop" method="get" data-shop-form>
        ${cat ? `<input type="hidden" name="cat" value="${esc(cat)}">` : ""}
        <label class="field-inline search-inline">${icon("search")}<input type="search" name="q" value="${esc(q || "")}" placeholder="${t("search_ph")}" aria-label="${t("search")}" data-shop-q></label>
        <label class="field-inline"><span class="sr">${t("sort")}</span>
          <select name="sort" data-autosubmit aria-label="${t("sort")}">
            <option value="">${t("sort_default")}</option>
            <option value="price-asc"${sort === "price-asc" ? " selected" : ""}>${t("sort_asc")}</option>
            <option value="price-desc"${sort === "price-desc" ? " selected" : ""}>${t("sort_desc")}</option>
            <option value="name"${sort === "name" ? " selected" : ""}>${t("sort_name")}</option>
          </select></label>
        <noscript><button class="btn btn-sm" type="submit">${t("search")}</button></noscript>
      </form>
    </div>
    <p class="count muted" data-count>${t("results", { n: list.length })}</p>
    ${list.length ? grid(list, ctx, 4) : ""}
    <div class="empty" data-empty${list.length ? " hidden" : ""}>
      ${icon("search", "ic ic-xl")}
      <h2>${t("no_results")}</h2><p class="muted">${t("no_results_hint")}</p>
      <a class="btn btn-outline" href="/shop">${t("clear_filters")}</a>
    </div>
  </div>
</section>`;
  const canonical = ctx.origin + (cat ? `/shop?cat=${cat}` : "/shop");
  return layout(ctx, {
    title: `${cat ? t("cat_" + cat) : t("shop_title")} | Limited Oud`, description: cat ? `${t("catd_" + cat)} — Limited Oud` : t("shop_desc"),
    body, active: "shop", canonical, noindex: !!q || !!sort || total === 0,
  });
}

/* ----------------------------- صفحة المنتج ----------------------------- */
export function productPage(ctx, p, related) {
  const { t, country } = ctx;
  const sizes = availableSizes(p, country);
  const k = priceKey(country);
  const name = pName(p, t);
  const im = imgSet(p.image);
  const other = country === "KW" ? "QA" : "KW";
  const otherAvail = availableSizes(p, other).length > 0;
  const desc = t.lang === "en" && p.description_en ? p.description_en : p.description_ar;
  const hasTola = sizes.some((s) => s.label_ar.includes("تول"));
  const first = sizes[0];
  const buy = sizes.length
    ? `<form class="buy" data-buy>
        <div class="price-big" data-price>${t.money(first[k], country)}</div>
        <fieldset class="sizes"${sizes.length === 1 && !first.label_ar ? " hidden" : ""}>
          <legend>${t("size")}${hasTola ? ` <small class="muted">(${t("tola_hint")})</small>` : ""}</legend>
          <div class="size-opts">${sizes.map((s, i) => `<label class="size-opt"><input type="radio" name="size" value="${s.id}" data-label="${esc(sLabel(s, t))}" data-price="${s[k]}" data-price-text="${esc(t.money(s[k], country))}"${i === 0 ? " checked" : ""}><span>${esc(sLabel(s, t) || "—")}</span></label>`).join("")}</div>
        </fieldset>
        <div class="buy-row">
          <div class="qty" data-qty>
            <button type="button" data-step="-1" aria-label="${t("decrease")}">${icon("minus")}</button>
            <input type="number" name="qty" value="1" min="1" max="20" inputmode="numeric" aria-label="${t("qty")}">
            <button type="button" data-step="1" aria-label="${t("increase")}">${icon("plus")}</button>
          </div>
          <button class="btn btn-primary grow" type="submit">${icon("cart")} ${t("add_to_cart")}</button>
        </div>
      </form>`
    : `<div class="notice warn">${t("unavailable_note", { c: t("country_" + country) })}</div>
       ${otherAvail ? `<a class="btn btn-outline" href="${prefLink(ctx, "country", other)}">${t("switch_country", { c: t("country_" + other) })}</a>` : ""}`;
  const body = `
<section class="sec tight pdp-sec">
  <div class="wrap">
    <nav class="crumbs" aria-label="breadcrumb"><a href="/">${t("breadcrumb_home")}</a><span>/</span><a href="/shop?cat=${p.category}">${t("cat_" + p.category)}</a><span>/</span><span>${esc(name)}</span></nav>
    <div class="pdp">
      <div class="pdp-media"><img src="${esc(im.large)}" ${im.srcset ? `srcset="${im.srcset}" sizes="(max-width:900px) 100vw, 560px"` : ""} width="960" height="1200" alt="${esc(name)}" fetchpriority="high"></div>
      <div class="pdp-info">
        <a class="card-cat" href="/shop?cat=${p.category}">${t("cat_" + p.category)}</a>
        <h1>${esc(name)}</h1>
        ${t.lang === "ar" && p.name_en ? `<p class="name-en" lang="en">${esc(p.name_en)}</p>` : ""}
        ${desc ? `<div class="pdp-desc">${esc(desc).replace(/\n/g, "<br>")}</div>` : ""}
        ${buy}
        <a class="btn btn-wa-outline block" href="${waLink(ctx, t("wa_product_msg", { p: name }) + " — " + ctx.origin + "/products/" + p.slug)}" target="_blank" rel="noopener">${icon("wa")} ${t("ask_whatsapp")}</a>
        <ul class="pdp-points">
          <li>${icon("truck")}<span>${t("ship_line_" + country)}</span></li>
          <li>${icon("swap")}<span>${t("exchange_line")}</span></li>
          <li>${icon("cash")}<span>${t("cod")}</span></li>
        </ul>
      </div>
    </div>
  </div>
</section>
${related.length ? `<section class="sec sec-sand"><div class="wrap"><div class="sec-head"><h2>${t("related")}</h2></div>${grid(related, ctx)}</div></section>` : ""}`;
  const offers = sizes.map((s) => ({ "@type": "Offer", name: sLabel(s, t), price: fmtNumber(s[k], country), priceCurrency: country === "KW" ? "KWD" : "QAR", availability: "https://schema.org/InStock", url: ctx.origin + "/products/" + p.slug }));
  const jsonLd = { "@context": "https://schema.org", "@type": "Product", name, image: ctx.origin + p.image, brand: { "@type": "Brand", name: "Limited Oud" }, category: t("cat_" + p.category), ...(desc ? { description: desc } : {}), ...(offers.length ? { offers } : {}) };
  const description = desc ? desc.slice(0, 155) : `${name} — ${t("cat_" + p.category)} | Limited Oud. ${t("ship_line_" + country)}`;
  return layout(ctx, { title: `${name} | Limited Oud`, description, body, active: "shop", canonical: ctx.origin + "/products/" + p.slug, jsonLd, ogImage: p.image.startsWith("/assets/") ? p.image : undefined, pageClass: "is-pdp" });
}

/* ----------------------------- السلة ----------------------------- */
export function cartPage(ctx) {
  const { t } = ctx;
  const body = `
${pageHead(t("cart_title"), `<a href="/">${t("breadcrumb_home")}</a><span>/</span><span>${t("cart")}</span>`)}
<section class="sec tight">
  <div class="wrap" data-cart-page>
    <div class="loading" data-state="loading"><span class="spinner"></span>${t("cart_loading")}</div>
    <div class="empty" data-state="empty" hidden>
      ${icon("cart", "ic ic-xl")}
      <h2>${t("cart_empty")}</h2><p class="muted">${t("cart_empty_hint")}</p>
      <a class="btn btn-primary" href="/shop">${t("browse_shop")}</a>
    </div>
    <div class="empty" data-state="error" hidden>
      <h2>${t("cart_error")}</h2><button class="btn btn-outline" type="button" data-retry>${t("retry")}</button>
    </div>
    <div class="cart-layout" data-state="ready" hidden>
      <div><p class="notice" data-cart-notice hidden></p><ul class="cart-list" data-cart-list></ul>
        <a class="link-arrow back" href="/shop">${icon("arrow", "ic")} ${t("continue_shopping")}</a></div>
      <aside class="summary">
        <h2>${t("order_summary")}</h2>
        <div class="sum-row"><span>${t("subtotal")}</span><span data-sum="subtotal"></span></div>
        <div class="sum-row"><span>${t("shipping")}</span><span data-sum="shipping"></span></div>
        <div class="sum-row total"><span>${t("total")}</span><span data-sum="total"></span></div>
        <a class="btn btn-primary block" href="/checkout">${t("checkout")}</a>
        <p class="muted small center">${icon("cash")} ${t("cod")}</p>
      </aside>
    </div>
  </div>
</section>`;
  return layout(ctx, { title: `${t("cart_title")} | Limited Oud`, body, noindex: true });
}

/* ----------------------------- إتمام الطلب ----------------------------- */
export function checkoutPage(ctx) {
  const { t, country } = ctx;
  const areas = AREAS[country].map(([ar, en]) => `<option value="${esc(ar)}">${esc(t.lang === "en" ? en : ar)}</option>`).join("");
  const other = country === "KW" ? "QA" : "KW";
  const f = (name, label, input, full = false) => `<div class="field${full ? " full" : ""}"><label for="f-${name}">${label}</label>${input}<span class="field-err" data-err="${name}"></span></div>`;
  const body = `
${pageHead(t("checkout_title"), `<a href="/">${t("breadcrumb_home")}</a><span>/</span><a href="/cart">${t("cart")}</a><span>/</span><span>${t("checkout")}</span>`)}
<section class="sec tight">
  <div class="wrap" data-checkout>
    <div class="loading" data-state="loading"><span class="spinner"></span>${t("cart_loading")}</div>
    <div class="empty" data-state="empty" hidden>${icon("cart", "ic ic-xl")}<h2>${t("checkout_empty")}</h2><a class="btn btn-primary" href="/shop">${t("browse_shop")}</a></div>
    <div class="empty" data-state="error" hidden><h2>${t("cart_error")}</h2><button class="btn btn-outline" type="button" data-retry>${t("retry")}</button></div>
    <div class="checkout-layout" data-state="ready" hidden>
      <form class="co-form" data-checkout-form novalidate>
        <div class="form-error" data-form-error role="alert" hidden></div>
        <fieldset class="co-box"><legend>${t("contact_info")}</legend><div class="form-grid">
          ${f("name", t("full_name"), `<input id="f-name" name="name" autocomplete="name" required maxlength="100">`, true)}
          ${f("phone", t("phone"), `<input id="f-phone" name="phone" type="tel" autocomplete="tel" inputmode="tel" required maxlength="30" dir="ltr" placeholder="${country === "KW" ? "+965" : "+974"}">`)}
          ${f("email", t("email_opt"), `<input id="f-email" name="email" type="email" autocomplete="email" maxlength="120" dir="ltr">`)}
        </div></fieldset>
        <fieldset class="co-box"><legend>${t("delivery_info")}</legend><div class="form-grid">
          <div class="field"><span class="label">${t("country")}</span>
            <div class="seg"><a aria-current="true" href="#">${country === "KW" ? "🇰🇼" : "🇶🇦"} ${t("country_" + country)}</a><a href="${prefLink(ctx, "country", other)}">${other === "KW" ? "🇰🇼" : "🇶🇦"} ${t("country_" + other)}</a></div></div>
          ${f("area", t("area"), `<select id="f-area" name="area" required>${areas}</select>`)}
          ${f("address", t("address"), `<textarea id="f-address" name="address" rows="3" required maxlength="500" placeholder="${t("address_ph")}"></textarea>`, true)}
          ${f("notes", t("notes_opt"), `<textarea id="f-notes" name="notes" rows="2" maxlength="500"></textarea>`, true)}
        </div></fieldset>
        <fieldset class="co-box"><legend>${t("payment")}</legend>
          <label class="pay-opt"><input type="radio" name="payment" value="cod" checked><span>${icon("cash")}<strong>${t("cod")}</strong><small>${t("cod_hint")}</small></span></label>
          <div class="pay-opt disabled" aria-disabled="true"><span><strong>${t("online_soon")}</strong></span></div>
        </fieldset>
        <button class="btn btn-primary block lg" type="submit" data-submit>${t("place_order")}</button>
        <p class="muted small center">${t("agree")} <a href="/terms">${t("terms_title")}</a></p>
      </form>
      <aside class="summary" data-co-summary></aside>
    </div>
  </div>
</section>`;
  return layout(ctx, { title: `${t("checkout_title")} | Limited Oud`, body, noindex: true, pageClass: "is-checkout" });
}

/* ----------------------------- تأكيد الطلب ----------------------------- */
export function orderPage(ctx, o) {
  const { t } = ctx;
  const items = o.items.map((i) => `<div class="sum-row"><span>${esc(i.name)}${i.size_label ? ` <small class="muted">(${esc(i.size_label)})</small>` : ""} × ${i.qty}</span><span>${t.money(i.line_total, o.country)}</span></div>`).join("");
  const waText = t("order_wa_msg", { id: o.id });
  const body = `
<section class="sec">
  <div class="wrap narrow center-col">
    <div class="done-ic">${icon("check", "ic ic-xl")}</div>
    <h1 class="h-display">${t("order_title")}</h1>
    <p class="lead">${t("order_thanks", { n: esc(o.customer_name) })}</p>
    <p class="order-no">${t("order_number")}: <strong dir="ltr">${esc(o.id)}</strong></p>
    <div class="summary static">
      ${items}
      <div class="sum-row"><span>${t("shipping")}</span><span>${o.shipping > 0 ? t.money(o.shipping, o.country) : t("free")}</span></div>
      <div class="sum-row total"><span>${t("total")}</span><span>${t.money(o.total, o.country)}</span></div>
      <div class="sum-row"><span>${t("payment")}</span><span>${t("cod")}</span></div>
      <div class="sum-row"><span>${t("order_status")}</span><span>${t("st_" + o.status)}</span></div>
    </div>
    <div class="btn-col">
      <a class="btn btn-wa" href="${waLink({ ...ctx, country: o.country }, waText)}" target="_blank" rel="noopener">${icon("wa")} ${t("order_wa")}</a>
      <a class="btn btn-outline" href="/shop">${t("continue_shopping")}</a>
    </div>
  </div>
</section>`;
  return layout(ctx, { title: `${t("order_title")} | Limited Oud`, body, noindex: true, pageClass: "is-order" });
}

/* ----------------------------- صفحات المحتوى ----------------------------- */
export function aboutPage(ctx) {
  const { t } = ctx;
  const origins = ["in", "vn", "kh", "la", "th", "id"].map((c) => `<li>${t("origin_" + c)}</li>`).join("");
  const body = `
${pageHead(t("about_title"), `<a href="/">${t("breadcrumb_home")}</a><span>/</span><span>${t("about_title")}</span>`)}
<section class="sec tight">
  <div class="wrap split">
    <div class="split-media"><img src="/assets/img/products/hindi-siofi-vip.webp" srcset="/assets/img/products/hindi-siofi-vip-sm.webp 480w, /assets/img/products/hindi-siofi-vip.webp 960w" sizes="(max-width:900px) 92vw, 520px" width="960" height="1200" alt="" loading="lazy"></div>
    <div class="split-txt prose">
      <span class="eyebrow">SINCE THE BEGINNING</span>
      <h2>Limited Oud</h2>
      <p>${t("about_p1")}</p><p>${t("about_p2")}</p><p>${t("about_p3")}</p>
      <h3>${t("origins")}</h3><ul class="tags">${origins}</ul>
    </div>
  </div>
</section>
<section class="sec sec-dark">
  <div class="wrap"><ul class="why">
    <li>${icon("star")}<strong>${t("why1_t")}</strong><p>${t("why1_d")}</p></li>
    <li>${icon("shield")}<strong>${t("why_licensed_t")}</strong><p>${t("why_licensed_d")}</p></li>
    <li>${icon("gift")}<strong>${t("why3_t")}</strong><p>${t("why3_d")}</p></li>
    <li>${icon("headset")}<strong>${t("why4_t")}</strong><p>${t("why4_d")}</p></li>
  </ul></div>
</section>
<section class="cta-band"><div class="wrap cta-in"><div><h2>${t("cta_title")}</h2><p>${t("cta_text")}</p></div>
  <a class="btn btn-gold" href="/shop">${t("hero_cta")}</a></div></section>`;
  return layout(ctx, { title: `${t("about_title")} | Limited Oud`, description: t("about_desc"), body, active: "about" });
}

export function contactPage(ctx) {
  const { t, settings } = ctx;
  const body = `
${pageHead(t("contact_title"), `<a href="/">${t("breadcrumb_home")}</a><span>/</span><span>${t("contact_title")}</span>`, t("contact_lead"))}
<section class="sec tight">
  <div class="wrap contact">
    <div class="contact-cards">
      <h2>${t("contact_direct")}</h2>
      <a class="c-card" href="${waLink(ctx)}" target="_blank" rel="noopener">${icon("wa")}<span><strong>${t("whatsapp")}</strong><small dir="ltr">+${esc(ctx.settings.whatsapp)}</small></span></a>
      ${settings.whatsapp_kw ? `<a class="c-card" href="https://wa.me/${esc(settings.whatsapp_kw)}" target="_blank" rel="noopener">${icon("wa")}<span><strong>${t("whatsapp")} — ${t("country_KW")}</strong><small dir="ltr">+${esc(settings.whatsapp_kw)}</small></span></a>` : ""}
      ${settings.instagram ? `<a class="c-card" href="https://instagram.com/${esc(settings.instagram)}" target="_blank" rel="noopener">${icon("ig")}<span><strong>${t("instagram")}</strong><small dir="ltr">@${esc(settings.instagram)}</small></span></a>` : ""}
      ${settings.email ? `<a class="c-card" href="mailto:${esc(settings.email)}">${icon("mail")}<span><strong>Email</strong><small dir="ltr">${esc(settings.email)}</small></span></a>` : ""}
    </div>
    <form class="co-box contact-form" data-contact-form novalidate>
      <h2>${t("contact_form")}</h2>
      <div class="form-error" data-form-error role="alert" hidden></div>
      <div class="form-ok" data-form-ok role="status" hidden>${icon("check")} ${t("sent_ok")}</div>
      <div class="form-grid">
        <div class="field"><label for="c-name">${t("name")}</label><input id="c-name" name="name" autocomplete="name" required maxlength="100"><span class="field-err" data-err="name"></span></div>
        <div class="field"><label for="c-phone">${t("phone")}</label><input id="c-phone" name="phone" type="tel" autocomplete="tel" dir="ltr" maxlength="30"><span class="field-err" data-err="phone"></span></div>
        <div class="field full"><label for="c-email">${t("email_opt")}</label><input id="c-email" name="email" type="email" autocomplete="email" dir="ltr" maxlength="120"><span class="field-err" data-err="email"></span></div>
        <div class="field full"><label for="c-msg">${t("message")}</label><textarea id="c-msg" name="body" rows="5" required maxlength="2000"></textarea><span class="field-err" data-err="body"></span></div>
        <div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>
      </div>
      <button class="btn btn-primary block" type="submit">${t("send")}</button>
    </form>
  </div>
</section>`;
  return layout(ctx, { title: `${t("contact_title")} | Limited Oud`, description: t("contact_desc"), body, active: "contact" });
}

const POLICIES = {
  shipping: {
    ar: [["", "نوفر خدمة التوصيل داخل دولة قطر ودولة الكويت. يستغرق التوصيل داخل قطر عادة من 1 إلى 3 أيام عمل من تاريخ تأكيد الطلب، وفي الكويت يتواصل معكم فريقنا لتأكيد موعد التوصيل."],
      ["مناطق التغطية", "قطر: الدوحة، الريان، الوكرة، الخور، أم صلال، الشمال، وجميع مناطق دولة قطر. الكويت: جميع المحافظات. بعض المنتجات متوفرة للتوصيل داخل قطر فقط، ويظهر ذلك تلقائيًا حسب الدولة المختارة."],
      ["تكلفة الشحن", "الشحن مجاني لجميع الطلبات، ما لم يُذكر خلاف ذلك في صفحة إتمام الطلب."]],
    en: [["", "We deliver within the State of Qatar and the State of Kuwait. Delivery in Qatar usually takes 1 to 3 business days from order confirmation; in Kuwait our team will contact you to confirm the delivery time."],
      ["Coverage areas", "Qatar: Doha, Al Rayyan, Al Wakrah, Al Khor, Umm Salal, Al Shamal and all areas of Qatar. Kuwait: all governorates. Some products are available for delivery in Qatar only — this is shown automatically based on the selected country."],
      ["Shipping cost", "Shipping is free on all orders unless stated otherwise on the checkout page."]],
  },
  returns: {
    ar: [["", "يحق للعميل طلب استبدال المنتج خلال 3 أيام من تاريخ الاستلام، بشرط أن يكون المنتج بحالته الأصلية وغير مستخدم."],
      ["خطوات الاستبدال", "يرجى التواصل مع فريق خدمة العملاء عبر واتساب أو صفحة التواصل لبدء إجراءات الاستبدال، مع ذكر رقم الطلب."]],
    en: [["", "Customers may request an exchange within 3 days of receipt, provided the product is in its original condition and unused."],
      ["Exchange steps", "Please contact our customer service team via WhatsApp or the contact page to begin the exchange process, mentioning your order number."]],
  },
  privacy: {
    ar: [["", "نحترم خصوصية عملائنا، ولا نشارك بياناتكم الشخصية مع أي جهة خارجية إلا بالقدر اللازم لإتمام عملية الشحن والتوصيل."],
      ["البيانات التي نجمعها", "الاسم، رقم الهاتف، العنوان، والبريد الإلكتروني — وتُستخدم فقط لغرض تنفيذ الطلبات والتواصل معكم."],
      ["التخزين المحلي", "يحفظ الموقع محتوى سلتك ولغتك ودولتك المختارة على جهازك فقط لتسهيل التسوق، ولا نستخدم أدوات تتبع إعلانية."]],
    en: [["", "We respect our customers' privacy and do not share your personal data with any third party except as necessary to complete shipping and delivery."],
      ["Data we collect", "Name, phone number, address, and email — used only to process orders and communicate with you."],
      ["Local storage", "The site stores your cart, language and selected country on your device only, to make shopping easier. We do not use advertising trackers."]],
  },
  terms: {
    ar: [["", "باستخدامك لموقع Limited Oud فإنك توافق على الشروط والأحكام التالية."],
      ["الأسعار", "الأسعار في قطر بالريال القطري (QAR) وفي الكويت بالدينار الكويتي (KWD)، وهي شاملة لجميع الرسوم ما لم يُذكر خلاف ذلك."],
      ["الطلبات", "يحق للمتجر رفض أو إلغاء أي طلب في حال توفر معلومات غير صحيحة أو عدم توفر المنتج."],
      ["الدفع", "الدفع حاليًا عند الاستلام."]],
    en: [["", "By using the Limited Oud website, you agree to the following terms and conditions."],
      ["Prices", "Prices are in Qatari Riyal (QAR) in Qatar and Kuwaiti Dinar (KWD) in Kuwait, and include all fees unless stated otherwise."],
      ["Orders", "The store reserves the right to refuse or cancel any order in case of incorrect information or product unavailability."],
      ["Payment", "Payment is currently cash on delivery."]],
  },
};

export function policyPage(ctx, key) {
  const { t } = ctx;
  const blocks = POLICIES[key][t.lang === "en" ? "en" : "ar"].map(([h, p]) => `${h ? `<h2>${h}</h2>` : ""}<p>${p}</p>`).join("");
  const others = Object.keys(POLICIES).filter((k) => k !== key).map((k) => `<a class="chip" href="/${k}">${t(k + "_title")}</a>`).join("");
  const body = `
${pageHead(t(key + "_title"), `<a href="/">${t("breadcrumb_home")}</a><span>/</span><span>${t(key + "_title")}</span>`)}
<section class="sec tight"><div class="wrap narrow prose">${blocks}
  <p class="muted">${t("nav_contact")}: <a href="${waLink(ctx)}" target="_blank" rel="noopener">${t("whatsapp")}</a> · <a href="/contact">${t("contact_title")}</a></p>
  <div class="chips other-pol">${others}</div>
</div></section>`;
  return layout(ctx, { title: `${t(key + "_title")} | Limited Oud`, description: POLICIES[key][t.lang === "en" ? "en" : "ar"][0][1].slice(0, 155), body });
}

export function notFoundPage(ctx, { error = false } = {}) {
  const { t } = ctx;
  const body = `<section class="sec"><div class="wrap narrow center-col">
    <p class="big-num" aria-hidden="true">${error ? "500" : "404"}</p>
    <h1 class="h-display">${error ? t("err_title") : t("nf_title")}</h1>
    <p class="lead">${error ? t("err_text") : t("nf_text")}</p>
    <div class="btn-col"><a class="btn btn-primary" href="/">${t("back_home")}</a><a class="btn btn-outline" href="/shop">${t("browse_shop")}</a></div>
  </div></section>`;
  return layout(ctx, { title: `${error ? t("err_title") : t("nf_title")} | Limited Oud`, body, noindex: true });
}
