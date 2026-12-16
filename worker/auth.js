// دخول لوحة التحكم: كلمة السر من إعدادات Cloudflare السرية، والجلسات محفوظة بالقاعدة
import { HttpError, cookies, randomToken, safeEqual, sha256Hex } from "./lib.js";

const COOKIE = "lo_admin";
const SESSION_MS = 7 * 864e5;
const WINDOW_MS = 15 * 60e3;
const MAX_FAILS = 8;

const clientIp = (req) => req.headers.get("cf-connecting-ip") || "local";

function sessionCookie(token, maxAgeSec, secure) {
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeSec}${secure ? "; Secure" : ""}`;
}

export async function login(env, req, password) {
  if (!env.ADMIN_PASSWORD || env.ADMIN_PASSWORD.length < 8) throw new HttpError(503, "لازم تضيف ADMIN_PASSWORD (8 أحرف على الأقل) بإعدادات Cloudflare أولًا");
  const ip = clientIp(req);
  const now = Date.now();
  const fails = await env.DB.prepare("SELECT COUNT(*) AS n FROM login_attempts WHERE ip = ? AND ts > ?").bind(ip, now - WINDOW_MS).first("n");
  if (fails >= MAX_FAILS) throw new HttpError(429, "محاولات كثيرة، انتظر 15 دقيقة وحاول مرة أخرى");
  const ok = await safeEqual(String(password || ""), env.ADMIN_PASSWORD);
  if (!ok) {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO login_attempts (ip, ts) VALUES (?, ?)").bind(ip, now),
      env.DB.prepare("DELETE FROM login_attempts WHERE ts < ?").bind(now - 864e5),
    ]);
    await new Promise((r) => setTimeout(r, 500));
    throw new HttpError(401, "كلمة السر غير صحيحة");
  }
  const token = randomToken(32);
  await env.DB.batch([
    env.DB.prepare("INSERT INTO admin_sessions (token_hash, created_at, expires_at) VALUES (?,?,?)").bind(await sha256Hex(token), now, now + SESSION_MS),
    env.DB.prepare("DELETE FROM admin_sessions WHERE expires_at < ?").bind(now),
    env.DB.prepare("DELETE FROM login_attempts WHERE ip = ?").bind(ip),
  ]);
  return sessionCookie(token, SESSION_MS / 1000, new URL(req.url).protocol === "https:");
}

export async function logout(env, req) {
  const token = cookies(req)[COOKIE];
  if (token) await env.DB.prepare("DELETE FROM admin_sessions WHERE token_hash = ?").bind(await sha256Hex(token)).run();
  return sessionCookie("", 0, new URL(req.url).protocol === "https:");
}

/** يتحقق من الجلسة على الخادم لكل طلب إداري */
export async function requireAdmin(env, req) {
  // حماية إضافية من الطلبات المزورة من مواقع أخرى
  if (req.method !== "GET") {
    const origin = req.headers.get("origin");
    if (origin && origin !== new URL(req.url).origin) throw new HttpError(403, "طلب غير مسموح");
    if (req.headers.get("x-lo-admin") !== "1") throw new HttpError(403, "طلب غير مسموح");
  }
  const token = cookies(req)[COOKIE];
  if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new HttpError(401, "سجّل الدخول من جديد");
  const row = await env.DB.prepare("SELECT expires_at FROM admin_sessions WHERE token_hash = ?").bind(await sha256Hex(token)).first();
  if (!row || row.expires_at < Date.now()) throw new HttpError(401, "انتهت الجلسة، سجّل الدخول من جديد");
}
