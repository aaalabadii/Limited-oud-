// Limited Oud — لوحة التحكم
(function () {
  "use strict";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function n(v, d) { if (v == null || v === "") return ""; var f = Math.pow(10, d || 3); var x = Math.round(Number(v) * f) / f; return isFinite(x) ? String(x) : ""; }
  function money(v, country) { return n(v, country === "KW" ? 3 : 2) + (country === "KW" ? " د.ك" : " ر.ق"); }
  function when(ts) { try { return new Date(ts).toLocaleString("ar", { dateStyle: "medium", timeStyle: "short" }); } catch (e) { return ""; } }
  var CATS = { perfume: "عطور", musk: "مسك", oilbrand: "أدهان عود", oud: "بخور وعود خام", gift: "مجموعات وهدايا" };
  var ST = { new: "جديد", confirmed: "مؤكد", preparing: "قيد التجهيز", shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغي" };
  var PAY = { unpaid: "غير مدفوع", pending: "بانتظار الدفع", paid: "مدفوع", failed: "فشل الدفع", refunded: "مسترجع" };
  var PAYM = { cod: "الدفع عند الاستلام", myfatoorah: "ماي فاتورة" };

  var tt;
  function toast(m, bad) { var t = $("#toast"); t.textContent = m; t.className = "toast on" + (bad ? " bad" : ""); clearTimeout(tt); tt = setTimeout(function () { t.className = "toast"; }, 2600); }

  function api(path, opts) {
    opts = opts || {};
    var h = { "x-lo-admin": "1" };
    var body = opts.body;
    if (opts.json !== undefined) { h["content-type"] = "application/json"; body = JSON.stringify(opts.json); }
    if (opts.type) h["content-type"] = opts.type;
    return fetch("/api/admin/" + path, { method: opts.method || (body ? "POST" : "GET"), headers: h, body: body, credentials: "same-origin" })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (d) {
          if (r.status === 401 && path !== "login") { showLogin(); throw new Error(d.error || "سجّل الدخول من جديد"); }
          if (!r.ok) throw new Error(d.error && d.error !== "err_generic" ? d.error : "صار خطأ، حاول مرة ثانية");
          return d;
        });
      }, function () { throw new Error("تعذّر الاتصال بالإنترنت"); });
  }

  /* ---------------- الدخول ---------------- */
  function showLogin() { $("#app").hidden = true; $("#login").hidden = false; $("#pw").focus(); }
  function showApp() { $("#login").hidden = true; $("#app").hidden = false; openTab("home"); }
  $("#loginForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var b = $("button", e.target); b.disabled = true; $("#loginErr").textContent = "";
    api("login", { json: { password: $("#pw").value } })
      .then(function () { $("#pw").value = ""; showApp(); })
      .catch(function (er) { $("#loginErr").textContent = er.message; })
      .then(function () { b.disabled = false; });
  });
  $("#logoutBtn").addEventListener("click", function () { api("logout", { method: "POST", json: {} }).catch(function () {}).then(showLogin); });

  /* ---------------- التبويبات ---------------- */
  var loaded = {};
  function openTab(name) {
    $$(".tab").forEach(function (t) { var on = t.dataset.tab === name; t.classList.toggle("on", on); t.setAttribute("aria-selected", on); });
    $$("[data-panel]").forEach(function (p) { p.hidden = p.dataset.panel !== name; });
    if (name === "home") loadStats();
    if (name === "orders") loadOrders(true);
    if (name === "products") loadProducts();
    if (name === "messages") loadMessages();
    if (name === "settings" && !loaded.settings) loadSettings();
    window.scrollTo(0, 0);
  }
  $$(".tab").forEach(function (t) { t.addEventListener("click", function () { openTab(t.dataset.tab); }); });

  function badge(el, v) { el.hidden = !v; el.textContent = v; }

  /* ---------------- الرئيسية ---------------- */
  function loadStats() {
    api("stats").then(function (s) {
      badge($("#newBadge"), s.new_orders); badge($("#msgBadge"), s.unread_messages);
      var by = {}; (s.last30 || []).forEach(function (r) { by[r.country] = r; });
      var qa = by.QA || { n: 0, sum: 0 }, kw = by.KW || { n: 0, sum: 0 };
      $("#stats").innerHTML =
        '<button class="stat' + (s.new_orders ? " hot" : "") + '" data-go="orders"><b>' + s.new_orders + "</b><span>طلبات جديدة بانتظارك</span></button>" +
        '<button class="stat" data-go="orders"><b>' + (qa.n + kw.n) + "</b><span>طلبات آخر 30 يوم</span></button>" +
        '<button class="stat" data-go="orders"><b>' + money(qa.sum, "QA") + "</b><span>مبيعات قطر (30 يوم)" + (kw.n ? " · الكويت: " + money(kw.sum, "KW") : "") + "</span></button>" +
        '<button class="stat' + (s.unread_messages ? " hot" : "") + '" data-go="messages"><b>' + s.unread_messages + "</b><span>رسائل غير مقروءة</span></button>";
      $$("[data-go]", $("#stats")).forEach(function (b) { b.addEventListener("click", function () { openTab(b.dataset.go); }); });
    }).catch(function (e) { $("#stats").innerHTML = '<div class="empty">' + esc(e.message) + "</div>"; });
  }

  /* ---------------- الطلبات ---------------- */
  var oState = { status: "", q: "", offset: 0, total: 0, list: [] };
  function loadOrders(reset) {
    if (reset) { oState.offset = 0; oState.list = []; $("#olist").innerHTML = '<div class="loading">جاري التحميل...</div>'; }
    var qs = "?limit=30&offset=" + oState.offset + (oState.status ? "&status=" + oState.status : "") + (oState.q ? "&q=" + encodeURIComponent(oState.q) : "");
    api("orders" + qs).then(function (d) {
      oState.list = oState.list.concat(d.orders); oState.total = d.total; oState.offset += d.orders.length;
      renderOrders();
    }).catch(function (e) { $("#olist").innerHTML = '<div class="empty">' + esc(e.message) + "</div>"; });
  }
  function renderOrders() {
    var box = $("#olist");
    if (!oState.list.length) { box.innerHTML = '<div class="empty">لا توجد طلبات' + (oState.status || oState.q ? " مطابقة" : " بعد") + ".</div>"; $("#oMore").hidden = true; return; }
    box.innerHTML = oState.list.map(function (o) {
      var count = o.items.reduce(function (s, i) { return s + i.qty; }, 0);
      return '<button class="ocard' + (o.status === "new" ? " new" : "") + '" data-id="' + esc(o.id) + '">' +
        '<div class="oh"><span class="oid">' + esc(o.id) + '</span><span><span class="badge st-' + o.status + '">' + ST[o.status] + "</span> " +
        (o.country === "KW" ? '<span class="badge kw">الكويت</span>' : '<span class="badge">قطر</span>') + "</span></div>" +
        '<div class="osub"><span><b>' + esc(o.customer_name) + "</b> · " + count + " قطعة</span><b>" + money(o.total, o.country) + "</b></div>" +
        '<div class="osub"><span>' + when(o.created_at) + "</span><span>" + (PAY[o.payment_status] || "") + "</span></div></button>";
    }).join("");
    $("#oMore").hidden = oState.list.length >= oState.total;
  }
  $("#olist").addEventListener("click", function (e) { var c = e.target.closest(".ocard"); if (c) openOrder(c.dataset.id); });
  $("#oMore").addEventListener("click", function () { loadOrders(false); });
  $$("#ostatus .chip").forEach(function (c) {
    c.addEventListener("click", function () {
      $$("#ostatus .chip").forEach(function (x) { x.classList.toggle("on", x === c); });
      oState.status = c.dataset.st; loadOrders(true);
    });
  });
  var oqT; $("#oq").addEventListener("input", function (e) { clearTimeout(oqT); oqT = setTimeout(function () { oState.q = e.target.value.trim(); loadOrders(true); }, 350); });

  function openOrder(id) {
    var o = oState.list.find(function (x) { return x.id === id; });
    if (!o) return;
    var phone = String(o.phone).replace(/[^0-9+]/g, "");
    var waNum = phone.replace(/^\+/, "").replace(/^00/, "");
    if (waNum.length <= 8) waNum = (o.country === "KW" ? "965" : "974") + waNum;
    var waMsg = "مرحبًا " + o.customer_name + "، معك Limited Oud بخصوص طلبك رقم " + o.id;
    $("#odTitle").textContent = o.id;
    $("#odBody").innerHTML =
      '<div class="od-sec"><h3>الزبون</h3><div><b>' + esc(o.customer_name) + '</b></div><div dir="ltr" style="text-align:end">' + esc(o.phone) + "</div>" +
      (o.email ? '<div dir="ltr" style="text-align:end">' + esc(o.email) + "</div>" : "") +
      '<div class="od-acts"><a class="btn line sm" href="tel:' + esc(phone) + '"><svg class="ic"><use href="#i-phone"/></svg> اتصال</a>' +
      '<a class="btn line sm" target="_blank" rel="noopener" href="https://wa.me/' + esc(waNum) + "?text=" + encodeURIComponent(waMsg) + '"><svg class="ic"><use href="#i-wa"/></svg> واتساب</a></div></div>' +
      '<div class="od-sec"><h3>التوصيل</h3><div>' + (o.country === "KW" ? "الكويت" : "قطر") + " — " + esc(o.area) + "</div><div>" + esc(o.address) + "</div>" +
      (o.notes ? '<div style="margin-top:.4rem"><b>ملاحظات الزبون:</b> ' + esc(o.notes) + "</div>" : "") + "</div>" +
      '<div class="od-sec"><h3>المنتجات</h3>' + o.items.map(function (i) {
        return '<div class="od-row"><span>' + esc(i.name) + (i.size_label ? " (" + esc(i.size_label) + ")" : "") + " × " + i.qty + "</span><span>" + money(i.line_total, o.country) + "</span></div>";
      }).join("") +
      '<div class="od-row"><span>الشحن</span><span>' + (o.shipping > 0 ? money(o.shipping, o.country) : "مجاني") + "</span></div>" +
      '<div class="od-row tot"><span>الإجمالي</span><span>' + money(o.total, o.country) + "</span></div>" +
      '<div class="od-row"><span>طريقة الدفع</span><span>' + (PAYM[o.payment_method] || esc(o.payment_method)) + "</span></div>" +
      '<div class="od-row"><span>تاريخ الطلب</span><span>' + when(o.created_at) + "</span></div></div>" +
      '<div class="od-sec"><h3>تحديث الطلب</h3><form id="oform">' +
      '<div class="row2"><label class="field"><span>حالة الطلب</span><select class="in" name="status">' + Object.keys(ST).map(function (k) { return '<option value="' + k + '"' + (o.status === k ? " selected" : "") + ">" + ST[k] + "</option>"; }).join("") + "</select></label>" +
      '<label class="field"><span>حالة الدفع</span><select class="in" name="payment_status">' + Object.keys(PAY).map(function (k) { return '<option value="' + k + '"' + (o.payment_status === k ? " selected" : "") + ">" + PAY[k] + "</option>"; }).join("") + "</select></label></div>" +
      '<label class="field"><span>ملاحظة داخلية (لا يراها الزبون)</span><textarea class="in" name="admin_note" rows="2" maxlength="1000">' + esc(o.admin_note) + "</textarea></label>" +
      '<p class="err" id="oerr"></p><button class="btn gold block" type="submit">حفظ التحديث</button></form></div>';
    openSheet("#order");
    $("#oform").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target, b = $("button", f); b.disabled = true;
      api("orders/" + encodeURIComponent(o.id), { method: "PATCH", json: { status: f.status.value, payment_status: f.payment_status.value, admin_note: f.admin_note.value } })
        .then(function (d) {
          Object.assign(o, d.order); renderOrders(); closeSheet("#order"); toast("تم حفظ الطلب"); loadStats();
        })
        .catch(function (er) { $("#oerr").textContent = er.message; })
        .then(function () { b.disabled = false; });
    });
  }

  /* ---------------- المنتجات ---------------- */
  var products = [];
  function loadProducts() {
    return api("products").then(function (d) { products = d.products; renderProducts(); })
      .catch(function (e) { $("#plist").innerHTML = '<div class="empty">' + esc(e.message) + "</div>"; });
  }
  Object.keys(CATS).forEach(function (k) {
    $("#pcat").insertAdjacentHTML("beforeend", '<option value="' + k + '">' + CATS[k] + "</option>");
    $("#fcat").insertAdjacentHTML("beforeend", '<option value="' + k + '">' + CATS[k] + "</option>");
  });
  function priceRange(p, key, country) {
    var v = p.sizes.map(function (s) { return s[key]; }).filter(function (x) { return x > 0; });
    if (!v.length) return "";
    var mn = Math.min.apply(null, v), mx = Math.max.apply(null, v);
    return mn === mx ? money(mn, country) : money(mn, country) + " – " + n(mx, country === "KW" ? 3 : 2);
  }
  function thumb(src) { var m = String(src || "").match(/^(\/assets\/img\/products\/[a-z0-9-]+)\.webp$/); return m ? m[1] + "-sm.webp" : (src || "/assets/img/logo.webp"); }
  function renderProducts() {
    var q = $("#pq").value.trim().toLowerCase(), cat = $("#pcat").value;
    var filtering = !!(q || cat);
    var list = products.filter(function (p) {
      return (!cat || p.category === cat) && (!q || (p.name_ar + " " + p.name_en + " " + p.slug).toLowerCase().indexOf(q) !== -1);
    });
    var box = $("#plist");
    if (!list.length) { box.innerHTML = '<div class="empty">لا توجد منتجات.</div>'; return; }
    box.innerHTML = list.map(function (p) {
      var i = products.indexOf(p);
      var qa = priceRange(p, "price_qa", "QA"), kw = priceRange(p, "price_kw", "KW");
      return '<div class="prow' + (p.is_hidden ? " dim" : "") + '" data-id="' + p.id + '">' +
        '<img src="' + esc(thumb(p.image)) + '" alt="" loading="lazy" width="56" height="70">' +
        '<div class="info" data-edit><div class="nm">' + esc(p.name_ar) + '</div><div class="meta">' +
        '<span>' + CATS[p.category] + "</span>" + (qa ? "<span>" + qa + "</span>" : '<span class="badge off">غير متوفر بقطر</span>') +
        (kw ? '<span class="badge kw">الكويت: ' + kw + "</span>" : "") +
        (p.is_featured ? '<span class="badge star">مختار</span>' : "") + (p.is_hidden ? '<span class="badge off">مخفي</span>' : "") + "</div></div>" +
        (filtering ? "" : '<div class="acts"><button class="mini" type="button" data-mv="-1" aria-label="تحريك لفوق"' + (i === 0 ? " disabled" : "") + '><svg class="ic"><use href="#i-up"/></svg></button>' +
          '<button class="mini" type="button" data-mv="1" aria-label="تحريك لتحت"' + (i === products.length - 1 ? " disabled" : "") + '><svg class="ic"><use href="#i-down"/></svg></button></div>') +
        "</div>";
    }).join("");
  }
  $("#pq").addEventListener("input", renderProducts);
  $("#pcat").addEventListener("change", renderProducts);
  var reorderT;
  $("#plist").addEventListener("click", function (e) {
    var row = e.target.closest(".prow"); if (!row) return;
    var id = Number(row.dataset.id), i = products.findIndex(function (p) { return p.id === id; });
    var mv = e.target.closest("[data-mv]");
    if (mv) {
      var j = i + Number(mv.dataset.mv);
      if (j < 0 || j >= products.length) return;
      var tmp = products[i]; products[i] = products[j]; products[j] = tmp;
      renderProducts();
      clearTimeout(reorderT);
      reorderT = setTimeout(function () {
        api("products/reorder", { json: { ids: products.map(function (p) { return p.id; }) } }).then(function () { toast("تم حفظ الترتيب"); }).catch(function (er) { toast(er.message, true); });
      }, 600);
      return;
    }
    if (e.target.closest("[data-edit]")) openEditor(products[i]);
  });
  $("#addBtn").addEventListener("click", function () { openEditor(null); });

  var editing = null, newImage = null, currentImage = "";
  function sizeRow(s) {
    var d = document.createElement("div");
    d.className = "srow";
    d.innerHTML = '<input class="in" data-k="label_ar" placeholder="مثال: تولة" value="' + esc(s.label_ar) + '" aria-label="الحجم بالعربي">' +
      '<input class="in" data-k="label_en" dir="ltr" placeholder="1 Tola" value="' + esc(s.label_en) + '" aria-label="الحجم بالإنجليزي">' +
      '<input class="in" data-k="price_qa" type="number" min="0" step="0.01" inputmode="decimal" placeholder="ر.ق" value="' + n(s.price_qa, 2) + '" aria-label="سعر قطر">' +
      '<input class="in" data-k="price_kw" type="number" min="0" step="0.001" inputmode="decimal" placeholder="د.ك" value="' + n(s.price_kw, 3) + '" aria-label="سعر الكويت">' +
      '<button class="mini" type="button" aria-label="حذف الحجم"><svg class="ic"><use href="#i-x"/></svg></button>';
    $("button", d).addEventListener("click", function () { d.remove(); });
    return d;
  }
  $("#addSize").addEventListener("click", function () { $("#sizes").appendChild(sizeRow({})); });

  function openEditor(p) {
    editing = p; newImage = null; currentImage = p ? p.image : "";
    var f = $("#pform"); f.reset();
    $("#edTitle").textContent = p ? "تعديل المنتج" : "منتج جديد";
    $("#perr").textContent = "";
    f.name_ar.value = p ? p.name_ar : ""; f.name_en.value = p ? p.name_en : "";
    f.category.value = p ? p.category : "oud"; f.slug.value = p ? p.slug : "";
    f.description_ar.value = p ? p.description_ar : ""; f.description_en.value = p ? p.description_en : "";
    f.is_featured.checked = !!(p && p.is_featured); f.is_hidden.checked = !!(p && p.is_hidden);
    $("#pimg").src = p && p.image ? p.image : "/assets/img/logo.webp";
    var box = $("#sizes"); box.innerHTML = "";
    (p && p.sizes.length ? p.sizes : [{}]).forEach(function (s) { box.appendChild(sizeRow(s)); });
    $("#delBtn").hidden = !p;
    $("#viewBtn").hidden = !p || p.is_hidden;
    if (p) $("#viewBtn").href = "/products/" + p.slug;
    openSheet("#editor");
    f.name_ar.focus();
  }

  // تصغير الصورة بالمتصفح قبل رفعها (أسرع للزبائن وأخف على التخزين)
  $("#pickImg").addEventListener("click", function () { $("#file").click(); });
  $("#file").addEventListener("change", function () {
    var file = this.files && this.files[0]; this.value = "";
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) { toast("اختر صورة JPG أو PNG أو WEBP", true); return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var W = 960, H = 1200; // نفس نسبة صور المتجر (4:5)
      var c = document.createElement("canvas"); c.width = W; c.height = H;
      var ctx = c.getContext("2d");
      var r = Math.max(W / img.width, H / img.height), w = img.width * r, h = img.height * r;
      ctx.fillStyle = "#e6d8bd"; ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
      URL.revokeObjectURL(url);
      c.toBlob(function (blob) {
        if (!blob) { toast("ما قدرت أجهّز الصورة", true); return; }
        newImage = blob; $("#pimg").src = URL.createObjectURL(blob);
      }, "image/jpeg", 0.84);
    };
    img.onerror = function () { toast("ما قدرت أقرأ الصورة", true); };
    img.src = url;
  });

  $("#pform").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, btn = $("#saveBtn");
    var sizes = $$("#sizes .srow").map(function (r) {
      var o = {}; $$("[data-k]", r).forEach(function (i) { o[i.dataset.k] = i.value.trim(); }); return o;
    }).filter(function (s) { return s.label_ar || s.price_qa || s.price_kw; });
    if (!f.name_ar.value.trim()) { $("#perr").textContent = "اكتب اسم المنتج بالعربي"; f.name_ar.focus(); return; }
    if (!sizes.length) { $("#perr").textContent = "أضف حجمًا واحدًا على الأقل مع سعره"; return; }
    btn.disabled = true; btn.textContent = "جاري الحفظ..."; $("#perr").textContent = "";
    var up = newImage ? api("upload", { body: newImage, type: "image/jpeg", method: "POST" }).then(function (d) { return d.url; }) : Promise.resolve(currentImage);
    up.then(function (image) {
      currentImage = image; newImage = null;
      var body = {
        name_ar: f.name_ar.value, name_en: f.name_en.value, category: f.category.value, slug: f.slug.value,
        description_ar: f.description_ar.value, description_en: f.description_en.value,
        is_featured: f.is_featured.checked, is_hidden: f.is_hidden.checked, image: image, sizes: sizes
      };
      return editing ? api("products/" + editing.id, { method: "PUT", json: body }) : api("products", { json: body });
    }).then(function () {
      closeSheet("#editor"); toast("تم الحفظ"); return loadProducts();
    }).catch(function (er) { $("#perr").textContent = er.message; })
      .then(function () { btn.disabled = false; btn.textContent = "حفظ"; });
  });

  $("#delBtn").addEventListener("click", function () {
    if (!editing) return;
    ask("حذف المنتج؟", "سيتم حذف \"" + editing.name_ar + "\" نهائيًا من المتجر. الطلبات القديمة ما بتتأثر. إذا بدك توقفه مؤقتًا استخدم خيار \"مخفي\" بدل الحذف.").then(function (yes) {
      if (!yes) return;
      api("products/" + editing.id, { method: "DELETE" }).then(function () { closeSheet("#editor"); toast("تم الحذف"); loadProducts(); }).catch(function (er) { toast(er.message, true); });
    });
  });

  /* ---------------- الرسائل ---------------- */
  var messages = [];
  function loadMessages() {
    api("messages").then(function (d) { messages = d.messages; renderMessages(); })
      .catch(function (e) { $("#mlist").innerHTML = '<div class="empty">' + esc(e.message) + "</div>"; });
  }
  function renderMessages() {
    var box = $("#mlist");
    if (!messages.length) { box.innerHTML = '<div class="empty">لا توجد رسائل بعد.</div>'; return; }
    box.innerHTML = messages.map(function (m) {
      var wa = String(m.phone || "").replace(/[^0-9]/g, "");
      return '<div class="mcard' + (m.is_read ? "" : " unread") + '" data-id="' + m.id + '"><div class="mh"><b>' + esc(m.name) + "</b><span>" + when(m.created_at) + "</span></div>" +
        '<div class="mh"><span dir="ltr">' + esc(m.phone) + "</span><span dir=\"ltr\">" + esc(m.email) + "</span></div>" +
        '<p class="mb">' + esc(m.body) + '</p><div class="ma">' +
        (wa ? '<a class="btn line sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '">رد واتساب</a>' : "") +
        (m.email ? '<a class="btn line sm" href="mailto:' + esc(m.email) + '">رد بالإيميل</a>' : "") +
        '<button class="btn line sm" data-read>' + (m.is_read ? "تعليم كغير مقروءة" : "تعليم كمقروءة") + "</button>" +
        '<button class="btn red sm" data-del>حذف</button></div></div>';
    }).join("");
  }
  $("#mlist").addEventListener("click", function (e) {
    var card = e.target.closest(".mcard"); if (!card) return;
    var id = Number(card.dataset.id), m = messages.find(function (x) { return x.id === id; });
    if (e.target.closest("[data-read]")) {
      api("messages/" + id, { method: "PATCH", json: { is_read: !m.is_read } }).then(function () { m.is_read = m.is_read ? 0 : 1; renderMessages(); loadStats(); }).catch(function (er) { toast(er.message, true); });
    }
    if (e.target.closest("[data-del]")) {
      ask("حذف الرسالة؟", "سيتم حذف رسالة " + m.name + " نهائيًا.").then(function (yes) {
        if (yes) api("messages/" + id, { method: "DELETE" }).then(function () { messages = messages.filter(function (x) { return x.id !== id; }); renderMessages(); loadStats(); }).catch(function (er) { toast(er.message, true); });
      });
    }
  });

  /* ---------------- الإعدادات ---------------- */
  function loadSettings() {
    api("settings").then(function (d) {
      loaded.settings = true;
      var f = $("#sform");
      Object.keys(d.settings).forEach(function (k) { if (f[k]) f[k].value = d.settings[k]; });
    }).catch(function (e) { $("#serr").textContent = e.message; });
  }
  $("#sform").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, b = $('button[type="submit"]', f), body = {};
    $$("[name]", f).forEach(function (i) { body[i.name] = i.value; });
    b.disabled = true; $("#serr").textContent = "";
    api("settings", { method: "PUT", json: body }).then(function () { toast("تم حفظ الإعدادات"); })
      .catch(function (er) { $("#serr").textContent = er.message; })
      .then(function () { b.disabled = false; });
  });

  /* ---------------- نوافذ ---------------- */
  function openSheet(sel) { $(sel).hidden = false; document.body.style.overflow = "hidden"; }
  function closeSheet(sel) { $(sel).hidden = true; if ($$(".sheet:not([hidden])").length === 0) document.body.style.overflow = ""; }
  $$(".sheet").forEach(function (s) {
    s.addEventListener("click", function (e) { if (e.target === s && s.id !== "confirm") closeSheet("#" + s.id); });
    $$("[data-close]", s).forEach(function (b) { b.addEventListener("click", function () { closeSheet("#" + s.id); }); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { var open = $$(".sheet:not([hidden])").pop(); if (open && open.id !== "confirm") closeSheet("#" + open.id); }
  });
  function ask(title, text) {
    return new Promise(function (res) {
      $("#cTitle").textContent = title; $("#cText").textContent = text; openSheet("#confirm");
      function done(v) { closeSheet("#confirm"); $("#cYes").onclick = $("#cNo").onclick = null; res(v); }
      $("#cYes").onclick = function () { done(true); }; $("#cNo").onclick = function () { done(false); };
    });
  }

  /* ---------------- البداية ---------------- */
  api("me").then(showApp).catch(function () { showLogin(); });
})();
