// server.js
// السيرفر هذا هو "صندوق الكاش" لموقع Limited Oud.
// شغلته: يستقبل الطلب من الموقع، يتأكد من السعر الصحيح، ثم يطلب من
// شركة ماي فاتورة (MyFatoorah) إنشاء رابط دفع حقيقي، ويرجّعه للموقع.

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");
const products = require("./products.json");

const app = express();
app.use(cors());
app.use(express.json());

// إعدادات ماي فاتورة تُقرأ من "متغيرات البيئة" (Environment Variables)
// هذه القيم نحطها لاحقًا داخل لوحة تحكم Render، مش داخل الكود نفسه — أأمن هيك.
const MYFATOORAH_API_KEY = process.env.MYFATOORAH_API_KEY;
const MYFATOORAH_TEST_MODE = process.env.MYFATOORAH_TEST_MODE !== "false"; // افتراضيًا تجريبي
const MYFATOORAH_BASE_URL = MYFATOORAH_TEST_MODE
  ? "https://apitest.myfatoorah.com"
  : "https://api.myfatoorah.com";

// رابط الموقع الأصلي (نحطه بعدين بمتغير بيئة كمان)
const SITE_URL = process.env.SITE_URL || "https://example.com";

// صفحة بسيطة للتأكد إن السيرفر شغال (لو فتحت الرابط الرئيسي بالمتصفح)
app.get("/", (req, res) => {
  res.send("Limited Oud backend is running.");
});

// هذا هو المسار اللي موقعك (checkout.html) بيرسل عليه الطلب
app.post("/api/orders", async (req, res) => {
  try {
    const body = req.body || {};
    const items = Array.isArray(body.items) ? body.items : [];
    const customer = body.customer || {};

    if (items.length === 0) {
      return res.status(400).json({ error: "السلة فارغة." });
    }

    // نحسب المجموع الحقيقي من عندنا (مش من الموقع) — حماية من التلاعب بالسعر
    let realTotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = products[item.slug];
      if (!product) {
        return res.status(400).json({ error: `منتج غير معروف: ${item.slug}` });
      }
      const qty = Math.max(1, parseInt(item.qty, 10) || 1);
      const lineTotal = product.price * qty;
      realTotal += lineTotal;
      validatedItems.push({
        ItemName: `${product.name} (${product.size})`,
        Quantity: qty,
        UnitPrice: product.price,
      });
    }

    if (!MYFATOORAH_API_KEY) {
      return res.status(500).json({
        error: "لم يتم إعداد مفتاح ماي فاتورة بعد على السيرفر.",
      });
    }

    // نطلب من ماي فاتورة إنشاء رابط دفع حقيقي (SendPayment)
    const mfResponse = await fetch(`${MYFATOORAH_BASE_URL}/v2/SendPayment`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${MYFATOORAH_API_KEY}`,
      },
      body: JSON.stringify({
        CustomerName: customer.name || "عميل",
        CustomerEmail: customer.email || undefined,
        CustomerMobile: customer.phone || undefined,
        InvoiceValue: realTotal,
        DisplayCurrencyIso: "QAR",
        NotificationOption: "LNK",
        Language: "ar",
        CustomerReference: `order-${Date.now()}`,
        CallBackUrl: `${SITE_URL}/checkout.html?status=success`,
        ErrorUrl: `${SITE_URL}/checkout.html?status=error`,
        InvoiceItems: validatedItems,
      }),
    });

    const mfData = await mfResponse.json();

    if (!mfData.IsSuccess) {
      console.error("MyFatoorah error:", mfData);
      return res.status(502).json({
        error: "تعذّر إنشاء رابط الدفع. حاول مرة أخرى لاحقًا.",
      });
    }

    // هذا هو الشكل اللي موقعك أصلاً يتوقعه (payment_url)
    return res.json({
      payment_url: mfData.Data.InvoiceURL,
    });
  } catch (err) {
    console.error("Order error:", err);
    return res.status(500).json({ error: "حدث خطأ غير متوقع." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Limited Oud backend running on port ${PORT}`);
});
