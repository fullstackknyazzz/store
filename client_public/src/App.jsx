import React, { useEffect, useMemo, useState } from "react";
import Logo from './assets/ninel_mini.svg';

// Clothify — single-file React component (Tailwind)
// Usage: place this as src/App.jsx in a Vite + React + Tailwind project

const PRODUCTS = [
  {
    id: 1,
    title: "Куртка Classic",
    category: "Верхняя одежда",
    description: "крутые шорты которые нужно взять",
    price: 120,
    size: [44, 46, 48],
    img: "https://images.unsplash.com/photo-1549298916-b41d501d3772?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 2,
    title: "Джинсы Slim",
    category: "Джинсы",
    description: "крутые шорты которые нужно взять",
    price: 75,
    size: [40, 42, 44, 46],
    img: "https://images.unsplash.com/photo-1520975663219-3b3f3a9b1b2c?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 3,
    title: "Футболка Basic",
    category: "Футболки",
    description: "крутые шорты которые нужно взять",
    price: 25,
    size: [40, 42, 44, 46, 48, 50],
    img: "https://images.unsplash.com/photo-1520975914138-5f3d8b8f0d1b?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 4,
    title: "Платье Summer",
    category: "Платья",
    description: "крутые шорты которые нужно взять",
    price: 95,
    size: [40, 42, 44],
    img: "https://images.unsplash.com/photo-1514996937319-344454492b37?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 5,
    title: "Кофта вязаная",
    category: "Свитеры",
    description: "крутые шорты которые нужно взять",
    price: 65,
    size: [46, 48, 50, 52],
    img: "https://images.unsplash.com/photo-1520975913760-3f7c3c6a5d1a?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 6,
    title: "Шорты Casual",
    category: "Шорты",
    description: "крутые шорты которые нужно взять",
    price: 35,
    size: [40, 42, 44, 46, 48],
    img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 7,
    title: "Пиджак Modern",
    category: "Верхняя одежда",
    description: "крутые шорты которые нужно взять",
    price: 160,
    size: [48, 50, 52, 54],
    img: "https://images.unsplash.com/photo-1503342452485-86a2f6c7d9aa?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 8,
    title: "Рубашка Oxford",
    category: "Рубашки",
    description: "крутые шорты которые нужно взять",
    price: 50,
    size: [40, 42, 44, 46, 48, 50],
    img: "https://images.unsplash.com/photo-1520975913671-0b9f8ea3e3c2?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 9,
    title: "Шорты Casual",
    category: "Шорты",
    description: "крутые шорты которые нужно взять",
    price: 35,
    size: [40, 42, 44, 46, 48],
    img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 10,
    title: "Шорты Casual",
    category: "Шорты",
    description: "крутые шорты которые нужно взять",
    price: 35,
    size: [40, 42, 44, 46, 48],
    img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 11,
    title: "Шорты Casual",
    category: "Шорты",
    description: "крутые шорты которые нужно взять",
    price: 35,
    size: [40, 42, 44, 46, 48],
    img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 12,
    title: "Шорты Casual",
    category: "Шорты",
    description: "крутые шорты которые нужно взять",
    price: 35,
    size: [40, 42, 44, 46, 48],
    img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 13,
    title: "Шорты Casual",
    category: "Шорты",
    description: "крутые шорты которые нужно взять",
    price: 35,
    size: [40, 42, 44, 46, 48],
    img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 14,
    title: "Шорты Casual",
    category: "Шорты",
    description: "крутые шорты которые нужно взять",
    price: 35,
    size: [40, 42, 44, 46, 48],
    img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
  {
    id: 15,
    title: "Шорты Casual",
    category: "Шорты",
    description: "крутые шорты которые нужно взять",
    price: 35,
    size: [40, 42, 44, 46, 48],
    img: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?q=80&w=800&auto=format&fit=crop&dpr=1",
  },
];

function useLocalStorage(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch (e) {
      return initial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch (e) {}
  }, [key, state]);
  return [state, setState];
}

export default function App() {
  const [selectedProduct, setSelectedProduct] = useState(null);

  const categories = useMemo(
    () => ["Все", ...Array.from(new Set(PRODUCTS.map((p) => p.category)))],
    []
  );

  const [category, setCategory] = useState(null); // null === Все
  const [maxPrice, setMaxPrice] = useState(15000);
  const [selectedSizes, setSelectedSizes] = useState(new Set());
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("pop");
  const [cart, setCart] = useLocalStorage("clothify_cart", {});
  const [showModal, setShowModal] = useState(false);

  // UI helpers
  const sizesArr = Array.from({ length: 11 }, (_, i) => 40 + i * 2);

  const toggleSize = (s) =>
    setSelectedSizes((prev) => {
      const copy = new Set(prev);
      if (copy.has(s)) copy.delete(s);
      else copy.add(s);
      return copy;
    });

  const addToCart = (p) => {
    setCart((c) => {
      const copy = { ...c };
      if (copy[p.id]) copy[p.id].qty += 1;
      else
        copy[p.id] = {
          id: p.id,
          title: p.title,
          price: p.price,
          img: p.img,
          qty: 1,
        };
      console.log(copy);
      return copy;
    });
  };

  const updateQty = (id, delta) =>
    setCart((c) => {
      const copy = { ...c };
      if (!copy[id]) return c;
      copy[id].qty += delta;
      if (copy[id].qty <= 0) delete copy[id];
      return copy;
    });
  const removeItem = (id) =>
    setCart((c) => {
      const copy = { ...c };
      delete copy[id];
      return copy;
    });
  const clearCart = () => setCart({});

  const filtered = useMemo(() => {
    let res = PRODUCTS.filter((p) => p.price <= maxPrice);
    if (category) res = res.filter((p) => p.category === category);
    if (selectedSizes.size > 0)
      res = res.filter((p) => p.size.some((sz) => selectedSizes.has(sz)));
    if (q.trim())
      res = res.filter((p) =>
        (p.title + " " + p.category)
          .toLowerCase()
          .includes(q.trim().toLowerCase())
      );
    if (sort === "price-asc") res.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") res.sort((a, b) => b.price - a.price);
    else res.sort((a, b) => a.id - b.id);
    return res;
  }, [category, maxPrice, selectedSizes, q, sort]);

  const totalCount = Object.values(cart).reduce((s, it) => s + it.qty, 0);
  const totalPrice = Object.values(cart).reduce(
    (s, it) => s + it.qty * it.price,
    0
  );

  return (
    <div className="min-h-screen bg-[#f6f7fb] p-5 md:p-6">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-[210px_1fr_290px] gap-4">
        {/* LEFT: Sidebar */}
        <aside className="flex flex-col gap-4">
          <div className="flex items-center gap-3 bg-white rounded-xl p-4 shadow">
            <img
              src={Logo}
              className="w-80 h-12 rounded-lg object-cover"
            />
          </div>
          <div className="bg-white rounded-xl p-4 shadow">
            <h2 className="text-sm font-semibold mb-3">Категории</h2>
            <div className="flex flex-col gap-2">
              {categories.map((c, idx) => {
                const isAll = c === "Все";
                const active =
                  (category === null && isAll) || (!isAll && category === c);
                return (
                  <button
                    key={c}
                    onClick={() => setCategory(isAll ? null : c)}
                    className={`flex items-center justify-between px-3 py-2 rounded-md ${
                      active ? "bg-[#f0fdfa]" : "hover:bg-slate-50"
                    }`}
                  >
                    <span className="text-sm font-medium">{c}</span>
                    <span className="text-sm text-slate-500">
                      {isAll
                        ? PRODUCTS.length
                        : PRODUCTS.filter((p) => p.category === c).length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow">
            <h2 className="text-sm font-semibold mb-3">Фильтры</h2>
            <div className="space-y-4">
              <div>
                <div className="text-xs text-slate-500 mb-2">Цена</div>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={15000}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-full"
                  />
                  <div className="text-sm font-semibold">{maxPrice}₽</div>
                </div>
              </div>

              <div>
                <div className="text-xs text-slate-500 mb-2">Размер</div>
                <div className="flex flex-wrap gap-2">
                  {sizesArr.map((s) => {
                    const active = selectedSizes.has(s);
                    return (
                      <button
                        key={s}
                        onClick={() => toggleSize(s)}
                        className={`px-3 py-1 rounded-md text-sm font-semibold border ${
                          active
                            ? "bg-[#0ea5a4] text-white border-transparent"
                            : "bg-white border-[#e6edf2] text-slate-700"
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 shadow">
            <h2 className="text-sm font-semibold mb-3">Сортировка</h2>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full p-2 rounded-md border border-[#eef2f6] text-sm"
            >
              <option value="pop">Популярные</option>
              <option value="price-asc">По цене: сначала дешёвые</option>
              <option value="price-desc">По цене: сначала дорогие</option>
            </select>
          </div>

          <div className="bg-white rounded-xl p-4 text-sm text-slate-500 shadow">
            Мини‑демо магазина одежды. Можно фильтровать по категории, цене и
            размерам (40–60). Адаптивный интерфейс.
          </div>
        </aside>

        {/* CENTER: Search + Products */}
        <main className="flex flex-col gap-4">
          <div className="bg-white rounded-xl p-4 shadow flex items-center gap-4">
            <div className="flex items-center gap-3 bg-white border border-[#eef2f6] rounded-md p-2 flex-1">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                className="opacity-70"
              >
                <path
                  d="M21 21l-4.35-4.35"
                  stroke="#94a3b8"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                ></path>
                <circle
                  cx="11"
                  cy="11"
                  r="5"
                  stroke="#94a3b8"
                  strokeWidth="1.6"
                ></circle>
              </svg>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Поиск: название, описание..."
                className="outline-none w-full text-sm bg-transparent"
              />
              {q && (
                <button
                  onClick={() => setQ("")}
                  className="text-sm border border-[#e6edf2] rounded-md px-2 py-1"
                >
                  Отчистить
                </button>
              )}
            </div>
            <div className="text-sm text-slate-500">
              Найдено:{" "}
              <strong className="text-slate-700">{filtered.length}</strong>
            </div>
          </div>

          <div className="bg-white rounded-xl p-3 shadow">
            <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(170px,1fr))]">
              {filtered.length === 0 ? (
                <div className="col-span-full text-center text-slate-500 py-8">
                  Товары не найдены.
                </div>
              ) : (
                filtered.map((p) => (
                  <article
                    key={p.id}
                    onClick={() => setSelectedProduct(p)}
                    className="bg-gradient-to-b from-white to-[#f8fafc] rounded-lg overflow-hidden border border-[#eef2f6] shadow-sm hover:shadow-lg transition cursor-pointer flex flex-col"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") setSelectedProduct(p);
                    }}
                  >
                    <div className="w-full h-44 md:h-40 bg-[#eef2f6] flex items-center justify-center overflow-hidden">
                      <img
                        src={p.img}
                        alt={p.title}
                        className="object-cover w-full h-full"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-3 flex flex-col gap-2 flex-1">
                      <div className="font-semibold text-sm truncate">
                        {p.title}
                      </div>
                      <div className="text-xs text-slate-500">{p.category}</div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="font-bold">{p.price}₽</div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToCart(p);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-white font-semibold text-xs"
                        >
                          Добавить
                        </button>
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
            <div className="text-xs text-slate-400 mt-3">
              Это демонстрационная витрина — все покупки не реальны.
            </div>
          </div>
        </main>

        {/* RIGHT: Cart */}
        <aside className="flex flex-col gap-4">
          <div className="bg-white rounded-xl p-4 shadow flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Корзина</h2>
              <div className="text-sm text-slate-500">{totalCount} шт</div>
            </div>

            <div className="flex flex-col gap-3 max-h-[55vh] overflow-auto pr-1">
              {totalCount === 0 ? (
                <div className="text-center text-slate-500 py-6">
                  Ваша корзина пуста
                </div>
              ) : (
                Object.values(cart).map((it) => (
                  <div key={it.id} className="flex items-center gap-3">
                    <img
                      src={it.img}
                      alt={it.title}
                      className="w-14 h-14 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-sm">{it.title}</div>
                      <div className="text-xs text-slate-500">{it.price}₽</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQty(it.id, -1)}
                          className="px-2 py-1 rounded-md border"
                        >
                          −
                        </button>
                        <div className="w-6 text-center">{it.qty}</div>
                        <button
                          onClick={() => updateQty(it.id, 1)}
                          className="px-2 py-1 rounded-md border"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(it.id)}
                        className="text-xs text-slate-500"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="flex items-center justify-between text-sm">
              <div className="text-slate-500">Итого</div>
              <div className="font-bold">{totalPrice}₽</div>
            </div>

            <div className="flex gap-2">
              <button
                disabled={totalCount === 0}
                onClick={() => setShowModal(true)}
                className={`flex-1 p-2 rounded-md font-semibold ${
                  totalCount === 0
                    ? "bg-slate-200 text-slate-400"
                    : "bg-[#0ea5a4] text-white"
                }`}
              >
                Оформить заказ
              </button>
              <button onClick={clearCart} className="p-2 rounded-md border">
                Очистить
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl p-4 text-sm text-slate-500 shadow">
            Поддерживает мобильные экраны и хранит корзину в localStorage.
          </div>
        </aside>
      </div>

      {/* Modal */}
      {/* Modal */}
      {
        selectedProduct && (
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fadeIn"
            onClick={() => setSelectedProduct(null)}
          >
            <div
              className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-scaleIn max-h-[90vh] flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Картинка */}
              <div className="w-full h-80 sm:h-96 bg-slate-100 flex items-center justify-center overflow-hidden">
                <img
                  src={selectedProduct.img}
                  alt={selectedProduct.title}
                  className="object-contain w-full h-full"
                />
              </div>

              <div className="p-6 overflow-y-auto space-y-4">
                <h3 className="text-2xl font-bold leading-tight">
                  {selectedProduct.title}
                </h3>

                <p className="text-sm text-slate-500">
                  Категория: {selectedProduct.category}
                </p>

                {/* Описание ✅ */}
                <p className="text-sm text-slate-700 leading-snug">
                  {selectedProduct.description}
                </p>

                {/* Размеры */}
                <div>
                  <div className="text-sm font-medium mb-2">
                    Доступные размеры:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedProduct.size.map((s) => (
                      <span
                        key={s}
                        className="px-3 py-1 rounded-lg border text-sm cursor-pointer hover:bg-slate-100 transition"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Цена + корзина */}
                <div className="flex items-center justify-between pt-2">
                  <div className="text-xl font-bold">
                    {selectedProduct.price}₽
                  </div>

                  <button
                    onClick={() => {
                      addToCart(selectedProduct);
                      setSelectedProduct(null);
                    }}
                    className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-600 text-white font-semibold shadow-sm active:scale-95 transition"
                  >
                    В корзину
                  </button>
                </div>

                {/* Закрыть */}
                <div className="pt-2 flex justify-end">
                  <button
                    onClick={() => setSelectedProduct(null)}
                    className="text-sm text-slate-500 hover:text-slate-700 transition"
                  >
                    Закрыть
                  </button>
                </div>
              </div>
            </div>
          </div>
        )
        /* Modal */
      }
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg">
            <h3 className="text-lg font-semibold">Спасибо за покупку!</h3>
            <div className="text-sm text-slate-600 mt-3 space-y-2">
              {Object.values(cart).map((it) => (
                <div key={it.id} className="flex justify-between">
                  <div className="truncate">
                    {it.title} × {it.qty}
                  </div>
                  <div className="font-medium">{it.qty * it.price}₽</div>
                </div>
              ))}
              <hr className="my-2" />
              <div className="flex justify-between font-bold">
                Итого <div>{totalPrice}₽</div>
              </div>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-md border"
              >
                Закрыть
              </button>
              <button
                onClick={() => {
                  setShowModal(false);
                  clearCart();
                }}
                className="px-4 py-2 rounded-md bg-[#0ea5a4] text-white"
              >
                Подтвердить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
