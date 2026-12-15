// Limited Oud — config.js
// عدّل هنا فقط عند ربط الموقع باستضافة حقيقية + API خلفي.
//
// كيف يعمل: main.js يقرأ هذه القيم قبل أي طلب. طالما API_BASE_URL فارغ،
// يعمل الموقع محليًا بالكامل (السلة تُحفظ في localStorage والطلب يُعتبر
// "تجريبيًا" بدون إرسال فعلي) — بمجرد تعبئة الرابط، تتحول عملية الدفع
// تلقائيًا لاستدعاء الـ API الحقيقي دون أي تعديل إضافي على صفحات الموقع.

window.LO_CONFIG = {
  // رابط الـ API الخاص بالمتجر بعد الاستضافة، مثال:
  // "https://api.limitedoud.com" — اتركه فارغًا "" أثناء التطوير المحلي.
  // على الاستضافة الحقيقية: نفس رابط الموقع (الخادم والموقع بمكان واحد على Cloudflare)
  API_BASE_URL: (location.protocol === "http:" || location.protocol === "https:") ? location.origin : "",

  // نقاط النهاية المتوقعة على الخادم (عدّل المسارات لتطابق الـ API الفعلي):
  ENDPOINTS: {
    PRODUCTS: "/api/products",       // GET  — قائمة/تفاصيل المنتجات (اختياري، حاليًا المنتجات ثابتة في HTML)
    CREATE_ORDER: "/api/orders",     // POST — إنشاء طلب جديد من محتوى السلة
    PAYMENT_INIT: "/api/payments/init" // POST — بدء عملية الدفع، يُتوقع أن يُرجع رابط بوابة الدفع (checkout_url)
  },

  // اسم مزود الدفع المستقبلي (مثال: "stripe" أو "tap" أو "moyasar") — إعلامي فقط،
  // الاستخدام الفعلي يتم من جهة الخادم بعد إرسال الطلب.
  PAYMENT_PROVIDER: "myfatoorah",

  CURRENCY: "QAR",
  COUNTRY: "QA"
};
