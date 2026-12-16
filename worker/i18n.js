// نصوص الموقع بالعربي والإنجليزي — أي نص ظاهر للزائر موجود هنا
import { fmtNumber } from "./lib.js";

const T = {
  // عام
  brand_tag: ["عود فاخر للذوق الرفيع", "Fine oud for refined taste"],
  nav_home: ["الرئيسية", "Home"],
  nav_shop: ["المتجر", "Shop"],
  nav_about: ["قصتنا", "Our Story"],
  nav_contact: ["تواصل معنا", "Contact"],
  menu: ["القائمة", "Menu"],
  close: ["إغلاق", "Close"],
  cart: ["السلة", "Cart"],
  search: ["بحث", "Search"],
  search_ph: ["ابحث عن عود، دهن، مسك...", "Search oud, oils, musk..."],
  lang_switch: ["English", "العربية"],
  lang_switch_aria: ["Switch to English", "التبديل إلى العربية"],
  skip: ["تخطَّ إلى المحتوى", "Skip to content"],
  deliver_to: ["التوصيل إلى", "Deliver to"],
  country_QA: ["قطر", "Qatar"],
  country_KW: ["الكويت", "Kuwait"],
  currency_QA: ["ر.ق", "QAR"],
  currency_KW: ["د.ك", "KWD"],
  from: ["ابتداءً من", "From"],
  add_to_cart: ["أضف إلى السلة", "Add to cart"],
  added: ["تمت الإضافة إلى السلة", "Added to your cart"],
  view_cart: ["عرض السلة", "View cart"],
  unavailable_here: ["غير متوفر في {c} حاليًا", "Currently unavailable in {c}"],
  free: ["مجاني", "Free"],
  breadcrumb_home: ["الرئيسية", "Home"],
  whatsapp: ["واتساب", "WhatsApp"],
  instagram: ["انستقرام", "Instagram"],
  view_all: ["عرض الكل", "View all"],
  products_count: ["{n} منتج", "{n} products"],

  // التصنيفات
  cat_all: ["الكل", "All"],
  cat_perfume: ["عطور", "Perfumes"],
  cat_musk: ["مسك", "Musk"],
  cat_oilbrand: ["أدهان عود", "Oud Oils"],
  cat_oud: ["بخور وعود خام", "Raw Oud & Bakhoor"],
  cat_gift: ["مجموعات وهدايا", "Gift Sets & Events"],
  catd_perfume: ["تركيبات عطرية بتوقيع Limited Oud", "Signature Limited Oud blends"],
  catd_musk: ["مسك نقي بأوزان التولة", "Pure musk by the tola"],
  catd_oilbrand: ["أدهان عود أصيلة من أشهر المناشئ", "Authentic oud oils from renowned origins"],
  catd_oud: ["عود خام مختار: هندي، فيتنامي، كمبودي وأكثر", "Selected raw oud: Indian, Vietnamese, Cambodian & more"],
  catd_gift: ["ستاند ضيافة العود لمناسباتكم", "Oud hospitality stand for your occasions"],

  // الرئيسية
  home_title: ["Limited Oud | عطور وعود فاخر في قطر والكويت", "Limited Oud | Luxury Oud & Perfumes in Qatar and Kuwait"],
  home_desc: [
    "Limited Oud — عود خام فاخر، أدهان عود أصيلة، مسك وعطور مختارة بعناية، مع توصيل داخل قطر والكويت.",
    "Limited Oud — fine raw oud, authentic oud oils, musk and carefully selected perfumes, delivered across Qatar and Kuwait.",
  ],
  hero_eyebrow: ["LIMITED OUD", "LIMITED OUD"],
  hero_title: ["عطور صُممت<br>لتترك أثرًا", "Fragrances crafted<br>to leave a mark"],
  hero_text: [
    "عود فاخر للذوق الرفيع — أدهان عود أصيلة، عطور مركّبة بعناية، ومجموعات تُختار لتُروى قصتها لا لتُنسى رائحتها.",
    "Fine oud for refined taste — authentic oud oils, carefully composed perfumes, and pieces chosen to tell a story, not just to be remembered by scent.",
  ],
  hero_cta: ["تسوّق الآن", "Shop now"],
  hero_cta2: ["قصتنا", "Our story"],
  trust_licensed: ["مرخّص من وزارة التجارة والصناعة", "Licensed by the Ministry of Commerce & Industry"],
  trust_shipping: ["توصيل داخل قطر والكويت", "Delivery across Qatar & Kuwait"],
  trust_exchange: ["استبدال خلال 3 أيام", "3-day exchange"],
  trust_cod: ["الدفع عند الاستلام", "Cash on delivery"],
  sec_collections: ["تسوّق حسب الفئة", "Shop by category"],
  sec_featured: ["مختارات Limited Oud", "Limited Oud Selection"],
  sec_featured_sub: ["قطع نوصي بها لمن يبحث عن التميّز.", "Pieces we recommend for those who seek distinction."],
  story_eyebrow: ["OUR STORY", "OUR STORY"],
  story_title: ["رحلة في عالم العطر والعود", "A journey into fragrance and oud"],
  story_p1: [
    "بدأت Limited Oud من شغف حقيقي بالعود الأصيل، وسعي دؤوب للوصول إلى أدق الخامات من غابات الهند وفيتنام وكمبوديا ولاوس، لنقدّم لكم تجربة فاخرة تليق بذوقكم.",
    "Limited Oud began with a genuine passion for authentic oud and a relentless pursuit of the finest materials from the forests of India, Vietnam, Cambodia and Laos — to offer you a luxurious experience worthy of your taste.",
  ],
  story_p2: [
    "كل قطعة عود وكل قطرة دهن تمرّ بعناية فائقة قبل أن تصل إليكم، لتحمل معها عبق الأصالة وفخامة التفاصيل.",
    "Every piece of oud and every drop of oil is handled with great care before it reaches you, carrying the essence of authenticity and the luxury of detail.",
  ],
  story_cta: ["اقرأ المزيد", "Read more"],
  notes_title: ["رحلة العطر", "The fragrance journey"],
  notes_sub: ["كل عطر يُروى على ثلاث طبقات متتالية، تتكشف مع الوقت لتمنحك تجربة متكاملة.", "Every fragrance unfolds in three successive layers, revealing itself over time for a complete experience."],
  note1_t: ["الافتتاحية", "Top notes"],
  note1_d: ["أولى الانطباعات — نضارة تلامس الحواس فور الاستخدام.", "The first impression — a freshness that touches the senses on application."],
  note2_t: ["قلب العطر", "Heart notes"],
  note2_d: ["جوهر الرائحة، حيث تتكشف الشخصية الحقيقية للعطر.", "The essence of the scent, where its true character unfolds."],
  note3_t: ["القاعدة", "Base notes"],
  note3_d: ["الأثر الذي يبقى، ثبات دافئ يرافقك لساعات طويلة.", "The trail that remains — a warm longevity that stays with you for hours."],
  why_title: ["لماذا Limited Oud", "Why Limited Oud"],
  why1_t: ["جودة عالية", "High quality"],
  why1_d: ["خامات مختارة من أرقى غابات العود حول العالم.", "Materials selected from the finest oud forests in the world."],
  why2_t: ["مختارة بعناية", "Carefully selected"],
  why2_d: ["كل قطعة تمر بفحص دقيق قبل أن تصل إليك.", "Every piece is carefully inspected before it reaches you."],
  why3_t: ["تغليف فاخر", "Luxury packaging"],
  why3_d: ["تغليف يليق بفخامة المنتج وقيمة الهدية.", "Packaging worthy of the product and the value of the gift."],
  why4_t: ["خدمة عملاء", "Customer care"],
  why4_d: ["فريق مخصص لمرافقتكم من الاختيار حتى الاستلام.", "A dedicated team with you from selection to delivery."],
  faq_title: ["أسئلة شائعة", "Frequently asked questions"],
  faq1_q: ["ما هي مناطق التوصيل؟", "Where do you deliver?"],
  faq1_a: ["نوفر التوصيل داخل دولة قطر ودولة الكويت. بعض المنتجات متوفرة في قطر فقط، ويظهر ذلك تلقائيًا حسب الدولة التي تختارها.", "We deliver within Qatar and Kuwait. Some products are available in Qatar only — this is shown automatically based on the country you choose."],
  faq2_q: ["ما هي طرق الدفع المتاحة؟", "What payment methods are available?"],
  faq2_a: ["حاليًا الدفع عند الاستلام. الدفع الإلكتروني (فيزا، ماستركارد، Apple Pay، وكي نت في الكويت) سيتوفر قريبًا.", "Currently cash on delivery. Online payment (Visa, Mastercard, Apple Pay, and KNET in Kuwait) is coming soon."],
  faq3_q: ["هل يمكن استبدال المنتج؟", "Can I exchange a product?"],
  faq3_a: ["نعم، يمكن استبدال المنتج خلال 3 أيام من الاستلام بشرط أن يكون بحالته الأصلية وغير مستخدم.", "Yes, products can be exchanged within 3 days of receipt, provided they are in their original, unused condition."],
  faq4_q: ["كم تستغرق مدة التوصيل؟", "How long does delivery take?"],
  faq4_a: ["عادة ما يصل طلبكم خلال 1-3 أيام عمل داخل قطر. في الكويت يتواصل معكم فريقنا لتأكيد موعد التوصيل.", "Orders usually arrive within 1–3 business days in Qatar. In Kuwait, our team will contact you to confirm the delivery time."],
  faq5_q: ["هل المنتجات أصلية؟", "Are the products authentic?"],
  faq5_a: ["جميع منتجاتنا مصدرها مباشر من الخامات الأصيلة، ونحن مرخصون من وزارة التجارة والصناعة.", "All our products are sourced directly from authentic materials, and we are licensed by the Ministry of Commerce and Industry."],
  cta_title: ["تحتاج مساعدة في الاختيار؟", "Need help choosing?"],
  cta_text: ["فريقنا يسعد بمساعدتك في اختيار العود أو الدهن المناسب لذوقك أو لهديتك.", "Our team will gladly help you choose the right oud or oil for your taste or your gift."],
  cta_btn: ["تحدث معنا على واتساب", "Chat with us on WhatsApp"],

  // المتجر
  shop_title: ["المتجر", "Shop"],
  shop_desc: ["تصفح جميع منتجات Limited Oud — عطور، مسك، أدهان عود، عود وبخور، ومناسبات.", "Browse all Limited Oud products — perfumes, musk, oud oils, oud & bakhoor, and events."],
  shop_heading: ["اكتشف مجموعتنا", "Discover our collection"],
  sort: ["ترتيب", "Sort"],
  sort_default: ["المقترح", "Recommended"],
  sort_asc: ["السعر: من الأقل", "Price: low to high"],
  sort_desc: ["السعر: من الأعلى", "Price: high to low"],
  sort_name: ["الاسم", "Name"],
  results: ["{n} منتج", "{n} products"],
  no_results: ["لا توجد منتجات مطابقة.", "No matching products."],
  no_results_hint: ["جرّب كلمة بحث أخرى أو اختر فئة مختلفة.", "Try another search term or a different category."],
  clear_filters: ["عرض كل المنتجات", "Show all products"],
  kw_note: ["تعرض الآن المنتجات المتوفرة للتوصيل داخل الكويت.", "Showing products available for delivery in Kuwait."],
  kw_note_switch: ["التسوق من قطر؟", "Shopping from Qatar?"],

  // المنتج
  size: ["الحجم", "Size"],
  qty: ["الكمية", "Quantity"],
  decrease: ["إنقاص", "Decrease"],
  increase: ["زيادة", "Increase"],
  ask_whatsapp: ["اسأل عن المنتج عبر واتساب", "Ask about it on WhatsApp"],
  wa_product_msg: ["مرحبًا، أود الاستفسار عن: {p}", "Hello, I'd like to ask about: {p}"],
  details: ["التفاصيل", "Details"],
  shipping_exchange: ["الشحن والاستبدال", "Shipping & exchange"],
  ship_line_QA: ["توصيل داخل قطر خلال 1-3 أيام عمل.", "Delivery within Qatar in 1–3 business days."],
  ship_line_KW: ["توصيل داخل الكويت، ويتواصل فريقنا لتأكيد الموعد.", "Delivery within Kuwait; our team will confirm the time."],
  exchange_line: ["استبدال خلال 3 أيام من الاستلام بشرط الحالة الأصلية.", "Exchange within 3 days of receipt in original condition."],
  related: ["قد يعجبك أيضًا", "You may also like"],
  tola_hint: ["التولة ≈ 11.7 غرام", "1 tola ≈ 11.7 g"],
  unavailable_note: ["هذا المنتج غير متوفر حاليًا للتوصيل داخل {c}. تواصل معنا لمعرفة البدائل.", "This product isn't currently available for delivery in {c}. Contact us for alternatives."],
  switch_country: ["التسوق من {c}", "Shop from {c}"],

  // السلة
  cart_title: ["سلة المشتريات", "Shopping cart"],
  cart_empty: ["سلتك فارغة حاليًا", "Your cart is empty"],
  cart_empty_hint: ["اكتشف مختاراتنا من العود والأدهان والعطور.", "Discover our selection of oud, oils and perfumes."],
  browse_shop: ["تصفح المتجر", "Browse the shop"],
  remove: ["إزالة", "Remove"],
  subtotal: ["المجموع الفرعي", "Subtotal"],
  shipping: ["الشحن", "Shipping"],
  total: ["الإجمالي", "Total"],
  checkout: ["إتمام الطلب", "Checkout"],
  continue_shopping: ["متابعة التسوق", "Continue shopping"],
  cart_loading: ["جاري تحميل السلة...", "Loading your cart..."],
  cart_removed_items: ["تمت إزالة منتجات غير متوفرة في {c} من سلتك.", "Items unavailable in {c} were removed from your cart."],
  cart_error: ["تعذّر تحميل السلة. تأكد من اتصالك وحاول مرة أخرى.", "Couldn't load your cart. Check your connection and try again."],
  retry: ["إعادة المحاولة", "Try again"],
  order_summary: ["ملخص الطلب", "Order summary"],

  // إتمام الطلب
  checkout_title: ["إتمام الطلب", "Checkout"],
  contact_info: ["بيانات التواصل", "Contact details"],
  delivery_info: ["عنوان التوصيل", "Delivery address"],
  payment: ["طريقة الدفع", "Payment"],
  full_name: ["الاسم الكامل", "Full name"],
  phone: ["رقم الهاتف", "Phone number"],
  email_opt: ["البريد الإلكتروني (اختياري)", "Email (optional)"],
  country: ["الدولة", "Country"],
  area: ["المنطقة", "Area"],
  address: ["العنوان التفصيلي", "Detailed address"],
  address_ph: ["المنطقة، الشارع، رقم المبنى، أقرب معلم", "Zone, street, building no., nearest landmark"],
  notes_opt: ["ملاحظات على الطلب (اختياري)", "Order notes (optional)"],
  cod: ["الدفع عند الاستلام", "Cash on delivery"],
  cod_hint: ["ادفع نقدًا عند استلام طلبك.", "Pay in cash when you receive your order."],
  online_soon: ["الدفع الإلكتروني — قريبًا", "Online payment — coming soon"],
  place_order: ["تأكيد الطلب", "Place order"],
  placing: ["جاري إرسال الطلب...", "Placing your order..."],
  agree: ["بتأكيد الطلب فإنك توافق على", "By placing your order you agree to the"],
  required: ["هذا الحقل مطلوب", "This field is required"],
  err_phone: ["أدخل رقم هاتف صحيح", "Enter a valid phone number"],
  err_email: ["أدخل بريدًا إلكترونيًا صحيحًا", "Enter a valid email"],
  err_generic: ["حدث خطأ، حاول مرة أخرى.", "Something went wrong, please try again."],
  err_network: ["تعذّر الاتصال. تأكد من الإنترنت وحاول مرة أخرى.", "Connection failed. Check your internet and try again."],
  checkout_empty: ["سلتك فارغة، أضف منتجات أولًا.", "Your cart is empty — add products first."],

  // تأكيد الطلب
  order_title: ["تم استلام طلبك", "Order received"],
  order_thanks: ["شكرًا لك {n}! سيتواصل معك فريقنا قريبًا لتأكيد الطلب والتوصيل.", "Thank you {n}! Our team will contact you shortly to confirm your order and delivery."],
  order_number: ["رقم الطلب", "Order number"],
  order_wa: ["أرسل تفاصيل الطلب عبر واتساب", "Send order details on WhatsApp"],
  order_wa_msg: ["مرحبًا، قمت بطلب رقم {id} من موقع Limited Oud.", "Hello, I placed order {id} on the Limited Oud website."],
  order_not_found: ["الطلب غير موجود", "Order not found"],
  order_status: ["حالة الطلب", "Order status"],
  st_new: ["جديد", "New"],
  st_confirmed: ["مؤكد", "Confirmed"],
  st_preparing: ["قيد التجهيز", "Preparing"],
  st_shipped: ["تم الشحن", "Shipped"],
  st_delivered: ["تم التسليم", "Delivered"],
  st_cancelled: ["ملغي", "Cancelled"],

  // من نحن
  about_title: ["قصتنا", "Our story"],
  about_desc: ["قصة علامة Limited Oud للعود الفاخر.", "The story of Limited Oud, a fine oud house."],
  about_p1: [
    "وُلدت Limited Oud من شغف عميق بالعود الأصيل وثقافته العريقة في الخليج. نسعى لانتقاء أدق الخامات من غابات الهند وفيتنام وكمبوديا ولاوس، ومزجها بعناية فائقة لنقدّم عطورًا وأدهانًا تحمل هوية مميزة.",
    "Limited Oud was born from a deep passion for authentic oud and its rich heritage in the Gulf. We source the finest raw materials from the forests of India, Vietnam, Cambodia and Laos, blending them with great care to offer perfumes and oils with a distinctive identity.",
  ],
  about_p2: [
    "نحن مرخصون من وزارة التجارة والصناعة في قطر، ونفخر بخدمة عملائنا في قطر والكويت بتوصيل مخصص وتغليف يليق بقيمة كل قطعة.",
    "We are licensed by the Ministry of Commerce and Industry in Qatar, and we take pride in serving our customers in Qatar and Kuwait with dedicated delivery and packaging worthy of every piece.",
  ],
  about_p3: ["كل منتج يمر بعناية من الاختيار حتى التسليم، لأن التفاصيل هي ما يصنع الفخامة الحقيقية.", "Every product is handled with care from selection to delivery, because it's the details that make true luxury."],
  origins: ["مناشئ العود", "Oud origins"],
  origin_in: ["الهند", "India"],
  origin_vn: ["فيتنام", "Vietnam"],
  origin_kh: ["كمبوديا", "Cambodia"],
  origin_la: ["لاوس", "Laos"],
  origin_th: ["تايلاند", "Thailand"],
  origin_id: ["كاليمانتان", "Kalimantan"],
  why_licensed_t: ["ترخيص رسمي", "Officially licensed"],
  why_licensed_d: ["مرخصون من وزارة التجارة والصناعة.", "Licensed by the Ministry of Commerce and Industry."],

  // تواصل
  contact_title: ["تواصل معنا", "Contact us"],
  contact_desc: ["تواصلوا مع فريق Limited Oud عبر واتساب أو انستقرام أو نموذج المراسلة.", "Reach the Limited Oud team via WhatsApp, Instagram or the message form."],
  contact_lead: ["يسعدنا تواصلكم للاستفسار عن المنتجات أو الطلبات أو حجز ستاند المناسبات.", "We're happy to help with product questions, orders, or booking the event stand."],
  contact_direct: ["تواصل مباشر", "Direct contact"],
  contact_form: ["أرسل لنا رسالة", "Send us a message"],
  name: ["الاسم", "Name"],
  message: ["رسالتك", "Your message"],
  send: ["إرسال الرسالة", "Send message"],
  sending: ["جاري الإرسال...", "Sending..."],
  sent_ok: ["تم إرسال رسالتك بنجاح، سنرد عليك قريبًا.", "Your message has been sent. We'll get back to you soon."],
  phone_or_email: ["أدخل رقم الهاتف أو البريد الإلكتروني لنتمكن من الرد", "Enter a phone number or email so we can reply"],

  // السياسات
  shipping_title: ["سياسة الشحن", "Shipping policy"],
  returns_title: ["سياسة الاستبدال", "Exchange policy"],
  privacy_title: ["سياسة الخصوصية", "Privacy policy"],
  terms_title: ["الشروط والأحكام", "Terms & conditions"],
  policies: ["السياسات", "Policies"],

  // الفوتر
  footer_about: [
    "عود فاخر للذوق الرفيع — أدهان عود، مسك، عطور، وعود خام مختار بعناية. مرخّص من وزارة التجارة والصناعة.",
    "Fine oud for refined taste — oud oils, musk, perfumes and carefully selected raw oud. Licensed by the Ministry of Commerce and Industry.",
  ],
  footer_shop: ["المتجر", "Shop"],
  footer_help: ["المساعدة", "Help"],
  rights: ["© {y} Limited Oud — جميع الحقوق محفوظة", "© {y} Limited Oud — All rights reserved"],

  // 404
  nf_title: ["الصفحة غير موجودة", "Page not found"],
  nf_text: ["يبدو أن الرابط غير صحيح أو أن الصفحة نُقلت.", "The link may be wrong or the page has moved."],
  back_home: ["العودة للرئيسية", "Back to home"],
  err_title: ["حدث خطأ مؤقت", "A temporary error occurred"],
  err_text: ["نعتذر، حدث خطأ أثناء تحميل الصفحة. حاول مرة أخرى بعد قليل.", "Sorry, something went wrong loading this page. Please try again shortly."],

  // اختيار الدولة
  pick_country: ["من أين تتسوّق؟", "Where are you shopping from?"],
  pick_country_sub: ["لنعرض لك الأسعار والمنتجات المتوفرة للتوصيل.", "So we can show prices and products available for delivery."],
};

export function makeT(lang) {
  const i = lang === "en" ? 1 : 0;
  const t = (key, vars) => {
    const e = T[key];
    let s = e ? e[i] : key;
    if (vars) for (const k in vars) s = s.replaceAll("{" + k + "}", vars[k]);
    return s;
  };
  t.lang = lang;
  t.dir = lang === "en" ? "ltr" : "rtl";
  t.money = (n, country) => {
    const v = fmtNumber(n, country);
    return lang === "en" ? `${T["currency_" + country][1]} ${v}` : `${v} ${T["currency_" + country][0]}`;
  };
  return t;
}

/** نصوص يحتاجها الجافاسكربت بالمتصفح */
export function clientStrings(lang) {
  const t = makeT(lang);
  const keys = ["added", "view_cart", "remove", "subtotal", "shipping", "total", "free", "cart_empty", "cart_error", "retry", "required", "err_phone", "err_email",
    "err_generic", "err_network", "placing", "place_order", "sending", "send", "sent_ok", "phone_or_email", "cart_removed_items", "checkout_empty", "decrease", "increase", "unavailable_here", "results", "from", "pick_country", "pick_country_sub", "close", "cart_title"];
  const out = {};
  for (const k of keys) out[k] = t(k);
  out.currency_QA = t("currency_QA");
  out.currency_KW = t("currency_KW");
  out.country_QA = t("country_QA");
  out.country_KW = t("country_KW");
  return out;
}

export const AREAS = {
  QA: [["الدوحة", "Doha"], ["الريان", "Al Rayyan"], ["الوكرة", "Al Wakrah"], ["الخور", "Al Khor"], ["أم صلال", "Umm Salal"], ["الشمال", "Al Shamal"], ["الضعاين", "Al Daayen"], ["الشحانية", "Al Shahaniya"], ["منطقة أخرى", "Other area"]],
  KW: [["العاصمة", "Capital"], ["حولي", "Hawalli"], ["الفروانية", "Farwaniya"], ["مبارك الكبير", "Mubarak Al-Kabeer"], ["الأحمدي", "Ahmadi"], ["الجهراء", "Jahra"], ["منطقة أخرى", "Other area"]],
};
