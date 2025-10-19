const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const cors = require("cors");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3");
const { open } = require("sqlite");

const UPLOAD_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

// multer setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const basename = path
      .basename(file.originalname, ext)
      .replace(/[^a-z0-9_-]/gi, "_");
    cb(null, `${Date.now()}_${basename}${ext}`);
  },
});
const upload = multer({ storage });

async function start() {
  const app = express();
  app.use(cors());
  app.use(bodyParser.json());
  app.use("/uploads", express.static(UPLOAD_DIR)); // serve images

  // open sqlite db (file: shop.db)
  const db = await open({
    filename: path.join(__dirname, "shop.db"),
    driver: sqlite3.Database,
  });

  // initialize tables
  /*await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image TEXT,
      category TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);
*/

  await db.exec("PRAGMA foreign_keys = ON");

  await db.exec(`
    CREATE TABLE IF NOT EXISTS category (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    );
  `);

  await db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image TEXT,
      size TEXT,
      count INTEGER DEFAULT 0,
      category_id INTEGER,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES category(id)
    );
  `);

  /*await db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      total REAL NOT NULL,
      customer_name TEXT,
      customer_email TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(product_id) REFERENCES products(id)
    );
  `);*/

  // OPTIONAL: seed sample data if products table empty
  const row = await db.get("SELECT COUNT(*) as count FROM products");
  if (row.count === 0) {
    console.log("Seeding sample products...");
    const sample = [
      [
        "Red T-Shirt",
        "Comfortable red t-shirt 100% cotton",
        19.99,
        null,
        "Clothing",
      ],
      ["Blue Jeans", "Classic blue jeans, slim fit", 49.99, null, "Clothing"],
      ["Coffee Mug", "Ceramic mug 300ml", 9.5, null, "Home"],
      [
        "Wireless Mouse",
        "Ergonomic wireless mouse",
        29.99,
        null,
        "Electronics",
      ],
    ];
    const stmt = await db.prepare(
      "INSERT INTO products (name, description, price, image, category) VALUES (?, ?, ?, ?, ?)"
    );
    for (const p of sample) await stmt.run(...p);
    await stmt.finalize();
  }

  // --- Routes ---

  // Health
  app.get("/api/health", (req, res) =>
    res.json({ ok: true, time: new Date().toISOString() })
  );

  // List products with filters: search, minPrice, maxPrice, category, limit, offset
  app.get("/api/products", async (req, res) => {
    try {
      const {
        search,
        minPrice,
        maxPrice,
        category,
        limit = 20,
        offset = 0,
      } = req.query;
      const conditions = [];
      const params = [];
      if (search) {
        conditions.push("name LIKE ?");
        params.push(`%${search}%`);
      }
      if (category) {
        conditions.push("category = ?");
        params.push(category);
      }
      if (minPrice) {
        conditions.push("price >= ?");
        params.push(Number(minPrice));
      }
      if (maxPrice) {
        conditions.push("price <= ?");
        params.push(Number(maxPrice));
      }
      const where = conditions.length
        ? "WHERE " + conditions.join(" AND ")
        : "";
      const sql = `SELECT * FROM products ${where} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
      params.push(Number(limit));
      params.push(Number(offset));
      const products = await db.all(sql, ...params);
      res.json({ products });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to list products" });
    }
  });

  // Get single product
  app.get("/api/products/:id", async (req, res) => {
    const id = Number(req.params.id);
    const p = await db.get("SELECT * FROM products WHERE id = ?", id);
    if (!p) return res.status(404).json({ error: "Product not found" });
    res.json({ product: p });
  });

  // Create product (admin) - multipart (image)
  app.post("/api/products", upload.single("image"), async (req, res) => {
    try {
      const { name, description, price, category } = req.body;
      if (!name || !price)
        return res.status(400).json({ error: "name and price are required" });
      const image = req.file ? `/uploads/${req.file.filename}` : null;
      const result = await db.run(
        "INSERT INTO products (name, description, price, image, category) VALUES (?, ?, ?, ?, ?)",
        name,
        description || null,
        Number(price),
        image,
        category || null
      );
      const created = await db.get(
        "SELECT * FROM products WHERE id = ?",
        result.lastID
      );
      res.status(201).json({ product: created });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  // Update product (admin) - multipart for optional new image
  app.put("/api/products/:id", upload.single("image"), async (req, res) => {
    try {
      const id = Number(req.params.id);
      const existing = await db.get("SELECT * FROM products WHERE id = ?", id);
      if (!existing)
        return res.status(404).json({ error: "Product not found" });
      const { name, description, price, category } = req.body;
      let image = existing.image;
      if (req.file) {
        // delete old image file if exists
        if (existing.image) {
          const oldPath = path.join(__dirname, existing.image);
          fs.unlink(oldPath, (err) => {});
        }
        image = `/uploads/${req.file.filename}`;
      }
      await db.run(
        "UPDATE products SET name = ?, description = ?, price = ?, image = ?, category = ? WHERE id = ?",
        name || existing.name,
        description || existing.description,
        price ? Number(price) : existing.price,
        image,
        category || existing.category,
        id
      );
      const updated = await db.get("SELECT * FROM products WHERE id = ?", id);
      res.json({ product: updated });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  // Delete product (admin)
  app.delete("/api/products/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const existing = await db.get("SELECT * FROM products WHERE id = ?", id);
      if (!existing)
        return res.status(404).json({ error: "Product not found" });
      if (existing.image) {
        const oldPath = path.join(__dirname, existing.image);
        fs.unlink(oldPath, (err) => {});
      }
      await db.run("DELETE FROM products WHERE id = ?", id);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // Purchase endpoint (creates order record)
  app.post("/api/purchase", async (req, res) => {
    try {
      const { productId, quantity = 1, customerName, customerEmail } = req.body;
      if (!productId)
        return res.status(400).json({ error: "productId required" });
      const product = await db.get(
        "SELECT * FROM products WHERE id = ?",
        Number(productId)
      );
      if (!product) return res.status(404).json({ error: "Product not found" });
      const qty = Number(quantity) || 1;
      const total = Number((product.price * qty).toFixed(2));
      const result = await db.run(
        "INSERT INTO orders (product_id, quantity, total, customer_name, customer_email) VALUES (?, ?, ?, ?, ?)",
        productId,
        qty,
        total,
        customerName || null,
        customerEmail || null
      );
      const order = await db.get(
        "SELECT * FROM orders WHERE id = ?",
        result.lastID
      );
      // In real app: integrate payment gateway here. For demo we just create an order.
      res.status(201).json({
        order,
        message: "Order created (demo). In production integrate real payments.",
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create order" });
    }
  });

  // Admin: list orders
  app.get("/api/orders", async (req, res) => {
    try {
      const orders = await db.all(
        "SELECT o.*, p.name as product_name FROM orders o LEFT JOIN products p ON p.id = o.product_id ORDER BY o.created_at DESC"
      );
      res.json({ orders });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to list orders" });
    }
  });

  // Categories helper: return distinct categories
  app.get("/api/categories", async (req, res) => {
    try {
      const cats = await db.all(
        "SELECT DISTINCT category FROM products WHERE category IS NOT NULL"
      );
      res.json({ categories: cats.map((c) => c.category) });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () =>
    console.log(`Server listening on http://localhost:${PORT}`)
  );
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});

/*
README (usage notes):

1) Install dependencies
   npm init -y
   npm install express sqlite3 multer cors body-parser

2) Run server
   node server.js

3) API examples
- List products (with filters):
  GET http://localhost:4000/api/products?search=shirt&minPrice=10&maxPrice=50&category=Clothing&limit=10&offset=0

- Get product:
  GET http://localhost:4000/api/products/1

- Create product (multipart/form-data):
  curl -X POST -F "name=New Item" -F "description=Nice" -F "price=12.5" -F "category=Gifts" -F "image=@/path/to/image.jpg" http://localhost:4000/api/products

- Update product (multipart):
  curl -X PUT -F "name=Updated" -F "price=14.9" -F "image=@/path/to/new.jpg" http://localhost:4000/api/products/1

- Delete product:
  DELETE http://localhost:4000/api/products/1

- Purchase (json):
  POST http://localhost:4000/api/purchase
  Content-Type: application/json
  { "productId": 1, "quantity": 2, "customerName": "Ivan", "customerEmail": "ivan@example.com" }

4) Notes & next steps
- This is a demo backend. For production you should:
  - Add authentication for admin routes
  - Use pagination & input validation
  - Add a payment gateway (Stripe, PayPal)
  - Sanitize inputs and add rate-limiting
  - Serve images via CDN or cloud storage

*/
