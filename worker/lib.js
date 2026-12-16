// أدوات مشتركة صغيرة يستخدمها باقي الخادم

export const CATEGORIES = ["perfume", "musk", "oilbrand", "oud", "gift"];
export const COUNTRIES = {
  QA: { currency: "QAR", phone: "+974", decimals: 2 },
  KW: { currency: "KWD", phone: "+965", decimals: 3 },
};
export const ORDER_STATUSES = ["new", "confirmed", "preparing", "shipped", "delivered", "cancelled"];
export const PAYMENT_STATUSES = ["unpaid", "pending", "paid", "failed", "refunded"];

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const round = (n, d = 3) => {
  const f = 10 ** d;
  return Math.round(Number(n) * f) / f;
};

export const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "x-frame-options": "DENY",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()",
};

export const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; " +
  "font-src 'self'; img-src 'self' data: blob:; connect-src 'self'; " +
  "frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'";

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...SECURITY_HEADERS, ...headers },
  });
}

export function html(body, status = 200, headers = {}) {
  return new Response(body, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-cache",
      "content-security-policy": CSP,
      ...SECURITY_HEADERS,
      ...headers,
    },
  });
}

export class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** يقرأ JSON من الطلب مع حد أقصى للحجم */
export async function readJson(req, maxBytes = 32_000) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > maxBytes) throw new HttpError(413, "too_large");
  const text = await req.text();
  if (text.length > maxBytes) throw new HttpError(413, "too_large");
  try {
    const v = JSON.parse(text || "{}");
    if (!v || typeof v !== "object" || Array.isArray(v)) throw 0;
    return v;
  } catch {
    throw new HttpError(400, "bad_json");
  }
}

export const str = (v, max = 200) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);

export function cookies(req) {
  const out = {};
  for (const part of (req.headers.get("cookie") || "").split(";")) {
    const i = part.indexOf("=");
    if (i > 0) out[part.slice(0, i).trim()] = decodeURIComponent(part.slice(i + 1).trim());
  }
  return out;
}

export function slugify(s) {
  return String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
}

export async function sha256Hex(text) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function randomToken(bytes = 32) {
  const a = crypto.getRandomValues(new Uint8Array(bytes));
  return [...a].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** مقارنة نصوص بزمن ثابت (للحماية من هجمات التوقيت) */
export async function safeEqual(a, b) {
  const [x, y] = await Promise.all([sha256Hex("x" + a), sha256Hex("x" + b)]);
  let r = 0;
  for (let i = 0; i < x.length; i++) r |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return r === 0 && a.length === b.length;
}

export function fmtNumber(n, country) {
  const d = COUNTRIES[country]?.decimals ?? 2;
  const v = round(n, d);
  return Number.isInteger(v) ? String(v) : v.toFixed(d).replace(/0+$/, "").replace(/\.$/, "");
}
