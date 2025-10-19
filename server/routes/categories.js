// routes/categories.js
const express = require("express");
const router = express.Router();

module.exports = (db) => {
  // Получить все категории
  router.get("/", async (req, res) => {
    try {
      const cats = await db.all("SELECT * FROM category ORDER BY id ASC");
      res.json({ categories: cats });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // Добавить категорию
  router.post("/", async (req, res) => {
    try {
      const { name } = req.body;
      if (!name) return res.status(400).json({ error: "Name is required" });
      const result = await db.run("INSERT INTO category (name) VALUES (?)", [
        name,
      ]);
      const created = await db.get(
        "SELECT * FROM category WHERE id = ?",
        result.lastID
      );
      res.status(201).json({ category: created });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to create category" });
    }
  });

  // Удалить категорию
  router.delete("/:id", async (req, res) => {
    try {
      const id = Number(req.params.id);
      await db.run("DELETE FROM category WHERE id = ?", [id]);
      res.json({ ok: true });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  return router;
};
