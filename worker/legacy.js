// التخزين القديم (قبل D1). باقي فقط عشان ننقل منه أي بيانات قديمة لـ D1 مرة وحدة.
// لا تحذف هذا الملف ولا الربط STORE من wrangler.jsonc إلا بعد التأكد إن النقل تم.
import { DurableObject } from "cloudflare:workers";

export class Store extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS products (slug TEXT PRIMARY KEY, sort INTEGER, data TEXT)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, type TEXT, data BLOB)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, created INTEGER, status TEXT, pay TEXT, data TEXT)`);
    this.sql.exec(`CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT)`);
  }
  exportAll() {
    const seeded = this.sql.exec(`SELECT v FROM meta WHERE k='seeded'`).toArray().length > 0;
    if (!seeded) return { products: [], orders: [], images: [] };
    return {
      products: this.sql.exec(`SELECT data FROM products ORDER BY sort, slug`).toArray().map((r) => JSON.parse(r.data)),
      orders: this.sql.exec(`SELECT data FROM orders ORDER BY created`).toArray().map((r) => JSON.parse(r.data)),
      images: this.sql.exec(`SELECT id, type, data FROM images`).toArray().map((r) => ({ id: r.id, type: r.type, data: r.data })),
    };
  }
}
