// =====================================================================
// بوابة الدفع — مؤجلة عمدًا (MyFatoorah لاحقًا)
// =====================================================================
// حاليًا كل الطلبات "الدفع عند الاستلام" (payment_method = 'cod').
// هذا الملف هو المكان الوحيد اللي بيتعامل مع الدفع، ومفصول تمامًا عن
// صفحات الموقع وعن حفظ الطلب. لما يجي وقت ربط ماي فاتورة:
//
//   1) أنشئ ملف  worker/payments/myfatoorah.js  يصدّر كائن بنفس شكل
//      PaymentProvider الموضّح تحت.
//   2) سجّله بـ PROVIDERS تحت.
//   3) ضيف المفاتيح كـ Secrets في Cloudflare (مش بالكود أبدًا):
//        MYFATOORAH_API_KEY_QA, MYFATOORAH_API_KEY_KW, MYFATOORAH_ENV=test|live
//      وضيف  PAYMENT_PROVIDER = "myfatoorah"  بالمتغيرات.
//   4) الخادم بعد إنشاء الطلب بيستدعي startPayment، وبيحوّل الزبون للرابط.
//   5) ماي فاتورة بترجّع الزبون على  /api/payments/return/myfatoorah
//      والخادم بيتحقق من الدفع من عند ماي فاتورة مباشرة (verifyPayment)
//      قبل ما يغيّر payment_status إلى 'paid'. لا نثق بأي قيمة من المتصفح.
//
// ممنوع تخزين أي بيانات بطاقات: الزبون بيدخلها بصفحة ماي فاتورة فقط.
//
// شكل الـ PaymentProvider:
//   {
//     id: "myfatoorah",
//     isConfigured(env, country) -> boolean
//     startPayment(env, { order, items, returnUrl, errorUrl }) -> { redirectUrl, reference }
//     verifyPayment(env, { order, params }) -> { paid: boolean, reference }
//   }
// =====================================================================

const PROVIDERS = {
  // myfatoorah: (await import("./myfatoorah.js")).default,
};

/** يرجّع مزوّد الدفع المفعّل لهالدولة، أو null (يعني الدفع عند الاستلام) */
export function getPaymentProvider(env, country) {
  const p = PROVIDERS[env.PAYMENT_PROVIDER];
  if (!p || !p.isConfigured(env, country)) return null;
  return p;
}
