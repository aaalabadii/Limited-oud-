// Limited Oud — i18n.js
// نظام ترجمة خفيف يعمل على مستوى العقد النصية (text nodes) دون تغيير بنية الصفحات.
// يحفظ النص العربي الأصلي على كل عقدة أول مرة، ثم يبدّله بالإنجليزي عند الحاجة —
// هذا يجعل التبديل بين اللغتين قابلاً للعكس دائمًا ولا يفقد أي محتوى أصلي.
(function () {
  "use strict";

  var LANG_KEY = "lo_lang";
  var DICT = {

"🇶🇦 قطر | الشحن داخل قطر": "🇶🇦 Qatar | Shipping within Qatar",
"عود": "Oud",
"الرئيسية": "Home",
"المتجر": "Shop",
"العطور": "Perfumes",
"العود": "Oud",
"المجموعات": "Collections",
"عن Limited Oud": "About Limited Oud",
"تواصل معنا": "Contact Us",
"قصتنا": "Our Story",
"سياسة الشحن": "Shipping Policy",
"سياسة الاستبدال": "Exchange Policy",
"سياسة الخصوصية": "Privacy Policy",
"الشروط والأحكام": "Terms & Conditions",
"القائمة": "Menu",
"بحث": "Search",
"الحساب": "Account",
"السلة": "Cart",
"انستقرام": "Instagram",
"واتساب": "WhatsApp",
"جميع المنتجات": "All Products",
"راسلنا": "Email Us",
"عود فاخر للذوق الرفيع — أدهان عود، توزيعات، وهدايا مختارة بعناية، مرخّص من وزارة التجارة والصناعة.": "Fine oud for refined taste — oud oils, distributions and carefully curated gift sets, licensed by the Ministry of Commerce and Industry.",
"© Limited Oud — جميع الحقوق محفوظة": "© Limited Oud — All rights reserved",
"صُنع بفخامة لسوق قطر 🇶🇦": "Crafted with luxury for the Qatar market 🇶🇦",
"عطور صُممت": "Fragrances Crafted",
"لتترك أثرًا": "to Leave a Mark",
"عود فاخر للذوق الرفيع — أدهان عود أصيلة، عطور مركّبة بعناية، ومجموعات هدايا تُختار لتُروى قصتها لا لتُنسى رائحتها فقط.": "Fine oud for refined taste — authentic oud oils, carefully composed perfumes, and gift collections chosen to tell a story, not just to be remembered by scent.",
"اكتشف المجموعة": "Discover the Collection",
"قصة العلامة": "Our Brand Story",
"COLLECTIONS": "COLLECTIONS",
"تسوّق حسب المجموعة": "Shop by Collection",
"THE COLLECTION": "THE COLLECTION",
"اكتشف مجموعتنا": "Discover Our Collection",
"الكل": "All",
"مسك": "Musk",
"أدهان عود": "Oud Oils",
"بخور وعود خام": "Raw Oud & Bakhoor",
"مجموعات وهدايا": "Gift Sets",
"ترتيب حسب": "Sort by",
"الأحدث": "Newest",
"السعر: من الأقل للأعلى": "Price: Low to High",
"السعر: من الأعلى للأقل": "Price: High to Low",
"لا توجد منتجات ضمن هذا التصنيف حاليًا.": "No products in this category right now.",
"ابتداءً من": "starting from",
"الحجم": "Size",
"الكمية": "Quantity",
"أضف إلى السلة": "Add to Cart",
"شحن داخل قطر — 🇶🇦": "Shipping within Qatar — 🇶🇦",
"طريقة الاستخدام": "How to Use",
"يُستخدم بكمية بسيطة على نقاط النبض (الرسغين، خلف الأذنين) لأفضل ثبات وانتشار.": "Apply a small amount to pulse points (wrists, behind the ears) for the best longevity and sillage.",
"منتجات مشابهة": "Related Products",
"1 يوم": "1 Day",
"تولة": "Tola",
"3 تولات": "3 Tolas",
"5 تولات": "5 Tolas",
"3 تولة": "3 Tolas",
"5 تولة": "5 Tolas",
"ربع تولة": "Quarter Tola",
"نص تولة": "Half Tola",
"تولة كاملة": "Full Tola",
"قطعة": "Piece",
"سلة المشتريات": "Shopping Cart",
"سلتك فارغة حاليًا": "Your cart is currently empty",
"تصفح المتجر": "Browse the Shop",
"المنتج": "Product",
"السعر": "Price",
"الإجمالي": "Total",
"المجموع الفرعي": "Subtotal",
"تكلفة الشحن": "Shipping Cost",
"الإجمالي النهائي": "Grand Total",
"إتمام الطلب": "Checkout",
"إزالة": "Remove",
"مجاني": "Free",
"—": "—",
"الاسم الكامل": "Full Name",
"رقم الهاتف": "Phone Number",
"البريد الإلكتروني": "Email Address",
"الدولة": "Country",
"قطر 🇶🇦": "Qatar 🇶🇦",
"المنطقة": "Area",
"الدوحة": "Doha",
"الريان": "Al Rayyan",
"الوكرة": "Al Wakrah",
"الخور": "Al Khor",
"أم صلال": "Umm Salal",
"الشمال": "Al Shamal",
"منطقة أخرى": "Other area",
"العنوان التفصيلي": "Detailed Address",
"ملاحظات على الطلب (اختياري)": "Order notes (optional)",
"تأكيد الطلب": "Confirm Order",
"شكرًا لطلبكم": "Thank You for Your Order",
"سيتواصل معكم فريقنا قريبًا لتأكيد التوصيل داخل قطر.": "Our team will contact you shortly to confirm delivery within Qatar.",
"متابعة التسوق": "Continue Shopping",
"الشحن داخل قطر": "Shipping within Qatar",
"الرئيسية / عن Limited Oud": "Home / About Limited Oud",
"/ عن Limited Oud": "/ About Limited Oud",
"SINCE THE BEGINNING": "SINCE THE BEGINNING",
"Limited Oud": "Limited Oud",
"وُلدت Limited Oud من شغف عميق بالعود الأصيل وثقافته العريقة في الخليج. نسعى لانتقاء أدق الخامات من غابات الهند وفيتنام وكمبوديا ولاوس، ومزجها بعناية فائقة لنقدّم عطورًا وأدهانًا تحمل هوية مميزة.": "Limited Oud was born from a deep passion for authentic oud and its rich heritage in the Gulf. We source the finest raw materials from the forests of India, Vietnam, Cambodia and Laos, blending them with great care to offer perfumes and oils with a distinctive identity.",
"نحن مرخصون من وزارة التجارة والصناعة في قطر، ونفخر بخدمة عملائنا داخل الدولة بتوصيل مخصص وتغليف يليق بقيمة كل قطعة.": "We are licensed by the Ministry of Commerce and Industry in Qatar, and we take pride in serving our customers nationwide with dedicated delivery and packaging worthy of every piece.",
"كل منتج يمر بعناية من الاختيار حتى التسليم، لأن التفاصيل هي ما يصنع الفخامة الحقيقية.": "Every product is handled with care from selection to delivery, because it's the details that make true luxury.",
"جودة عالية": "High Quality",
"خامات مختارة من أرقى غابات العود.": "Materials selected from the finest oud forests.",
"ترخيص رسمي": "Officially Licensed",
"مرخصون من وزارة التجارة والصناعة.": "Licensed by the Ministry of Commerce and Industry.",
"توصيل داخل قطر": "Delivery within Qatar",
"خدمة توصيل مخصصة لعملائنا.": "Dedicated delivery service for our customers.",
"تغليف فاخر": "Luxury Packaging",
"تغليف أنيق يليق بكل مناسبة.": "Elegant packaging fit for every occasion.",
"خدمة عملاء": "Customer Service",
"فريق جاهز لمساعدتكم دائمًا.": "A team always ready to help you.",
"الرئيسية / تواصل معنا": "Home / Contact Us",
"/ تواصل معنا": "/ Contact Us",
"الاسم": "Name",
"رسالتك": "Your Message",
"إرسال الرسالة": "Send Message",
"تواصل مباشر": "Direct Contact",
"واتساب:": "WhatsApp:",
"97460010506+": "+97460010506",
"انستقرام:": "Instagram:",
"instagram.com/limitedoud": "instagram.com/limitedoud",
"الرئيسية / سياسة الشحن": "Home / Shipping Policy",
"/ سياسة الشحن": "/ Shipping Policy",
"نوفر خدمة التوصيل داخل دولة قطر لجميع المناطق. يستغرق التوصيل عادة من 1 إلى 3 أيام عمل من تاريخ تأكيد الطلب.": "We offer delivery within the State of Qatar to all areas. Delivery usually takes 1 to 3 business days from order confirmation.",
"مناطق التغطية": "Coverage Areas",
"الدوحة، الريان، الوكرة، الخور، أم صلال، الشمال، وجميع مناطق دولة قطر.": "Doha, Al Rayyan, Al Wakrah, Al Khor, Umm Salal, Al Shamal, and all areas of the State of Qatar.",
"شحن مجاني داخل قطر لجميع الطلبات.": "Free shipping within Qatar on all orders.",
"الرئيسية / سياسة الاستبدال": "Home / Exchange Policy",
"/ سياسة الاستبدال": "/ Exchange Policy",
"يحق للعميل طلب استبدال المنتج خلال 3 أيام من تاريخ الاستلام، بشرط أن يكون المنتج بحالته الأصلية وغير مستخدم.": "Customers may request an exchange within 3 days of receipt, provided the product is in its original condition and unused.",
"خطوات الاستبدال": "Exchange Steps",
"يرجى التواصل مع فريق خدمة العملاء عبر واتساب أو صفحة التواصل لبدء إجراءات الاستبدال.": "Please contact our customer service team via WhatsApp or the contact page to begin the exchange process.",
"الرئيسية / سياسة الخصوصية": "Home / Privacy Policy",
"/ سياسة الخصوصية": "/ Privacy Policy",
"نحترم خصوصية عملائنا، ولا نشارك بياناتكم الشخصية مع أي جهة خارجية إلا بالقدر اللازم لإتمام عملية الشحن والتوصيل.": "We respect our customers' privacy and do not share your personal data with any third party except as necessary to complete shipping and delivery.",
"البيانات التي نجمعها": "Data We Collect",
"الاسم، رقم الهاتف، العنوان، والبريد الإلكتروني — وتُستخدم فقط لغرض تنفيذ الطلبات والتواصل معكم.": "Name, phone number, address, and email — used only to process orders and communicate with you.",
"الرئيسية / الشروط والأحكام": "Home / Terms & Conditions",
"/ الشروط والأحكام": "/ Terms & Conditions",
"باستخدامك لموقع Limited Oud فإنك توافق على الشروط والأحكام التالية.": "By using the Limited Oud website, you agree to the following terms and conditions.",
"الأسعار": "Prices",
"جميع الأسعار المعروضة بالريال القطري (QAR) وشاملة لجميع الرسوم ما لم يُذكر خلاف ذلك.": "All displayed prices are in Qatari Riyal (QAR) and include all fees unless stated otherwise.",
"الطلبات": "Orders",
"يحق للمتجر رفض أو إلغاء أي طلب في حال توفر معلومات غير صحيحة أو عدم توفر المنتج.": "The store reserves the right to refuse or cancel any order in case of incorrect information or product unavailability.",
"عن Limited Oud | Limited Oud": "About Limited Oud | Limited Oud",
"تواصل معنا | Limited Oud": "Contact Us | Limited Oud",
"سياسة الشحن | Limited Oud": "Shipping Policy | Limited Oud",
"سياسة الاستبدال | Limited Oud": "Exchange Policy | Limited Oud",
"سياسة الخصوصية | Limited Oud": "Privacy Policy | Limited Oud",
"الشروط والأحكام | Limited Oud": "Terms & Conditions | Limited Oud",
"المتجر | Limited Oud": "Shop | Limited Oud",
"السلة | Limited Oud": "Cart | Limited Oud",
"إتمام الطلب | Limited Oud": "Checkout | Limited Oud",
"عطور وعود فاخر لسوق قطر | Limited Oud": "Luxury Perfumes & Oud for the Qatar Market | Limited Oud",
"Limited Oud — عطور وعود فاخر، أدهان عود أصيلة ومجموعات هدايا مختارة بعناية، شحن داخل قطر.": "Limited Oud — luxury perfumes and oud, authentic oud oils and carefully curated gift sets, shipping within Qatar.",
"سلة مشتريات Limited Oud": "Limited Oud shopping cart",
"إتمام طلبك من Limited Oud — التوصيل داخل قطر": "Complete your Limited Oud order — delivery within Qatar",
"تصفح جميع منتجات Limited Oud — عطور، أدهان عود، بخور، ومجموعات هدايا.": "Browse all Limited Oud products — perfumes, oud oils, bakhoor, and gift sets.",
"100ML": "100ML",
"ربع تولة": "Quarter Tola",
"نصف تولة": "Half Tola",
"تولة كاملة": "Full Tola",
"36 غرام": "36g",
"تولة": "Tola",
"3 تولات": "3 Tolas",
"5 تولات": "5 Tolas",
"متاح": "Available",
"25 شخص": "25 People",
"35 شخص": "35 People",
"40 شخص": "40 People",
"100 شخص + عاملة ضيافة واحدة": "100 People + 1 Hostess",
"عطر العبق": "Al Abq",
"عطر العبق | Limited Oud": "Al Abq | Limited Oud",
"عطر الأريج": "Al Areej",
"عطر الأريج | Limited Oud": "Al Areej | Limited Oud",
"عطر الفوح": "Al Fouh",
"عطر الفوح | Limited Oud": "Al Fouh | Limited Oud",
"عطر العبير": "Al Abeer",
"عطر العبير | Limited Oud": "Al Abeer | Limited Oud",
"عطر الشذا": "Al Shatha",
"عطر الشذا | Limited Oud": "Al Shatha | Limited Oud",
"مسك الذهب": "Golden Musk",
"مسك الذهب | Limited Oud": "Golden Musk | Limited Oud",
"مسك الصباح": "Morning Musk",
"مسك الصباح | Limited Oud": "Morning Musk | Limited Oud",
"مسك المساء": "Evening Musk",
"مسك المساء | Limited Oud": "Evening Musk | Limited Oud",
"دهن عود لاوسي": "Laos Oud Oil",
"دهن عود لاوسي | Limited Oud": "Laos Oud Oil | Limited Oud",
"دهن عود تراد التايلندي - استخدام يومي": "Thai Trat Oud Oil - Daily Use",
"دهن عود تراد التايلندي - استخدام يومي | Limited Oud": "Thai Trat Oud Oil - Daily Use | Limited Oud",
"دهن عود هندي قديم": "Old Indian Oud Oil",
"دهن عود هندي قديم | Limited Oud": "Old Indian Oud Oil | Limited Oud",
"دهن عود كمبودي": "Cambodian Oud Oil",
"دهن عود كمبودي | Limited Oud": "Cambodian Oud Oil | Limited Oud",
"دهن عود تراد النخبة": "Elite Trat Oud Oil",
"دهن عود تراد النخبة | Limited Oud": "Elite Trat Oud Oil | Limited Oud",
"دهن عود عمبر الحوت ومسك الغزال الأسود الطبيعي": "Oud Oil - Ambergris & Natural Black Deer Musk",
"دهن عود عمبر الحوت ومسك الغزال الأسود الطبيعي | Limited Oud": "Oud Oil - Ambergris & Natural Black Deer Musk | Limited Oud",
"دهن عود بورمي": "Burmese Oud Oil",
"دهن عود بورمي | Limited Oud": "Burmese Oud Oil | Limited Oud",
"دهن عود سيلاني": "Ceylon Oud Oil",
"دهن عود سيلاني | Limited Oud": "Ceylon Oud Oil | Limited Oud",
"عود مطيب": "Scented Oud",
"عود مطيب | Limited Oud": "Scented Oud | Limited Oud",
"عود ملكي": "Royal Oud",
"عود ملكي | Limited Oud": "Royal Oud | Limited Oud",
"عود بالعنبر": "Amber Oud",
"عود بالعنبر | Limited Oud": "Amber Oud | Limited Oud",
"عود هندي سيوفي سوبر": "Indian Oud Seufi Super",
"عود هندي سيوفي سوبر | Limited Oud": "Indian Oud Seufi Super | Limited Oud",
"عود هندي تشار دبل سوبر": "Indian Oud Char Double Super",
"عود هندي تشار دبل سوبر | Limited Oud": "Indian Oud Char Double Super | Limited Oud",
"عود هندي موري سوبر": "Indian Oud Mori Super",
"عود هندي موري سوبر | Limited Oud": "Indian Oud Mori Super | Limited Oud",
"هندي بيبي موري": "Indian Baby Mori",
"هندي بيبي موري | Limited Oud": "Indian Baby Mori | Limited Oud",
"هندي سيوفي VIP": "Indian Saifi VIP",
"هندي سيوفي VIP | Limited Oud": "Indian Saifi VIP | Limited Oud",
"هندي حبات اللولو الأسود": "Indian Black Pearl Beads Oud",
"هندي حبات اللولو الأسود | Limited Oud": "Indian Black Pearl Beads Oud | Limited Oud",
"تشار هندي ميزورام VVIP": "Indian Char Mizoram VVIP",
"تشار هندي ميزورام VVIP | Limited Oud": "Indian Char Mizoram VVIP | Limited Oud",
"هندي تشار VVIP": "Indian Char VVIP",
"هندي تشار VVIP | Limited Oud": "Indian Char VVIP | Limited Oud",
"هندي جامبو موري VVIP": "Indian Jumbo Mori VVIP",
"هندي جامبو موري VVIP | Limited Oud": "Indian Jumbo Mori VVIP | Limited Oud",
"هندي سيوفي VVIP": "Indian Seufi VVIP",
"هندي سيوفي VVIP | Limited Oud": "Indian Seufi VVIP | Limited Oud",
"هندي سيوفي فرز للنخبة": "Indian Seufi Elite Selection",
"هندي سيوفي فرز للنخبة | Limited Oud": "Indian Seufi Elite Selection | Limited Oud",
"تراد تايلندي تربل سوبر": "Thai Trat Triple Super",
"تراد تايلندي تربل سوبر | Limited Oud": "Thai Trat Triple Super | Limited Oud",
"كبسولات العود التايلندي": "Thai Oud Capsules",
"كبسولات العود التايلندي | Limited Oud": "Thai Oud Capsules | Limited Oud",
"تشار فيتنامي - استخدام يومي": "Vietnamese Char - Daily Use",
"تشار فيتنامي - استخدام يومي | Limited Oud": "Vietnamese Char - Daily Use | Limited Oud",
"تشار فيتنامي دبل سوبر": "Vietnamese Char Double Super",
"تشار فيتنامي دبل سوبر | Limited Oud": "Vietnamese Char Double Super | Limited Oud",
"تشار فيتنامي التميز": "Vietnamese Char Excellence",
"تشار فيتنامي التميز | Limited Oud": "Vietnamese Char Excellence | Limited Oud",
"عود فيتنامي زوايا دبل سوبر": "Vietnamese Oud Zawaya Double Super",
"عود فيتنامي زوايا دبل سوبر | Limited Oud": "Vietnamese Oud Zawaya Double Super | Limited Oud",
"عود فيتنامي الشيوخ": "Vietnamese Oud Al Shuyukh",
"عود فيتنامي الشيوخ | Limited Oud": "Vietnamese Oud Al Shuyukh | Limited Oud",
"عود فيتنامي رويال": "Royal Vietnamese Oud",
"عود فيتنامي رويال | Limited Oud": "Royal Vietnamese Oud | Limited Oud",
"العود الكمبودي الأحمر": "Red Cambodian Oud",
"العود الكمبودي الأحمر | Limited Oud": "Red Cambodian Oud | Limited Oud",
"الكمبودي الأحمر تربل سوبر": "Red Cambodian Triple Super",
"الكمبودي الأحمر تربل سوبر | Limited Oud": "Red Cambodian Triple Super | Limited Oud",
"عود كمبودي الزمن الجميل": "Cambodian Oud - The Golden Era",
"عود كمبودي الزمن الجميل | Limited Oud": "Cambodian Oud - The Golden Era | Limited Oud",
"كلمنتان بونتيانك سوبر": "Pontianak Clementan Super",
"كلمنتان بونتيانك سوبر | Limited Oud": "Pontianak Clementan Super | Limited Oud",
"كلمنتان بونتيانك دبل سوبر": "Pontianak Clementan Double Super",
"كلمنتان بونتيانك دبل سوبر | Limited Oud": "Pontianak Clementan Double Super | Limited Oud",
"كلمنتان بونتيانك فرز للنخبة": "Pontianak Clementan Elite Selection",
"كلمنتان بونتيانك فرز للنخبة | Limited Oud": "Pontianak Clementan Elite Selection | Limited Oud",
"عود سيلاني قديم": "Old Ceylon Oud",
"عود سيلاني قديم | Limited Oud": "Old Ceylon Oud | Limited Oud",
"ستاند المناسبات": "Event Stand",
"ستاند المناسبات | Limited Oud": "Event Stand | Limited Oud",
};

  function getLang() {
    try { return localStorage.getItem(LANG_KEY) || "ar"; }
    catch (e) { return "ar"; }
  }
  function setLangStorage(lang) {
    try { localStorage.setItem(LANG_KEY, lang); } catch (e) {}
  }

  function setDocDirection(lang) {
    var html = document.documentElement;
    html.setAttribute("lang", lang === "en" ? "en" : "ar");
    html.setAttribute("dir", lang === "en" ? "ltr" : "rtl");
  }

  /* ---------- core string translator (handles currency + exact + truncated) ---------- */
  function translateCore(core, lang) {
    if (lang === "ar") return null; // caller restores original directly
    var m = core.match(/^([\d,]+)\s*ر\.ق$/);
    if (m) return m[1] + " QAR";
    if (Object.prototype.hasOwnProperty.call(DICT, core)) return DICT[core];
    if (core.slice(-1) === "…") {
      var prefix = core.slice(0, -1);
      for (var key in DICT) {
        if (DICT.hasOwnProperty(key) && key.indexOf(prefix) === 0) {
          var en = DICT[key];
          return en.length > 95 ? en.slice(0, 92).replace(/\s+\S*$/, "") + "…" : en;
        }
      }
    }
    return null; // no translation found — leave untouched
  }

  function applyToTextNode(node, lang) {
    if (node.__arOriginal === undefined) node.__arOriginal = node.nodeValue;
    var original = node.__arOriginal;
    if (lang === "ar") { node.nodeValue = original; return; }
    var lead = (original.match(/^\s*/) || [""])[0];
    var trail = (original.match(/\s*$/) || [""])[0];
    var core = original.trim();
    if (!core) return;
    var translated = translateCore(core, lang);
    node.nodeValue = translated !== null ? (lead + translated + trail) : original;
  }

  var ATTRS = ["aria-label", "title", "placeholder", "alt"];
  function applyToAttr(el, attr, lang) {
    var storeKey = "__ar_" + attr;
    if (!el.hasAttribute(attr)) return;
    if (el[storeKey] === undefined) el[storeKey] = el.getAttribute(attr);
    var original = el[storeKey];
    if (lang === "ar") { el.setAttribute(attr, original); return; }
    var translated = translateCore(original.trim(), lang);
    el.setAttribute(attr, translated !== null ? translated : original);
  }

  function applyToHead(lang) {
    var titleEl = document.querySelector("title");
    if (titleEl) applyToTextNode(titleEl.firstChild || titleEl.appendChild(document.createTextNode("")), lang);
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      if (metaDesc.__arContent === undefined) metaDesc.__arContent = metaDesc.getAttribute("content") || "";
      var original = metaDesc.__arContent;
      if (lang === "ar") { metaDesc.setAttribute("content", original); }
      else {
        var t = translateCore(original.trim(), lang);
        metaDesc.setAttribute("content", t !== null ? t : original);
      }
    }
  }

  function apply() {
    if (window.LO_EXTRA_DICT && !apply.__merged) { for (var k in window.LO_EXTRA_DICT) { if (!DICT[k]) DICT[k] = window.LO_EXTRA_DICT[k]; } apply.__merged = true; }
    var lang = getLang();
    setDocDirection(lang);
    applyToHead(lang);
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
    var node;
    var nodes = [];
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach(function (n) { applyToTextNode(n, lang); });
    var elWalker = document.body.querySelectorAll("*");
    elWalker.forEach(function (el) {
      ATTRS.forEach(function (attr) { applyToAttr(el, attr, lang); });
    });
    updateSwitchLabel(lang);
  }

  function updateSwitchLabel(lang) {
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.textContent = lang === "en" ? "العربية" : "English";
      btn.setAttribute("aria-label", lang === "en" ? "التبديل إلى العربية" : "Switch to English");
    });
  }

  function toggleLang() {
    var next = getLang() === "en" ? "ar" : "en";
    setLangStorage(next);
    apply();
  }

  document.addEventListener("DOMContentLoaded", function () {
    apply();
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      btn.addEventListener("click", toggleLang);
    });
  });

  window.LO_I18N = { apply: apply, getLang: getLang, toggleLang: toggleLang };
})();
