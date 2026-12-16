// Limited Oud — ux.js
// تحسينات تجربة المستخدم (إضافية فقط، ما بتغيّر منطق main.js):
// 1) زر واتساب عائم  2) شريط "أضف إلى السلة" ثابت على الجوال
// 3) دليل الأحجام (التولة)  4) إرسال تفاصيل الطلب للمتجر على واتساب بعد الطلب
(function () {
  "use strict";
  var WA = "97460010506";
  var isEn = function () { return document.documentElement.getAttribute("lang") === "en"; };
  var t = function (ar, en) { return isEn() ? en : ar; };

  var css = document.createElement("style");
  css.textContent =
    ".lo-wa{position:fixed;bottom:22px;inset-inline-start:22px;z-index:120;width:52px;height:52px;border-radius:50%;background:#062326;color:#d4b98a;display:flex;align-items:center;justify-content:center;box-shadow:0 12px 30px rgba(3,20,22,.35);border:1px solid rgba(212,185,138,.45);transition:transform .35s cubic-bezier(.22,.61,.36,1),bottom .35s}" +
    ".lo-wa.away{transform:translateY(140%)}" +
    ".lo-wa:hover{transform:translateY(-3px) scale(1.04)}.lo-wa svg{width:26px;height:26px;fill:currentColor;stroke:none}" +
    "body.lo-has-bar .lo-wa{bottom:92px}" +
    ".lo-bar{position:fixed;left:0;right:0;bottom:0;z-index:110;background:rgba(247,242,234,.97);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-top:1px solid rgba(6,35,38,.12);padding:10px 16px calc(10px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:12px;transform:translateY(110%);transition:transform .4s cubic-bezier(.22,.61,.36,1)}" +
    ".lo-bar.show{transform:none}.lo-bar-info{flex:1;min-width:0}.lo-bar-name{font-family:var(--font-display);font-size:15px;color:#062326;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lo-bar-price{font-size:13px;color:#6f685d}" +
    ".lo-bar .btn{padding:13px 22px;font-size:13px;white-space:nowrap}" +
    "@media(min-width:901px){.lo-bar{display:none}body.lo-has-bar .lo-wa{bottom:22px}}" +
    ".lo-size-guide{font-size:12px;color:#6f685d;margin:-18px 0 26px;line-height:1.8}" +
    ".lo-order-wa{margin-top:26px;display:flex;flex-direction:column;align-items:center;gap:10px}.lo-order-wa small{color:#6f685d;font-size:12.5px}" +
    ".lo-order-id{display:inline-block;margin-top:6px;padding:6px 14px;border:1px dashed #a98450;color:#062326;font-size:13px;letter-spacing:.5px}";
  document.head.appendChild(css);

  var WA_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.85 9.85 0 0 0 12.04 2zm5.8 14.03c-.24.68-1.42 1.31-1.96 1.36-.5.05-.97.23-3.27-.68-2.77-1.09-4.52-3.93-4.66-4.11-.13-.18-1.11-1.48-1.11-2.82 0-1.34.7-2 .95-2.27.24-.27.53-.34.71-.34l.51.01c.16 0 .38-.06.6.46.24.55.79 1.89.86 2.03.07.14.11.3.02.48-.09.18-.14.3-.27.46-.14.16-.29.36-.41.48-.14.14-.28.29-.12.56.16.27.71 1.17 1.52 1.9 1.05.93 1.93 1.22 2.2 1.36.27.14.43.11.59-.07.16-.18.68-.79.86-1.06.18-.27.36-.23.61-.14.25.09 1.59.75 1.86.89.27.14.45.2.52.32.07.11.07.66-.17 1.34z"/></svg>';

  function waLink(text) { return "https://wa.me/" + WA + (text ? "?text=" + encodeURIComponent(text) : ""); }

  /* 1) زر واتساب عائم (مش بصفحة السلة/الدفع عشان ما يغطي الأزرار) */
  function floatingWa() {
    if (/\/(cart|checkout)\.html$/.test(location.pathname) || location.pathname.indexOf("/admin") === 0) return;
    var a = document.createElement("a");
    a.className = "lo-wa"; a.href = waLink(""); a.target = "_blank"; a.rel = "noopener";
    a.setAttribute("aria-label", "واتساب"); a.innerHTML = WA_ICON;
    document.body.appendChild(a);
    // يختفي وانت نازل بالصفحة ويرجع لما تطلع (عشان ما يغطي الأسعار)
    var last = window.scrollY;
    window.addEventListener("scroll", function () {
      var y = window.scrollY;
      if (Math.abs(y - last) < 8) return;
      a.classList.toggle("away", y > last && y > 200);
      last = y;
    }, { passive: true });
  }

  /* 2) شريط ثابت لإضافة المنتج للسلة على الجوال */
  function stickyBar() {
    var root = document.querySelector("[data-product-root]");
    var addBtn = root && root.querySelector("[data-add-to-cart]");
    if (!root || !addBtn || !("IntersectionObserver" in window)) return;
    var priceEl = root.querySelector("[data-price-display]");
    var bar = document.createElement("div");
    bar.className = "lo-bar";
    bar.innerHTML = '<div class="lo-bar-info"><div class="lo-bar-name"></div><div class="lo-bar-price"></div></div><button class="btn" type="button"></button>';
    bar.querySelector(".lo-bar-name").textContent = (root.querySelector("h1") || {}).textContent || "";
    var barBtn = bar.querySelector("button");
    barBtn.addEventListener("click", function () { addBtn.click(); });
    document.body.appendChild(bar);
    function sync() {
      bar.querySelector(".lo-bar-price").textContent = priceEl ? priceEl.textContent : "";
      barBtn.textContent = addBtn.textContent.trim() || t("أضف إلى السلة", "Add to cart");
      var hidden = addBtn.offsetParent === null; // مش متوفر بالكويت
      barBtn.style.display = hidden ? "none" : "";
    }
    sync();
    root.addEventListener("click", function () { setTimeout(sync, 0); });
    new IntersectionObserver(function (es) {
      var off = !es[0].isIntersecting && es[0].boundingClientRect.top < 0;
      sync();
      bar.classList.toggle("show", off && barBtn.style.display !== "none");
      document.body.classList.toggle("lo-has-bar", bar.classList.contains("show"));
    }).observe(addBtn);
  }

  /* 3) دليل الأحجام: التولة وحدة وزن خليجية = 11.66 غرام تقريبًا */
  function sizeGuide() {
    var opts = document.querySelector("[data-product-root] .size-options");
    if (!opts || opts.style.display === "none" || opts.textContent.indexOf("تول") === -1) return;
    var p = document.createElement("p");
    p.className = "lo-size-guide";
    p.textContent = t("التولة الواحدة ≈ 11.66 غرام", "1 tola ≈ 11.66 g");
    opts.parentNode.insertBefore(p, opts.nextSibling);
  }

  /* 4) بعد الطلب: زر يبعت تفاصيل الطلب للمتجر على واتساب */
  function orderWhatsApp() {
    var ok = document.getElementById("order-success");
    if (!ok) return;
    function inject() {
      if (ok.style.display === "none" || ok.querySelector(".lo-order-wa")) return;
      var o = null;
      try { o = JSON.parse(sessionStorage.getItem("lo_last_order") || "null"); } catch (e) {}
      var qid = new URLSearchParams(location.search).get("order");
      if (!o && !qid) return;
      o = o || { id: qid, items: [], customer: {} };
      if (qid) o.id = qid;
      var lines = ["طلب جديد من موقع Limited Oud"];
      if (o.id) lines.push("رقم الطلب: " + o.id);
      (o.items || []).forEach(function (i) {
        lines.push("• " + i.name + (i.size ? " (" + i.size + ")" : "") + " × " + i.qty);
      });
      var c = o.customer || {};
      if (c.name) lines.push("الاسم: " + c.name);
      if (c.phone) lines.push("الهاتف: " + c.phone);
      if (c.area) lines.push("المنطقة: " + c.area);
      var box = document.createElement("div");
      box.className = "lo-order-wa";
      box.innerHTML = (o.id ? '<span class="lo-order-id"></span>' : "") +
        '<a class="btn gold" target="_blank" rel="noopener"></a><small></small>';
      if (o.id) box.querySelector(".lo-order-id").textContent = t("رقم الطلب: ", "Order #: ") + o.id;
      var a = box.querySelector("a");
      a.href = waLink(lines.join("\n"));
      a.innerHTML = WA_ICON.replace("<svg", '<svg style="fill:currentColor;stroke:none"') + "<span></span>";
      a.querySelector("span").textContent = t("أكّد طلبك على واتساب", "Confirm on WhatsApp");
      box.querySelector("small").textContent = t("لتسريع التأكيد، ابعث تفاصيل طلبك لنا مباشرة", "Send us your order details for a faster confirmation");
      var cont = ok.querySelector("a.btn");
      ok.insertBefore(box, cont);
    }
    inject();
    new MutationObserver(inject).observe(ok, { attributes: true, attributeFilter: ["style"] });
  }

  document.addEventListener("DOMContentLoaded", function () {
    floatingWa();
    sizeGuide();
    stickyBar();
    orderWhatsApp();
  });
})();
