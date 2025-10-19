// routes/products.js
const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer");

const router = express.Router();

// Настройка multer для загрузки изображений
const UPLOAD_DIR = path.join(__dirname, "../uploads");
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR);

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

module.exports = (db) => {
  // Получить список продуктов (с фильтрами)
  router.get("/", async (req, res) => {
    try {
      const { search, minPrice, maxPrice, category_id, limit = 20, offset = 0 } =
        req.query;

      const conditions = [];
      const params = [];

      if (search) {
        conditions.push("p.name LIKE ?");
        params.push(`%${search}%`);
      }
      if (category_id) {
        conditions.push("p.category_id = ?");
        params.push(Number(category_id));
      }
      if (minPrice) {
        conditions.push("p.price >= ?");
        params.push(Number(minPrice));
      }
      if (maxPrice) {
        conditions.push("p.price <= ?");
        params.push(Number(maxPrice));
      }

      const where = conditions.length ? "WHERE " + conditions.join(" AND ") : "";

      const sql = `
        SELECT p.*, c.name AS category_name
        FROM products p
        LEFT JOIN category c ON p.category_id = c.id
        ${where}
        ORDER BY p.created_at DESC
        LIMIT ? OFFSET ?;
      `;
      params.push(Number(limit), Number(offset));
      const products = await db.all(sql, ...params);
      res.json({ products });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  // Получить один продукт
  router.get("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const product = await db.get(
        `
        SELECT p.*, c.name AS category_name
        FROM products p
        LEFT JOIN category c ON p.category_id = c.id
        WHERE p.id = ?`,
        id
      );
      if (!product) return res.status(404).json({ error: "Product not found" });
      res.json({ product });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  // Создать продукт
  router.post("/", upload.single("image"), async (req, res) => {
    try {
      const { name, description, price, size, count, category_id } = req.body;
      if (!name || !price)
        return res.status(400).json({ error: "Name and price are required" });

      const image = req.file ? `/uploads/${req.file.filename}` : null;
      const result = await db.run(
        `
        INSERT INTO products (name, description, price, image, size, count, category_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [name, description || null, Number(price), image, size || null, count || 0, category_id || null]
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

  // Обновить продукт
  router.put("/:id", upload.single("image"), async (req, res) => {
    try {
      const id = Number(req.params.id);
      const existing = await db.get("SELECT * FROM products WHERE id = ?", id);
      if (!existing)
        return res.status(404).json({ error: "Product not found" });

      const { name, description, price, size, count, category_id } = req.body;
      let image = existing.image;

      if (req.file) {
        if (existing.image) {
          const oldPath = path.join(__dirname, "../", existing.image);
          fs.unlink(oldPath, () => {});
        }
        image = `/uploads/${req.file.filename}`;
      }

      await db.run(
        `
        UPDATE products
        SET name = ?, description = ?, price = ?, image = ?, size = ?, count = ?, category_id = ?
        WHERE id = ?`,
        [
          name || existing.name,
          description || existing.description,
          price ? Number(price) : existing.price,
          image,
          size || existing.size,
          count ? Number(count) : existing.count,
          category_id || existing.category_id,
          id,
        ]
      );

      const updated = await db.get("SELECT * FROM products WHERE id = ?", id);
      res.json({ product: updated });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  // Удалить продукт
  router.delete("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      const existing = await db.get("SELECT * FROM products WHERE id = ?", id);
      if (!existing)
        return res.status(404).json({ error: "Product not found" });

      if (existing.image) {
        const oldPath = path.join(__dirname, "../", existing.image);
        fs.unlink(oldPath, () => {});
      }

      await db.run("DELETE FROM products WHERE id = ?", id);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  return router;
};
