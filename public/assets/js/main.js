// Limited Oud — main.js
// ملاحظة: كل محتوى المنتجات مكتوب مباشرة في HTML (ثابت)، وهذا الملف يضيف فقط
// التفاعل: السلة، الفلاتر، الفرز، الأكورديون، وحركات بسيطة عند التمرير.
(function () {
  "use strict";

  var CART_KEY = "limitedoud_cart_v1";
  var COUNTRY_KEY = "limitedoud_country_v1";

  var COUNTRY_INFO = {
    QA: { label: "🇶🇦 قطر | التوصيل داخل قطر", phone: "+974", areas: ["الدوحة", "الريان", "الوكرة", "الخور", "أم صلال", "الشمال", "منطقة أخرى"] },
    KW: { label: "🇰🇼 الكويت | التوصيل داخل الكويت", phone: "+965", areas: ["العاصمة", "حولي", "الفروانية", "مبارك الكبير", "الأحمدي", "الجهراء", "منطقة أخرى"] }
  };

  function getCountry() {
    return localStorage.getItem(COUNTRY_KEY);
  }
  function setCountry(code) {
    localStorage.setItem(COUNTRY_KEY, code);
    renderTopStrip();
    syncCheckoutCountry();
  }
  function renderTopStrip() {
    var el = document.getElementById("topStrip");
    if (!el) return;
    var code = getCountry() || "QA";
    el.textContent = (COUNTRY_INFO[code] || COUNTRY_INFO.QA).label;
  }
  function syncCheckoutCountry() {
    var countrySelect = document.getElementById("checkout-country");
    var areaSelect = document.getElementById("checkout-area");
    var phoneInput = document.querySelector('#checkout-form input[name="phone"]');
    if (!countrySelect) return;
    var code = getCountry() || "QA";
    countrySelect.value = code;
    if (areaSelect) {
      areaSelect.innerHTML = (COUNTRY_INFO[code] || COUNTRY_INFO.QA).areas
        .map(function (a) { return "<option>" + a + "</option>"; }).join("");
    }
    if (phoneInput) {
      phoneInput.placeholder = (COUNTRY_INFO[code] || COUNTRY_INFO.QA).phone;
    }
  }
  function showCountryPrompt() {
    if (getCountry()) return; // سبق واختار الزبون دولته
    var overlay = document.createElement("div");
    overlay.setAttribute("style", "position:fixed;inset:0;background:rgba(3,20,22,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px");
    overlay.innerHTML =
      '<div style="background:#f7f2ea;border-top:2px solid #d4b98a;padding:40px 30px 32px;max-width:380px;width:100%;text-align:center;font-family:inherit;box-shadow:0 30px 80px rgba(0,0,0,.35)"><div style="font-family:\'Cormorant Garamond\',serif;letter-spacing:5px;font-size:12px;color:#a98450;margin-bottom:14px">LIMITED OUD</div>' +
      '<div style="font-family:\'El Messiri\',sans-serif;font-size:24px;color:#062326;margin-bottom:8px">من وين بتتسوقي؟</div>' +
      '<div style="font-size:13.5px;color:#6f685d;margin-bottom:26px;line-height:1.8">عشان نعرضلك الأسعار والتوصيل المناسب</div>' +
      '<button data-country-choice="QA" style="display:block;width:100%;padding:15px;margin-bottom:10px;border:1px solid rgba(6,35,38,.18);background:transparent;color:#062326;font-size:15px;cursor:pointer">🇶🇦 قطر</button>' +
      '<button data-country-choice="KW" style="display:block;width:100%;padding:15px;border:1px solid rgba(6,35,38,.18);background:transparent;color:#062326;font-size:15px;cursor:pointer">🇰🇼 الكويت</button>' +
      "</div>";
    document.body.appendChild(overlay);
    overlay.addEventListener("click", function (e) {
      var choice = e.target.getAttribute("data-country-choice");
      if (choice) {
        setCountry(choice);
        document.body.removeChild(overlay);
      }
    });
  }

  function readCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch (e) { return []; }
  }
  function writeCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
  }
  function updateCartCount() {
    var count = readCart().reduce(function (n, i) { return n + i.qty; }, 0);
    document.querySelectorAll("[data-cart-count]").forEach(function (el) {
      el.textContent = count;
      el.style.display = count > 0 ? "flex" : "none";
    });
  }

  function addToCart(item) {
    var cart = readCart();
    var existing = cart.find(function (i) { return i.slug === item.slug && i.size === item.size; });
    if (existing) { existing.qty += item.qty; }
    else { cart.push(item); }
    writeCart(cart);
    showToast(item.name + " — تمت الإضافة إلى السلة");
  }

  function removeFromCart(slug, size) {
    var cart = readCart().filter(function (i) { return !(i.slug === slug && i.size === size); });
    writeCart(cart);
    renderCartPage();
  }

  function setQty(slug, size, qty) {
    var cart = readCart();
    var item = cart.find(function (i) { return i.slug === slug && i.size === size; });
    if (item) { item.qty = Math.max(1, qty); writeCart(cart); }
    renderCartPage();
  }

  function showToast(msg) {
    var toast = document.getElementById("toast");
    if (!toast) return;
    toast.querySelector("span").textContent = msg;
    toast.classList.add("show");
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 2600);
  }

  function money(n) { return n.toLocaleString("ar-QA") + " ر.ق"; }

  /* ---------------- add-to-cart buttons (shop grid) ---------------- */
  function bindQuickAdd() {
    document.querySelectorAll("[data-quick-add]").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        addToCart({
          slug: btn.dataset.slug,
          name: btn.dataset.name,
          size: btn.dataset.size,
          price: parseFloat(btn.dataset.price),
          qty: 1
        });
      });
    });
  }

  /* ---------------- product page ---------------- */
  function initProductPage() {
    var root = document.querySelector("[data-product-root]");
    if (!root) return;
    var slug = root.dataset.slug, name = root.dataset.name;
    var sizeButtons = root.querySelectorAll(".size-opt");
    var priceEl = root.querySelector("[data-price-display]");
    var qtyEl = root.querySelector("[data-qty]");
    var qty = 1;

    function activeSize() {
      var el = root.querySelector(".size-opt.active");
      return { size: el.dataset.size, price: parseFloat(el.dataset.price) };
    }
    function refreshPrice() {
      priceEl.textContent = money(activeSize().price);
      if (window.LO_I18N) window.LO_I18N.apply();
    }
    sizeButtons.forEach(function (b) {
      b.addEventListener("click", function () {
        sizeButtons.forEach(function (x) { x.classList.remove("active"); });
        b.classList.add("active");
        refreshPrice();
      });
    });
    root.querySelectorAll("[data-qty-minus]").forEach(function (b) {
      b.addEventListener("click", function () { qty = Math.max(1, qty - 1); qtyEl.textContent = qty; });
    });
    root.querySelectorAll("[data-qty-plus]").forEach(function (b) {
      b.addEventListener("click", function () { qty = qty + 1; qtyEl.textContent = qty; });
    });
    root.querySelectorAll("[data-add-to-cart]").forEach(function (b) {
      b.addEventListener("click", function () {
        var s = activeSize();
        addToCart({ slug: slug, name: name, size: s.size, price: s.price, qty: qty });
      });
    });
  }

  /* ---------------- cart page ---------------- */
  function renderCartPage() {
    var body = document.querySelector("[data-cart-body]");
    if (!body) return;
    var cart = readCart();
    var emptyEl = document.querySelector("[data-cart-empty]");
    var tableWrap = document.querySelector("[data-cart-table-wrap]");
    if (!cart.length) {
      if (emptyEl) emptyEl.style.display = "block";
      if (tableWrap) tableWrap.style.display = "none";
      updateSummary(0);
      return;
    }
    if (emptyEl) emptyEl.style.display = "none";
    if (tableWrap) tableWrap.style.display = "block";
    body.innerHTML = "";
    var subtotal = 0;
    cart.forEach(function (item) {
      subtotal += item.price * item.qty;
      var tr = document.createElement("tr");
      tr.className = "cart-row";
      tr.innerHTML =
        '<td><div class="cart-prod"><div class="cart-thumb">' +
        '<svg viewBox="0 0 64 64" stroke-width="1.4"><rect x="24" y="10" width="16" height="9" rx="1.5"/>' +
        '<path d="M27 19h10l3 6v25a3 3 0 0 1-3 3H27a3 3 0 0 1-3-3V25l3-6z"/></svg></div>' +
        '<div><div class="cart-name">' + item.name + '</div><div class="cart-size">' + item.size + '</div></div></div></td>' +
        '<td><div class="qty-box"><button data-dec>-</button><span>' + item.qty + '</span><button data-inc>+</button></div></td>' +
        '<td>' + money(item.price) + '</td>' +
        '<td>' + money(item.price * item.qty) + '</td>' +
        '<td><button class="remove-btn" data-remove>إزالة</button></td>';
      tr.querySelector("[data-inc]").addEventListener("click", function () { setQty(item.slug, item.size, item.qty + 1); });
      tr.querySelector("[data-dec]").addEventListener("click", function () { setQty(item.slug, item.size, item.qty - 1); });
      tr.querySelector("[data-remove]").addEventListener("click", function () { removeFromCart(item.slug, item.size); });
      body.appendChild(tr);
    });
    updateSummary(subtotal);
  }

  function updateSummary(subtotal) {
    var subEl = document.querySelector("[data-subtotal]");
    var shipEl = document.querySelector("[data-shipping]");
    var totEl = document.querySelector("[data-total]");
    if (!subEl) return;
    var shipping = subtotal > 0 ? 0 : 0; // شحن مجاني داخل قطر
    subEl.textContent = money(subtotal);
    shipEl.textContent = subtotal > 0 ? "مجاني" : "—";
    totEl.textContent = money(subtotal + shipping);
    var checkoutBtn = document.querySelector("[data-go-checkout]");
    if (checkoutBtn) checkoutBtn.toggleAttribute("disabled", subtotal <= 0);
    if (window.LO_I18N) window.LO_I18N.apply();
  }

  /* ---------------- checkout summary ---------------- */
  function renderCheckoutSummary() {
    var wrap = document.querySelector("[data-checkout-summary]");
    if (!wrap) return;
    var cart = readCart();
    var subtotal = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    wrap.innerHTML = cart.map(function (i) {
      return '<div class="sum-row"><span>' + i.name + ' (' + i.size + ') × ' + i.qty + '</span><span>' + money(i.price * i.qty) + '</span></div>';
    }).join("") +
      '<div class="sum-row"><span>الشحن داخل قطر</span><span>مجاني</span></div>' +
      '<div class="sum-row total"><span>الإجمالي</span><span>' + money(subtotal) + '</span></div>';
    if (window.LO_I18N) window.LO_I18N.apply();
  }

  /* ---------------- shop filters + sort ---------------- */
  function initShopFilters() {
    var grid = document.querySelector("[data-shop-grid]");
    if (!grid) return;
    var cards = Array.prototype.slice.call(grid.querySelectorAll("[data-card]"));
    var chips = document.querySelectorAll("[data-filter]");
    var sortSelect = document.querySelector("[data-sort]");
    var emptyMsg = document.querySelector("[data-empty]");
    var active = "all";

    function apply() {
      var visible = 0;
      cards.forEach(function (c) {
        var show = active === "all" || c.dataset.cat === active;
        c.style.display = show ? "" : "none";
        if (show) visible++;
      });
      if (emptyMsg) emptyMsg.style.display = visible ? "none" : "block";
    }
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) { c.classList.remove("active"); });
        chip.classList.add("active");
        active = chip.dataset.filter;
        apply();
      });
    });
    if (sortSelect) {
      sortSelect.addEventListener("change", function () {
        var val = sortSelect.value;
        var sorted = cards.slice().sort(function (a, b) {
          var pa = parseFloat(a.dataset.price), pb = parseFloat(b.dataset.price);
          if (val === "price-asc") return pa - pb;
          if (val === "price-desc") return pb - pa;
          if (val === "newest") return parseInt(b.dataset.idx) - parseInt(a.dataset.idx);
          return 0;
        });
        sorted.forEach(function (c) { grid.appendChild(c); });
      });
    }
    apply();
  }

  /* ---------------- faq / accordion ---------------- */
  function initToggleGroups(selector, headSelector) {
    document.querySelectorAll(selector).forEach(function (item) {
      var head = item.querySelector(headSelector);
      if (!head) return;
      head.addEventListener("click", function () {
        var wasOpen = item.classList.contains("open");
        item.parentElement.querySelectorAll(selector).forEach(function (i) { i.classList.remove("open"); });
        if (!wasOpen) item.classList.add("open");
      });
    });
  }

  /* ---------------- header scroll + mobile nav ---------------- */
  function initHeader() {
    var header = document.querySelector(".site-header");
    if (header) {
      window.addEventListener("scroll", function () {
        header.classList.toggle("scrolled", window.scrollY > 10);
      });
    }
    var toggle = document.querySelector(".nav-toggle");
    var nav = document.querySelector(".main-nav");
    if (toggle && nav) {
      toggle.addEventListener("click", function () { nav.classList.toggle("open"); });
      nav.querySelectorAll("a").forEach(function (a) {
        a.addEventListener("click", function () { nav.classList.remove("open"); });
      });
    }
  }

  /* ---------------- reveal on scroll (simple, no elaborate detail) ---------------- */
  function initReveal() {
    var els = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || !els.length) {
      els.forEach(function (el) { el.classList.add("in"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* ---------------- checkout submission ----------------
     جاهز للربط بـ API حقيقي: إذا كان LO_CONFIG.API_BASE_URL معبّأ، يُرسل
     الطلب فعليًا للخادم، وإذا رجع رابط بوابة دفع (checkout_url أو payment_url)
     يحوّل المستخدم إليه مباشرة. بدون API_BASE_URL، يعمل بوضع تجريبي محلي
     فقط (بدون أي استدعاء شبكة) حتى لا يتعطل الموقع قبل ربط الاستضافة. */
  function getConfig() {
    return (window.LO_CONFIG || { API_BASE_URL: "", ENDPOINTS: {}, CURRENCY: "QAR", COUNTRY: "QA" });
  }

  function buildOrderPayload(form) {
    var cart = readCart();
    var data = new FormData(form);
    return {
      customer: {
        name: data.get("name") || "",
        phone: data.get("phone") || "",
        email: data.get("email") || "",
        country: data.get("country") || "QA",
        area: data.get("area") || "",
        address: data.get("address") || "",
        notes: data.get("notes") || ""
      },
      items: cart.map(function (i) {
        return { slug: i.slug, name: i.name, size: i.size, price: i.price, qty: i.qty };
      }),
      currency: getConfig().CURRENCY || "QAR",
      subtotal: cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0),
      shipping: 0
    };
  }

  function submitOrder(form) {
    var cfg = getConfig();
    var submitBtn = form.querySelector('button[type="submit"]');
    var payload = buildOrderPayload(form);

    function onSuccess() {
      localStorage.removeItem(CART_KEY);
      updateCartCount();
      form.style.display = "none";
      var successEl = document.getElementById("order-success");
      if (successEl) successEl.style.display = "block";
    }

    // بدون API حقيقي بعد (وضع محلي/تجريبي) — لا يوجد استدعاء شبكة
    if (!cfg.API_BASE_URL) {
      onSuccess();
      return;
    }

    if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = "جاري إرسال الطلب..."; }

    fetch(cfg.API_BASE_URL + (cfg.ENDPOINTS.CREATE_ORDER || "/api/orders"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        // إذا أرجع الخادم رابط بوابة دفع (بعد ربط نظام الدفع)، حوّل المستخدم إليه
        if (data && data.error) {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "تأكيد الطلب"; }
          showToast(data.error);
          return;
        }
        try {
          sessionStorage.setItem("lo_last_order", JSON.stringify({
            id: data.order_id || "", items: payload.items, customer: payload.customer,
            currency: (payload.customer.country === "KW") ? "د.ك" : "ر.ق"
          }));
        } catch (e) {}
        var payUrl = data.checkout_url || data.payment_url;
        if (payUrl) { window.location.href = payUrl; return; }
        onSuccess();
      })
      .catch(function () {
        if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = "تأكيد الطلب"; }
        showToast("تعذّر إرسال الطلب، حاول مرة أخرى");
      });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderTopStrip();
    showCountryPrompt();
    syncCheckoutCountry();
    var checkoutCountrySelect = document.getElementById("checkout-country");
    if (checkoutCountrySelect) {
      checkoutCountrySelect.addEventListener("change", function () {
        setCountry(checkoutCountrySelect.value);
      });
    }
    initHeader();
    initReveal();
    bindQuickAdd();
    initProductPage();
    renderCartPage();
    renderCheckoutSummary();
    initShopFilters();
    initToggleGroups(".faq-item", ".faq-q");
    initToggleGroups(".accordion-item", ".accordion-h");
    updateCartCount();

    var checkoutForm = document.getElementById("checkout-form");
    if (checkoutForm) {
      checkoutForm.addEventListener("submit", function (e) {
        e.preventDefault();
        submitOrder(checkoutForm);
      });
    }
  });

  /* =========================================================================
     إضافة: توفّر/أسعار فرع الكويت 🇰🇼 (إضافية بالكامل — لا تُعدّل أي منطق
     أو دالة موجودة أعلاه، فقط تُضيف تصفية وعرض سعر إضافي فوق نفس نظام
     اختيار الدولة الحالي عبر getCountry()) */
  var KW_PRICES = window.LO_KW || {
    "oud-vietnami-zawaya-double-super": 10,
    "char-vietnami-double-super": 15,
    "trad-taylandi-triple-super": 25,
    "oud-hindi-mori-super": 12,
    "hindi-char-vvip": 13,
    "dohn-oud-laosi": 15,
    "musk-althahab": 15,
    "misk-almasaa": 15
  };

  (function injectKwStyle() {
    var style = document.createElement("style");
    style.textContent = ".lo-kw-hidden{display:none !important}.lo-kw-note{margin-top:14px;padding:12px 14px;border-radius:10px;background:#fbeeee;color:#8a3b3b;font-size:13px;line-height:1.8}";
    document.head.appendChild(style);
  })();

  function kwMoney(n) { return n.toLocaleString("ar-KW") + " د.ك"; }

  function applyCountryCatalog() {
    var code = getCountry() || "QA";
    document.querySelectorAll("[data-card][data-slug], .card[data-card]").forEach(function (card) {
      var slug = card.getAttribute("data-slug") || (card.querySelector("[data-slug]") && card.querySelector("[data-slug]").getAttribute("data-slug"));
      if (!slug) return;
      var priceEl = card.querySelector(".price");
      var addBtn = card.querySelector("[data-quick-add]");
      if (!card.dataset.qaPrice) {
        card.dataset.qaPrice = card.dataset.price || "";
        if (priceEl) card.dataset.qaPriceHtml = priceEl.innerHTML;
        if (addBtn) card.dataset.qaBtnPrice = addBtn.dataset.price || "";
      }
      if (code === "KW") {
        if (KW_PRICES.hasOwnProperty(slug)) {
          card.classList.remove("lo-kw-hidden");
          var kwVal = KW_PRICES[slug];
          card.dataset.price = String(kwVal);
          if (priceEl) priceEl.innerHTML = kwMoney(kwVal) + " <small>ابتداءً من</small>";
          if (addBtn) addBtn.dataset.price = addBtn.dataset.priceKw || String(kwVal);
        } else {
          card.classList.add("lo-kw-hidden");
        }
      } else {
        card.classList.remove("lo-kw-hidden");
        card.dataset.price = card.dataset.qaPrice;
        if (priceEl && card.dataset.qaPriceHtml) priceEl.innerHTML = card.dataset.qaPriceHtml;
        if (addBtn) addBtn.dataset.price = card.dataset.qaBtnPrice;
      }
    });
  }

  function applyCountryProductPage() {
    var root = document.querySelector("[data-product-root]");
    if (!root) return;
    var slug = root.getAttribute("data-slug");
    var code = getCountry() || "QA";
    var priceDisplay = root.querySelector("[data-price-display]");
    var sizeOptions = root.querySelectorAll(".size-opt");
    var addToCartBtn = root.querySelector("[data-add-to-cart]");
    var qtyRow = root.querySelector(".qty-row");
    var existingNote = root.querySelector(".lo-kw-note");

    if (!root.dataset.qaBackedUp) {
      root.dataset.qaBackedUp = "1";
      sizeOptions.forEach(function (opt, i) {
        opt.dataset.qaPrice = opt.dataset.price;
      });
    }

    if (code === "KW" && !KW_PRICES.hasOwnProperty(slug)) {
      sizeOptions.forEach(function (opt) { opt.style.display = "none"; });
      if (addToCartBtn) addToCartBtn.style.display = "none";
      if (qtyRow) qtyRow.style.display = "none";
      if (priceDisplay) priceDisplay.textContent = "غير متوفر حاليًا";
      if (!existingNote) {
        var note = document.createElement("div");
        note.className = "lo-kw-note";
        note.textContent = "هذا المنتج غير متوفر حاليًا للتوصيل داخل الكويت — تواصل معنا لمعرفة البدائل المتاحة.";
        root.querySelector(".product-info").appendChild(note);
      }
      return;
    }

    if (existingNote) existingNote.remove();
    sizeOptions.forEach(function (opt) { opt.style.display = ""; });
    if (addToCartBtn) addToCartBtn.style.display = "";
    if (qtyRow) qtyRow.style.display = "";

    if (code === "KW" && KW_PRICES.hasOwnProperty(slug)) {
      var kwVal = KW_PRICES[slug];
      var perSize = Array.prototype.some.call(sizeOptions, function (o) { return o.hasAttribute("data-price-kw"); });
      sizeOptions.forEach(function (opt) {
        if (perSize && !opt.dataset.priceKw) { opt.style.display = "none"; opt.classList.remove("active"); return; }
        opt.dataset.price = perSize ? opt.dataset.priceKw : String(kwVal);
      });
      var actKw = root.querySelector(".size-opt.active");
      if (!actKw) { actKw = Array.prototype.find.call(sizeOptions, function (o) { return o.style.display !== "none"; }); if (actKw) actKw.classList.add("active"); }
      if (priceDisplay) priceDisplay.textContent = kwMoney(actKw ? parseFloat(actKw.dataset.price) : kwVal);
    } else {
      sizeOptions.forEach(function (opt) { opt.dataset.price = opt.dataset.qaPrice; });
      var activeOpt = root.querySelector(".size-opt.active") || sizeOptions[0];
      if (priceDisplay && activeOpt) priceDisplay.textContent = activeOpt.dataset.price + " ر.ق";
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    applyCountryCatalog();
    applyCountryProductPage();
  });
  document.addEventListener("click", function (e) {
    var choiceBtn = e.target.closest && e.target.closest("[data-country-choice]");
    if (choiceBtn) {
      setTimeout(function () {
        applyCountryCatalog();
        applyCountryProductPage();
      }, 0);
    }
  });
  (function () {
    var checkoutCountrySelect = document.getElementById("checkout-country");
    if (checkoutCountrySelect) {
      checkoutCountrySelect.addEventListener("change", function () {
        setTimeout(function () {
          applyCountryCatalog();
          applyCountryProductPage();
        }, 0);
      });
    }
  })();

  /* =========================================================================
     إضافة: العملة والشحن بالسلة/الدفع تبع سعر الكويت بكل مكان (يستبدل نسخة
     money/updateSummary/renderCartPage/renderCheckoutSummary الأصلية بنسخة
     تحترم الدولة المختارة — نفس الأسماء، آخر تعريف بالملف هو الفعّال، فما
     فيه أي كود قديم انحذف، بس صار في نسخة أحدث تُستعمل). */
  function money(n) {
    if ((getCountry() || "QA") === "KW") return kwMoney(n);
    return n.toLocaleString("ar-QA") + " ر.ق";
  }

  function renderCartPage() {
    var body = document.querySelector("[data-cart-body]");
    if (!body) return;
    var cart = readCart();
    var emptyEl = document.querySelector("[data-cart-empty]");
    var tableWrap = document.querySelector("[data-cart-table-wrap]");
    if (!cart.length) {
      if (emptyEl) emptyEl.style.display = "block";
      if (tableWrap) tableWrap.style.display = "none";
      updateSummary(0);
      return;
    }
    if (emptyEl) emptyEl.style.display = "none";
    if (tableWrap) tableWrap.style.display = "block";
    body.innerHTML = "";
    var subtotal = 0;
    cart.forEach(function (item) {
      subtotal += item.price * item.qty;
      var tr = document.createElement("tr");
      tr.className = "cart-row";
      tr.innerHTML =
        '<td><div class="cart-prod"><div class="cart-thumb">' +
        '<svg viewBox="0 0 64 64" stroke-width="1.4"><rect x="24" y="10" width="16" height="9" rx="1.5"/>' +
        '<path d="M27 19h10l3 6v25a3 3 0 0 1-3 3H27a3 3 0 0 1-3-3V25l3-6z"/></svg></div>' +
        '<div><div class="cart-name">' + item.name + '</div><div class="cart-size">' + item.size + '</div></div></div></td>' +
        '<td><div class="qty-box"><button data-dec>-</button><span>' + item.qty + '</span><button data-inc>+</button></div></td>' +
        '<td>' + money(item.price) + '</td>' +
        '<td>' + money(item.price * item.qty) + '</td>' +
        '<td><button class="remove-btn" data-remove>إزالة</button></td>';
      tr.querySelector("[data-inc]").addEventListener("click", function () { setQty(item.slug, item.size, item.qty + 1); });
      tr.querySelector("[data-dec]").addEventListener("click", function () { setQty(item.slug, item.size, item.qty - 1); });
      tr.querySelector("[data-remove]").addEventListener("click", function () { removeFromCart(item.slug, item.size); });
      body.appendChild(tr);
    });
    updateSummary(subtotal);
  }

  function updateSummary(subtotal) {
    var subEl = document.querySelector("[data-subtotal]");
    var shipEl = document.querySelector("[data-shipping]");
    var totEl = document.querySelector("[data-total]");
    if (!subEl) return;
    var shipping = subtotal > 0 ? 0 : 0; // شحن مجاني داخل قطر والكويت
    subEl.textContent = money(subtotal);
    shipEl.textContent = subtotal > 0 ? "مجاني" : "—";
    totEl.textContent = money(subtotal + shipping);
    var checkoutBtn = document.querySelector("[data-go-checkout]");
    if (checkoutBtn) checkoutBtn.toggleAttribute("disabled", subtotal <= 0);
    if (window.LO_I18N) window.LO_I18N.apply();
  }

  function renderCheckoutSummary() {
    var wrap = document.querySelector("[data-checkout-summary]");
    if (!wrap) return;
    var cart = readCart();
    var subtotal = cart.reduce(function (s, i) { return s + i.price * i.qty; }, 0);
    var shipLabel = (getCountry() || "QA") === "KW" ? "الشحن داخل الكويت" : "الشحن داخل قطر";
    wrap.innerHTML = cart.map(function (i) {
      return '<div class="sum-row"><span>' + i.name + ' (' + i.size + ') × ' + i.qty + '</span><span>' + money(i.price * i.qty) + '</span></div>';
    }).join("") +
      '<div class="sum-row"><span>' + shipLabel + '</span><span>مجاني</span></div>' +
      '<div class="sum-row total"><span>الإجمالي</span><span>' + money(subtotal) + '</span></div>';
    if (window.LO_I18N) window.LO_I18N.apply();
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderCartPage();
    renderCheckoutSummary();
  });
  document.addEventListener("click", function (e) {
    var choiceBtn2 = e.target.closest && e.target.closest("[data-country-choice]");
    if (choiceBtn2) {
      setTimeout(function () {
        renderCartPage();
        renderCheckoutSummary();
      }, 0);
    }
  });
  (function () {
    var checkoutCountrySelect2 = document.getElementById("checkout-country");
    if (checkoutCountrySelect2) {
      checkoutCountrySelect2.addEventListener("change", function () {
        setTimeout(function () {
          renderCartPage();
          renderCheckoutSummary();
        }, 0);
      });
    }
  })();

  /* إضافة: نص "شحن داخل قطر/الكويت" بصفحة المنتج يتبع الدولة المختارة */
  function applyCountryShipNote() {
    var note = document.querySelector(".ship-note");
    if (!note) return;
    var code = getCountry() || "QA";
    var label = code === "KW" ? " شحن داخل الكويت — 🇰🇼" : " شحن داخل قطر — 🇶🇦";
    for (var i = note.childNodes.length - 1; i >= 0; i--) {
      if (note.childNodes[i].nodeType === 3) { note.childNodes[i].nodeValue = label; return; }
    }
    note.appendChild(document.createTextNode(label));
  }
  document.addEventListener("DOMContentLoaded", applyCountryShipNote);
  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-country-choice]")) {
      setTimeout(applyCountryShipNote, 0);
    }
  });
  (function () {
    var sel = document.getElementById("checkout-country");
    if (sel) sel.addEventListener("change", function () { setTimeout(applyCountryShipNote, 0); });
  })();

  /* إضافة: الرجوع من صفحة الدفع (ماي فاتورة) */
  document.addEventListener("DOMContentLoaded", function () {
    var q = new URLSearchParams(location.search);
    var st = q.get("status");
    var form = document.getElementById("checkout-form");
    if (!st || !form) return;
    if (st === "success") {
      localStorage.removeItem(CART_KEY);
      updateCartCount();
      form.style.display = "none";
      var ok = document.getElementById("order-success");
      if (ok) ok.style.display = "block";
    } else {
      showToast("ما تمت عملية الدفع، جرّب مرة ثانية أو تواصل معنا");
    }
  });
})();
