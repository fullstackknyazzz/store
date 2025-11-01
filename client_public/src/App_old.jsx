import React, { useEffect, useMemo, useState } from "react";
import Logo from "./assets/ninel_mini.svg";

const API = "http://localhost:4000";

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

  // API
  const [products, setProducts] = useState([]);
  const [categoriesApi, setCategoriesApi] = useState([]);
  const [loading, setLoading] = useState(false);

  // filters
  const [category, setCategory] = useState(null);
  const [maxPrice, setMaxPrice] = useState(15000);
  const [selectedSizesFilter, setSelectedSizesFilter] = useState(new Set());
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("pop");

  // cart
  const [cart, setCart] = useLocalStorage("clothify_cart", {});
  const [showModal, setShowModal] = useState(false);

  const sizesArr = Array.from({ length: 11 }, (_, i) => 40 + i * 2);

  const toggleSizeFilter = (s) =>
    setSelectedSizesFilter((prev) => {
      const copy = new Set(prev);
      if (copy.has(s)) copy.delete(s);
      else copy.add(s);
      return copy;
    });

  // modal size
  const [selectedSize, setSelectedSize] = useState(null);

  // GET categories
  useEffect(() => {
    fetch(`${API}/api/categories`)
      .then((res) => res.json())
      .then((data) => setCategoriesApi(data.categories))
      .catch(console.error);
  }, []);

  // GET products
  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();

    if (q) params.append("search", q);
    if (category) params.append("category_id", category);
    params.append("maxPrice", maxPrice);

    fetch(`${API}/api/products?` + params.toString())
      .then((res) => res.json())
      .then((data) => setProducts(data.products))
      .finally(() => setLoading(false));
  }, [q, category, maxPrice]);

  const addToCart = (p, size) => {
    const key = `${p.id}_${size}`;

    setCart((c) => {
      const copy = { ...c };
      if (copy[key]) copy[key].qty++;
      else {
        copy[key] = {
          id: p.id,
          title: p.name,
          price: p.price,
          size,
          img: p.image,
          qty: 1,
        };
      }
      return copy;
    });
  };

  const updateQty = (key, delta) =>
    setCart((c) => {
      const copy = { ...c };
      if (!copy[key]) return c;
      copy[key].qty += delta;
      if (copy[key].qty <= 0) delete copy[key];
      return copy;
    });

  const removeItem = (key) =>
    setCart((c) => {
      const copy = { ...c };
      delete copy[key];
      return copy;
    });

  const clearCart = () => setCart({});

  // local filtering
  const filtered = useMemo(() => {
    let res = products.filter((p) => p.price <= maxPrice);

    if (selectedSizesFilter.size > 0)
      res = res.filter((p) =>
        (p.size || "").split(",").some((sz) => selectedSizesFilter.has(Number(sz)))
      );

    if (sort === "price-asc") res.sort((a, b) => a.price - b.price);
    else if (sort === "price-desc") res.sort((a, b) => b.price - a.price);

    return res;
  }, [products, maxPrice, selectedSizesFilter, sort]);

  const totalCount = Object.values(cart).reduce((s, it) => s + it.qty, 0);
  const totalPrice = Object.values(cart).reduce(
    (s, it) => s + it.qty * it.price,
    0
  );

  return (
    <div className="min-h-screen bg-[#f6f7fb] p-5 md:p-6">
      <div className="max-w-[1200px] mx-auto grid grid-cols-1 md:grid-cols-[210px_1fr_290px] gap-4">
        
        {/* SIDEBAR */}
        <aside className="flex flex-col gap-4">
          <div className="flex items-center gap-3 bg-white rounded-xl p-4 shadow">
            <img src={Logo} className="w-80 h-12 rounded-lg object-cover" />
          </div>

          <div className="bg-white rounded-xl p-4 shadow">
            <h2 className="text-sm font-semibold mb-3">Категории</h2>
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setCategory(null)}
                className={`px-3 py-2 rounded-md ${
                  category === null ? "bg-[#f0fdfa]" : "hover:bg-slate-50"
                }`}
              >
                Все
              </button>

              {categoriesApi.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={`px-3 py-2 rounded-md ${
                    category === c.id ? "bg-[#f0fdfa]" : "hover:bg-slate-50"
                  }`}
                >
                  {c.name}
                </button>
              ))}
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
                <div className="text-xs text-slate-500 mb-2">Размер (фильтр)</div>
                <div className="flex flex-wrap gap-2">
                  {sizesArr.map((s) => {
                    const active = selectedSizesFilter.has(s);
                    return (
                      <button
                        key={s}
                        onClick={() => toggleSizeFilter(s)}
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
              <option value="price-asc">По цене: дешёвые → дорогие</option>
              <option value="price-desc">По цене: дорогие → дешёвые</option>
            </select>
          </div>
        </aside>

        {/* CENTER */}
        <main className="flex flex-col gap-4">
          <div className="bg-white rounded-xl p-4 shadow flex items-center gap-4">
            <div className="flex items-center gap-3 bg-white border border-[#eef2f6] rounded-md p-2 flex-1">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Поиск: название..."
                className="outline-none w-full text-sm bg-transparent"
              />
              {q && (
                <button
                  onClick={() => setQ("")}
                  className="text-sm border border-[#e6edf2] rounded-md px-2 py-1"
                >
                  ✕
                </button>
              )}
            </div>
            <div className="text-sm text-slate-500">
              Найдено: <strong className="text-slate-700">{filtered.length}</strong>
            </div>
          </div>

          <div className="bg-white rounded-xl p-3 shadow">
            {loading ? (
              <div className="text-center py-8 text-slate-500">Загрузка...</div>
            ) : (
              <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(170px,1fr))]">
                {filtered.map((p) => (
                  <article
                    key={p.id}
                    onClick={() => {
                      setSelectedProduct(p);
                      setSelectedSize(null);
                    }}
                    className="bg-gradient-to-b from-white to-[#f8fafc] rounded-lg overflow-hidden border border-[#eef2f6] shadow-sm hover:shadow-lg transition cursor-pointer flex flex-col"
                  >
                    <div className="w-full h-56 md:h-54 overflow-hidden">
                      <img
                        src={p.image}
                        className="object-cover w-full h-full"
                        loading="lazy"
                      />
                    </div>
                    <div className="p-3 flex flex-col gap-2 flex-1">
                      <div className="font-semibold text-sm truncate">
                        {p.name}
                      </div>
                      <div className="text-xs text-slate-500">{p.category_name}</div>
                      <div className="flex flex-wrap gap-1 text-[11px] text-slate-500">
                        {(p.size || "").split(",").map((s) => (
                          <span
                            key={s}
                            className="px-1.5 py-0.5 bg-slate-100 rounded-md border border-slate-200"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="font-bold">{p.price}₽</div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedProduct(p);
                            setSelectedSize(null);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-teal-500 hover:bg-teal-600 text-white font-semibold text-xs"
                        >
                          Выбрать
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </main>

        {/* CART */}
        <aside className="flex flex-col gap-4">
          <div className="bg-white rounded-xl p-4 shadow flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Корзина</h2>
              <div className="text-sm text-slate-500">{totalCount} шт</div>
            </div>

            <div className="flex flex-col gap-3 max-h-[55vh] overflow-auto pr-1">
              {totalCount === 0 ? (
                <div className="text-center text-slate-500 py-6">
                  Корзина пуста
                </div>
              ) : (
                Object.entries(cart).map(([key, it]) => (
                  <div key={key} className="flex items-center gap-3">
                    <img
                      src={it.img}
                      className="w-14 h-14 object-cover rounded-md"
                    />
                    <div className="flex-1">
                      <div className="font-medium text-sm">{it.title}</div>
                      <div className="text-xs text-slate-400">Размер: {it.size}</div>
                      <div className="text-xs text-slate-500">{it.price}₽</div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQty(key, -1)}
                          className="px-2 py-1 rounded-md border"
                        >
                          −
                        </button>
                        <div className="w-6 text-center">{it.qty}</div>
                        <button
                          onClick={() => updateQty(key, 1)}
                          className="px-2 py-1 rounded-md border"
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(key)}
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
        </aside>
      </div>

      {/* PRODUCT MODAL */}
      {selectedProduct && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="bg-white rounded-xl p-6 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={selectedProduct.image} className="mb-4 rounded" />
            <h3 className="text-xl font-bold">{selectedProduct.name}</h3>
            <p className="text-slate-500">{selectedProduct.description}</p>

            <div className="mt-4">
              <div className="text-xs text-slate-500 mb-1">Размер</div>
              <div className="flex flex-wrap gap-2">
                {(selectedProduct.size || "").split(",").map((s) => {
                  const active = selectedSize === s;
                  return (
                    <button
                      key={s}
                      onClick={() => setSelectedSize(s)}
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

            <div className="flex justify-between mt-4">
              <div className="font-bold text-xl">{selectedProduct.price}₽</div>
              <button
                onClick={() => {
                  if (!selectedSize)
                    return alert("Пожалуйста, выбери размер!");
                  addToCart(selectedProduct, selectedSize);
                  setSelectedProduct(null);
                }}
                className="px-4 py-2 bg-teal-500 text-white rounded"
              >
                В корзину
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ORDER MODAL */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full shadow-lg">
            <h3 className="text-lg font-semibold">Спасибо за покупку!</h3>
            <div className="text-sm text-slate-600 mt-3 space-y-2">
              {Object.values(cart).map((it, i) => (
                <div key={i} className="flex justify-between">
                  <div className="truncate">
                    {it.title} ({it.size}) × {it.qty}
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
              <button onClick={() => setShowModal(false)} className="px-4 py-2 rounded-md border">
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
