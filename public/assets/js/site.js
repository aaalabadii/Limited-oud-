// Limited Oud — تفاعل الموقع (سلة، نماذج، قائمة الجوال، البحث)
(function () {
  "use strict";
  var root = document.documentElement;
  root.classList.add("js");
  var DATA = {};
  try { DATA = JSON.parse(document.getElementById("lo-data").textContent); } catch (e) {}
  var S = DATA.strings || {};
  var COUNTRY = DATA.country === "KW" ? "KW" : "QA";
  var CART_KEY = "lo_cart_v2";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var tr = function (k, vars) { var s = S[k] || k; if (vars) for (var v in vars) s = s.split("{" + v + "}").join(vars[v]); return s; };

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function money(n) {
    var d = COUNTRY === "KW" ? 3 : 2;
    var v = Math.round(Number(n) * Math.pow(10, d)) / Math.pow(10, d);
    var txt = Number.isInteger(v) ? String(v) : v.toFixed(d).replace(/0+$/, "").replace(/\.$/, "");
    var cur = S["currency_" + COUNTRY];
    return DATA.lang === "en" ? cur + " " + txt : txt + " " + cur;
  }
  function icon(id, cls) { return '<svg class="' + (cls || "ic") + '" aria-hidden="true"><use href="#i-' + id + '"/></svg>'; }

  /* ---------------- الإشعار ---------------- */
  var toastTimer;
  function toast(msg, opts) {
    opts = opts || {};
    var el = $("[data-toast]");
    if (!el) return;
    el.className = "toast" + (opts.error ? " err" : "");
    el.innerHTML = '<span style="display:flex;gap:10px;align-items:center">' + (opts.error ? "" : icon("check")) + esc(msg) + "</span>" +
      (opts.link ? '<a href="' + opts.link[1] + '">' + esc(opts.link[0]) + "</a>" : "");
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, opts.ms || 3600);
  }

  /* ---------------- السلة (تخزين محلي: رقم الحجم + الكمية فقط) ---------------- */
  function readCart() {
    try { var c = JSON.parse(localStorage.getItem(CART_KEY)); return Array.isArray(c) ? c.filter(function (i) { return i && i.size_id > 0 && i.qty > 0; }) : []; }
    catch (e) { return []; }
  }
  function writeCart(c) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(c)); } catch (e) {}
    updateBadge();
  }
  function cartCount() { return readCart().reduce(function (n, i) { return n + i.qty; }, 0); }
  function updateBadge(bump) {
    var n = cartCount();
    $$("[data-cart-count]").forEach(function (b) {
      b.textContent = n > 99 ? "99+" : n;
      b.hidden = n === 0;
      if (bump && n) { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); }
    });
  }
  function addToCart(sizeId, qty) {
    var c = readCart();
    var f = c.find(function (i) { return i.size_id === sizeId; });
    if (f) f.qty = Math.min(20, f.qty + qty); else c.push({ size_id: sizeId, qty: Math.min(20, qty) });
    writeCart(c);
    updateBadge(true);
    toast(tr("added"), { link: [tr("view_cart"), "/cart"] });
  }
  try { localStorage.removeItem("limitedoud_cart_v1"); } catch (e) {}

  function api(path, body) {
    return fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), credentials: "same-origin" })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) { d.__status = r.status; return d; });
      });
  }
  function quote() { return api("/api/cart/quote", { items: readCart(), country: COUNTRY }); }

  /* ---------------- الهيدر، القائمة، البحث ---------------- */
  var hdr = $("[data-hdr]");
  if (hdr) {
    var onScroll = function () { hdr.classList.toggle("is-scrolled", window.scrollY > 8); };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }
  var drawer = $("[data-drawer]");
  var opener = $("[data-drawer-open]");
  function closeDrawer() {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    document.body.classList.remove("no-scroll");
    if (opener) { opener.setAttribute("aria-expanded", "false"); opener.focus(); }
  }
  if (drawer && opener) {
    opener.addEventListener("click", function () {
      drawer.hidden = false;
      document.body.classList.add("no-scroll");
      opener.setAttribute("aria-expanded", "true");
      var first = $(".drawer-nav a", drawer);
      if (first) first.focus();
    });
    $$("[data-drawer-close]", drawer).forEach(function (b) { b.addEventListener("click", closeDrawer); });
  }
  var search = $("[data-search]");
  $$("[data-search-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!search) return;
      search.hidden = !search.hidden;
      if (!search.hidden) $("input", search).focus();
    });
  });
  $$("[data-search-close]").forEach(function (b) { b.addEventListener("click", function () { search.hidden = true; }); });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeDrawer();
    if (search && !search.hidden) search.hidden = true;
    var dlg = $(".country-dlg");
    if (dlg) dlg.remove();
  });

  /* ---------------- إضافة سريعة من بطاقات المنتجات ---------------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-add]");
    if (!b) return;
    e.preventDefault();
    addToCart(parseInt(b.getAttribute("data-size-id"), 10), 1);
    b.classList.add("ok");
    b.innerHTML = icon("check");
    setTimeout(function () { b.classList.remove("ok"); b.innerHTML = icon("plus"); }, 1400);
  });

  /* ---------------- صفحة المنتج ---------------- */
  var buy = $("[data-buy]");
  if (buy) {
    var priceEl = $("[data-price]", buy);
    var qtyInput = $('input[name="qty"]', buy);
    $$('input[name="size"]', buy).forEach(function (r) {
      r.addEventListener("change", function () { priceEl.textContent = r.getAttribute("data-price-text"); });
    });
    bindQty($("[data-qty]", buy), qtyInput);
    buy.addEventListener("submit", function (e) {
      e.preventDefault();
      var sel = $('input[name="size"]:checked', buy);
      if (!sel) return;
      var q = Math.max(1, Math.min(20, parseInt(qtyInput.value, 10) || 1));
      addToCart(parseInt(sel.value, 10), q);
    });
  }
  function bindQty(box, input, onChange) {
    if (!box || !input) return;
    $$("[data-step]", box).forEach(function (b) {
      b.addEventListener("click", function () {
        var v = Math.max(1, Math.min(20, (parseInt(input.value, 10) || 1) + parseInt(b.getAttribute("data-step"), 10)));
        input.value = v;
        if (onChange) onChange(v);
      });
    });
    input.addEventListener("change", function () {
      var v = Math.max(1, Math.min(20, parseInt(input.value, 10) || 1));
      input.value = v;
      if (onChange) onChange(v);
    });
  }

  /* ---------------- المتجر: ترتيب + بحث فوري ---------------- */
  var shopForm = $("[data-shop-form]");
  if (shopForm) {
    var sel = $("[data-autosubmit]", shopForm);
    if (sel) sel.addEventListener("change", function () { shopForm.submit(); });
    var q = $("[data-shop-q]", shopForm);
    var cards = $$(".grid [data-card]");
    var countEl = $("[data-count]");
    var emptyEl = $("[data-empty]");
    var gridEl = $(".grid");
    if (q && cards.length) {
      q.addEventListener("input", function () {
        var needle = q.value.trim().toLowerCase();
        var n = 0;
        cards.forEach(function (c) {
          var show = !needle || c.getAttribute("data-name").indexOf(needle) !== -1;
          c.hidden = !show;
          if (show) n++;
        });
        if (countEl) countEl.textContent = tr("results", { n: n });
        if (emptyEl) emptyEl.hidden = n > 0;
        if (gridEl) gridEl.hidden = n === 0;
      });
    }
  }
  // الروابط القديمة مثل shop.html#perfume
  if (location.pathname === "/shop" && /^#(perfume|musk|oilbrand|oud|gift)$/.test(location.hash)) {
    location.replace("/shop?cat=" + location.hash.slice(1));
  }

  /* ---------------- عرض حالة (تحميل/فارغ/خطأ/جاهز) ---------------- */
  function setState(wrap, state) {
    $$("[data-state]", wrap).forEach(function (el) { el.hidden = el.getAttribute("data-state") !== state; });
  }
  function itemImg(src) {
    var m = String(src || "").match(/^(\/assets\/img\/products\/[a-z0-9-]+)\.webp$/);
    return m ? m[1] + "-sm.webp" : (src || "/assets/img/logo.webp");
  }
  function syncCartFromQuote(qd) {
    // نشيل من السلة أي شي الخادم رفضه (غير متوفر بالدولة أو انحذف)
    if (qd.removed && qd.removed.length) {
      writeCart(readCart().filter(function (i) { return qd.removed.indexOf(i.size_id) === -1; }));
      return true;
    }
    return false;
  }

  /* ---------------- صفحة السلة ---------------- */
  var cartPage = $("[data-cart-page]");
  function renderCart() {
    if (!cartPage) return;
    if (!readCart().length) { setState(cartPage, "empty"); return; }
    setState(cartPage, "loading");
    quote().then(function (d) {
      if (d.__status !== 200) throw new Error();
      var removed = syncCartFromQuote(d);
      var notice = $("[data-cart-notice]", cartPage);
      if (removed) { notice.textContent = tr("cart_removed_items", { c: S["country_" + COUNTRY] }); notice.hidden = false; }
      if (!d.lines.length) { setState(cartPage, "empty"); return; }
      $("[data-cart-list]", cartPage).innerHTML = d.lines.map(function (l) {
        return '<li class="cart-item" data-size="' + l.size_id + '">' +
          '<a href="/products/' + esc(l.slug) + '"><img src="' + esc(itemImg(l.image)) + '" alt="" width="84" height="105" loading="lazy"></a>' +
          '<div><div class="ci-top"><div><a class="ci-name" href="/products/' + esc(l.slug) + '">' + esc(l.name) + "</a>" +
          (l.size ? '<div class="ci-size">' + esc(l.size) + "</div>" : "") + "</div>" +
          '<button class="ci-remove" type="button" data-remove>' + esc(tr("remove")) + "</button></div>" +
          '<div class="ci-bottom"><div class="qty sm" data-qty><button type="button" data-step="-1" aria-label="' + esc(tr("decrease")) + '">' + icon("minus") + "</button>" +
          '<input type="number" min="1" max="20" value="' + l.qty + '" inputmode="numeric" aria-label="qty"><button type="button" data-step="1" aria-label="' + esc(tr("increase")) + '">' + icon("plus") + "</button></div>" +
          '<span class="ci-price">' + money(l.line_total) + "</span></div></div></li>";
      }).join("");
      $$(".cart-item", cartPage).forEach(function (li) {
        var sid = parseInt(li.getAttribute("data-size"), 10);
        bindQty($("[data-qty]", li), $("input", li), debounce(function (v) {
          var c = readCart(); var it = c.find(function (i) { return i.size_id === sid; });
          if (it) { it.qty = v; writeCart(c); renderCart(); }
        }, 350));
        $("[data-remove]", li).addEventListener("click", function () {
          writeCart(readCart().filter(function (i) { return i.size_id !== sid; }));
          renderCart();
        });
      });
      fillSums(cartPage, d);
      setState(cartPage, "ready");
    }).catch(function () { setState(cartPage, "error"); });
  }
  function fillSums(wrap, d) {
    var set = function (k, v) { var el = $('[data-sum="' + k + '"]', wrap); if (el) el.textContent = v; };
    set("subtotal", money(d.subtotal));
    set("shipping", d.shipping > 0 ? money(d.shipping) : tr("free"));
    set("total", money(d.total));
  }
  function debounce(fn, ms) { var t; return function (v) { clearTimeout(t); t = setTimeout(function () { fn(v); }, ms); }; }
  if (cartPage) {
    renderCart();
    $$("[data-retry]", cartPage).forEach(function (b) { b.addEventListener("click", renderCart); });
  }

  /* ---------------- إتمام الطلب ---------------- */
  var co = $("[data-checkout]");
  var lastQuote = null;
  function loadCheckout() {
    if (!co) return;
    if (!readCart().length) { setState(co, "empty"); return; }
    setState(co, "loading");
    return quote().then(function (d) {
      if (d.__status !== 200) throw new Error();
      syncCartFromQuote(d);
      if (!d.lines.length) { setState(co, "empty"); return; }
      lastQuote = d;
      $("[data-co-summary]", co).innerHTML = "<h2>" + esc(tr("cart_title")) + "</h2>" + d.lines.map(function (l) {
        return '<div class="sum-item"><img src="' + esc(itemImg(l.image)) + '" alt="" width="52" height="64" loading="lazy"><span>' + esc(l.name) +
          "<small>" + esc(l.size) + " × " + l.qty + "</small></span><strong>" + money(l.line_total) + "</strong></div>";
      }).join("") +
        '<div class="sum-row"><span>' + esc(tr("subtotal")) + "</span><span>" + money(d.subtotal) + "</span></div>" +
        '<div class="sum-row"><span>' + esc(tr("shipping")) + "</span><span>" + (d.shipping > 0 ? money(d.shipping) : esc(tr("free"))) + "</span></div>" +
        '<div class="sum-row total"><span>' + esc(tr("total")) + "</span><span>" + money(d.total) + "</span></div>";
      setState(co, "ready");
    }).catch(function () { setState(co, "error"); });
  }
  function fieldErrors(form, errs) {
    $$(".field", form).forEach(function (f) { f.classList.remove("has-err"); });
    $$("[data-err]", form).forEach(function (e) { e.textContent = ""; });
    var first = null;
    Object.keys(errs).forEach(function (k) {
      var el = $('[data-err="' + k + '"]', form);
      if (!el) return;
      el.textContent = tr(errs[k]);
      el.parentNode.classList.add("has-err");
      var inp = $('[name="' + k + '"]', form);
      if (inp) inp.setAttribute("aria-invalid", "true");
      if (!first) first = inp;
    });
    if (first) first.focus();
    return Object.keys(errs).length === 0;
  }
  function validateCommon(fd, required) {
    var e = {};
    required.forEach(function (k) { if (!String(fd.get(k) || "").trim()) e[k] = "required"; });
    var phone = String(fd.get("phone") || "").replace(/[^0-9]/g, "");
    if (fd.get("phone") && (phone.length < 7 || phone.length > 15)) e.phone = "err_phone";
    var email = String(fd.get("email") || "").trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "err_email";
    return e;
  }
  if (co) {
    loadCheckout();
    $$("[data-retry]", co).forEach(function (b) { b.addEventListener("click", loadCheckout); });
    var form = $("[data-checkout-form]", co);
    var formErr = $("[data-form-error]", form);
    var btn = $("[data-submit]", form);
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      formErr.hidden = true;
      var fd = new FormData(form);
      var errs = validateCommon(fd, ["name", "phone", "area", "address"]);
      if (String(fd.get("address") || "").trim().length && String(fd.get("address")).trim().length < 5) errs.address = "required";
      if (!fieldErrors(form, errs)) return;
      btn.setAttribute("aria-busy", "true");
      btn.textContent = tr("placing");
      api("/api/orders", {
        country: COUNTRY,
        items: readCart(),
        expected_total: lastQuote ? lastQuote.total : null,
        customer: { name: fd.get("name"), phone: fd.get("phone"), email: fd.get("email"), area: fd.get("area"), address: fd.get("address"), notes: fd.get("notes") }
      }).then(function (d) {
        if (d.__status === 201 && d.redirect) {
          writeCart([]);
          location.href = d.redirect;
          return;
        }
        reset();
        if (d.fields) { fieldErrors(form, d.fields); return; }
        if (d.code === "cart_changed" || d.code === "price_changed") {
          formErr.textContent = tr("cart_removed_items", { c: S["country_" + COUNTRY] });
          formErr.hidden = false;
          loadCheckout();
          return;
        }
        formErr.textContent = d.code === "empty" ? tr("checkout_empty") : tr("err_generic");
        formErr.hidden = false;
      }).catch(function () {
        reset();
        formErr.textContent = tr("err_network");
        formErr.hidden = false;
      });
      function reset() { btn.removeAttribute("aria-busy"); btn.textContent = tr("place_order"); }
    });
  }

  /* ---------------- نموذج التواصل ---------------- */
  var cf = $("[data-contact-form]");
  if (cf) {
    cf.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(cf);
      var errs = validateCommon(fd, ["name", "body"]);
      if (!String(fd.get("phone") || "").trim() && !String(fd.get("email") || "").trim()) errs.phone = "phone_or_email";
      var errBox = $("[data-form-error]", cf), okBox = $("[data-form-ok]", cf);
      errBox.hidden = true; okBox.hidden = true;
      if (!fieldErrors(cf, errs)) return;
      var b = $('button[type="submit"]', cf);
      b.setAttribute("aria-busy", "true"); b.textContent = tr("sending");
      api("/api/messages", { name: fd.get("name"), phone: fd.get("phone"), email: fd.get("email"), body: fd.get("body"), website: fd.get("website") })
        .then(function (d) {
          if (d.__status === 201 || d.ok) { cf.reset(); okBox.hidden = false; okBox.scrollIntoView({ block: "nearest" }); return; }
          if (d.fields) { fieldErrors(cf, d.fields); return; }
          errBox.textContent = tr("err_generic"); errBox.hidden = false;
        })
        .catch(function () { errBox.textContent = tr("err_network"); errBox.hidden = false; })
        .then(function () { b.removeAttribute("aria-busy"); b.textContent = tr("send"); });
    });
  }

  /* ---------------- اختيار الدولة أول زيارة ---------------- */
  (function countryPrompt() {
    if (/(^|;\s*)lo_country=/.test(document.cookie)) return;
    try { if (localStorage.getItem("lo_country_asked")) return; localStorage.setItem("lo_country_asked", "1"); } catch (e) { return; }
    if (/^\/(order|admin)/.test(location.pathname)) return;
    var next = encodeURIComponent(location.pathname + location.search);
    var d = document.createElement("div");
    d.className = "country-dlg";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-label", tr("pick_country"));
    d.innerHTML = '<div class="cd-card"><button class="icon-btn cd-x" type="button" aria-label="' + esc(tr("close")) + '">' + icon("x") + "</button>" +
      "<strong>" + esc(tr("pick_country")) + "</strong><p>" + esc(tr("pick_country_sub")) + "</p>" +
      '<div class="cd-btns"><a class="btn btn-primary" href="/pref?country=QA&next=' + next + '">🇶🇦 ' + esc(S.country_QA) + "</a>" +
      '<a class="btn btn-outline" href="/pref?country=KW&next=' + next + '">🇰🇼 ' + esc(S.country_KW) + "</a></div></div>";
    document.body.appendChild(d);
    $(".cd-x", d).addEventListener("click", function () { d.remove(); });
  })();

  updateBadge();
})();
