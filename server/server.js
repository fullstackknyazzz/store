// server.js
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");
const { initDB } = require("./db");

// Импортируем маршруты
const categoryRoutes = require("./routes/categories");
const productRoutes = require("./routes/products");

async function start() {
  const app = express();
  app.use(cors());
  app.use(bodyParser.json());
  app.use("/uploads", express.static(path.join(__dirname, "uploads")));

  const db = await initDB();

  // Подключаем маршруты
  app.use("/api/categories", categoryRoutes(db));
  app.use("/api/products", productRoutes(db));

  // Health check
  app.get("/api/health", (req, res) =>
    res.json({ ok: true, time: new Date().toISOString() })
  );

  const PORT = process.env.PORT || 4000;
  app.listen(PORT, () =>
    console.log(`✅ Server running on http://localhost:${PORT}`)
  );
}

start().catch((err) => {
  console.error("Failed to start server:", err);
});
