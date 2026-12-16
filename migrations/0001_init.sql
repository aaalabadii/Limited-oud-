-- Limited Oud — قاعدة البيانات (Cloudflare D1)
-- كل الجداول تُنشأ فقط إذا ما كانت موجودة، فتشغيل الملف مرتين آمن.

-- المنتجات
CREATE TABLE IF NOT EXISTS products (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  slug           TEXT    NOT NULL UNIQUE,
  name_ar        TEXT    NOT NULL,
  name_en        TEXT    NOT NULL DEFAULT '',
  category       TEXT    NOT NULL CHECK (category IN ('perfume','musk','oilbrand','oud','gift')),
  description_ar TEXT    NOT NULL DEFAULT '',
  description_en TEXT    NOT NULL DEFAULT '',
  image          TEXT    NOT NULL DEFAULT '',
  is_hidden      INTEGER NOT NULL DEFAULT 0 CHECK (is_hidden IN (0,1)),
  is_featured    INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0,1)),
  sort_order     INTEGER NOT NULL DEFAULT 0,
  created_at     INTEGER NOT NULL,
  updated_at     INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_products_cat_sort ON products (category, sort_order);
CREATE INDEX IF NOT EXISTS idx_products_sort ON products (sort_order);

-- أحجام وأسعار كل منتج (سعر قطر بالريال، سعر الكويت بالدينار؛ الفاضي = غير متوفر بهالدولة)
CREATE TABLE IF NOT EXISTS product_sizes (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  label_ar   TEXT    NOT NULL DEFAULT '',
  label_en   TEXT    NOT NULL DEFAULT '',
  price_qa   REAL    CHECK (price_qa IS NULL OR price_qa > 0),
  price_kw   REAL    CHECK (price_kw IS NULL OR price_kw > 0),
  sort_order INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_sizes_product ON product_sizes (product_id, sort_order);

-- الصور المرفوعة من لوحة التحكم (تُستخدم فقط إذا ما كان R2 مربوط)
CREATE TABLE IF NOT EXISTS images (
  id           TEXT    PRIMARY KEY,
  content_type TEXT    NOT NULL,
  size         INTEGER NOT NULL,
  data         BLOB    NOT NULL,
  created_at   INTEGER NOT NULL
);

-- الطلبات
CREATE TABLE IF NOT EXISTS orders (
  id             TEXT    PRIMARY KEY,
  created_at     INTEGER NOT NULL,
  updated_at     INTEGER NOT NULL,
  country        TEXT    NOT NULL CHECK (country IN ('QA','KW')),
  currency       TEXT    NOT NULL CHECK (currency IN ('QAR','KWD')),
  status         TEXT    NOT NULL DEFAULT 'new' CHECK (status IN ('new','confirmed','preparing','shipped','delivered','cancelled')),
  payment_method TEXT    NOT NULL DEFAULT 'cod',
  payment_status TEXT    NOT NULL DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid','pending','paid','failed','refunded')),
  payment_ref    TEXT,
  subtotal       REAL    NOT NULL,
  shipping       REAL    NOT NULL DEFAULT 0,
  total          REAL    NOT NULL,
  customer_name  TEXT    NOT NULL,
  phone          TEXT    NOT NULL,
  email          TEXT    NOT NULL DEFAULT '',
  area           TEXT    NOT NULL DEFAULT '',
  address        TEXT    NOT NULL DEFAULT '',
  notes          TEXT    NOT NULL DEFAULT '',
  admin_note     TEXT    NOT NULL DEFAULT '',
  lang           TEXT    NOT NULL DEFAULT 'ar',
  view_key       TEXT    NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_orders_created ON orders (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders (status, created_at DESC);

CREATE TABLE IF NOT EXISTS order_items (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id   TEXT    NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INTEGER,
  slug       TEXT    NOT NULL,
  name       TEXT    NOT NULL,
  size_label TEXT    NOT NULL DEFAULT '',
  unit_price REAL    NOT NULL,
  qty        INTEGER NOT NULL CHECK (qty > 0),
  line_total REAL    NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_items_order ON order_items (order_id);

-- رسائل نموذج "تواصل معنا"
CREATE TABLE IF NOT EXISTS messages (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at INTEGER NOT NULL,
  name       TEXT    NOT NULL,
  phone      TEXT    NOT NULL DEFAULT '',
  email      TEXT    NOT NULL DEFAULT '',
  body       TEXT    NOT NULL,
  is_read    INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_messages_created ON messages (created_at DESC);

-- إعدادات المتجر الظاهرة للزوار (واتساب، انستقرام، شريط الإعلان...)
CREATE TABLE IF NOT EXISTS settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- جلسات دخول لوحة التحكم (نخزّن بصمة الرمز فقط، مش الرمز نفسه)
CREATE TABLE IF NOT EXISTS admin_sessions (
  token_hash TEXT    PRIMARY KEY,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

-- محاولات الدخول الفاشلة (للحماية من التخمين)
CREATE TABLE IF NOT EXISTS login_attempts (
  ip TEXT    NOT NULL,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_login_attempts ON login_attempts (ip, ts);

-- معلومات داخلية (نسخة القاعدة، هل تم نقل البيانات القديمة...)
CREATE TABLE IF NOT EXISTS meta (
  k TEXT PRIMARY KEY,
  v TEXT NOT NULL
);
