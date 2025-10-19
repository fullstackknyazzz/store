// seed.js
const { initDB } = require("./db");

async function seed() {
  const db = await initDB();

  console.log("🧹 Очистка таблиц...");
  await db.exec("DELETE FROM products;");
  await db.exec("DELETE FROM category;");
  await db.exec("VACUUM;");

  console.log("🌱 Добавляем категории...");
  const categories = ["Одежда", "Электроника", "Продукты питания", "Мебель"];
  for (const name of categories) {
    await db.run("INSERT INTO category (name) VALUES (?)", [name]);
  }

  console.log("🛍️ Добавляем товары...");
  const products = [
    {
      name: "Футболка Oversize",
      description: "Свободная футболка из хлопка",
      price: 1500,
      size: "L",
      count: 10,
      category_id: 1, // Одежда
    },
    {
      name: "Ноутбук Lenovo IdeaPad",
      description: "Мощный ноутбук для работы и учебы",
      price: 59999,
      size: "15.6\"",
      count: 5,
      category_id: 2, // Электроника
    },
    {
      name: "Хлеб ржаной",
      description: "Свежий домашний хлеб",
      price: 60,
      size: "500г",
      count: 20,
      category_id: 3, // Продукты питания
    },
    {
      name: "Кофейный столик",
      description: "Деревянный столик с полкой",
      price: 4500,
      size: "60x40x45 см",
      count: 3,
      category_id: 4, // Мебель
    },
  ];

  for (const p of products) {
    await db.run(
      `INSERT INTO products (name, description, price, size, count, category_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [p.name, p.description, p.price, p.size, p.count, p.category_id]
    );
  }

  console.log("✅ Тестовые данные успешно добавлены!");
  await db.close();
}

seed().catch((err) => {
  console.error("Ошибка при заполнении базы:", err);
});
