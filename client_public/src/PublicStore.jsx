import { useEffect, useState } from "react";
import {
  Layout,
  Input,
  Card,
  Row,
  Col,
  Slider,
  Select,
  Button,
  Modal,
  message,
} from "antd";
import axios from "axios";

const { Header, Content } = Layout;
const { Meta } = Card;
const { Option } = Select;

const API = "http://localhost:4000/api";

export default function PublicStore() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState();
  const [priceRange, setPriceRange] = useState([0, 1000]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API}/products`, {
        params: {
          search,
          category,
          minPrice: priceRange[0],
          maxPrice: priceRange[1],
        },
      });
      console.log(res.data.products);
      setProducts(res.data.products);
    } catch (err) {
      message.error("Ошибка загрузки товаров");
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API}/categories`);
      setCategories(res.data.categories);
    } catch {}
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const handlePurchase = async () => {
    try {
      await axios.post(`${API}/purchase`, {
        productId: selectedProduct.id,
        quantity,
        customerName: "Покупатель",
        customerEmail: "example@mail.com",
      });
      message.success("Покупка оформлена (демо)");
      setSelectedProduct(null);
    } catch {
      message.error("Ошибка оформления покупки");
    }
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Header style={{ background: "#fff", padding: "0 16px", fontSize: 20 }}>
        Интернет-магазин
      </Header>
      <Content style={{ margin: 16 }}>
        <Row gutter={[16, 16]}>
          <Col span={6}>
            <div style={{ background: "#fff", padding: 16, borderRadius: 8 }}>
              <h3>Фильтры</h3>
              <Input
                placeholder="Поиск по названию"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onPressEnter={fetchProducts}
                style={{ marginBottom: 12 }}
              />
              <Select
                allowClear
                placeholder="Категория"
                style={{ width: "100%", marginBottom: 12 }}
                value={category}
                onChange={setCategory}
              >
                {categories.map((c) => (
                  <Option key={c} value={c}>
                    {c}
                  </Option>
                ))}
              </Select>
              <div style={{ marginBottom: 8 }}>
                Цена: {priceRange[0]} ₽ - {priceRange[1]} ₽
              </div>
              <Slider
                range
                min={0}
                max={1000}
                step={10}
                value={priceRange}
                onChange={setPriceRange}
              />
              <Button type="primary" block onClick={fetchProducts}>
                Применить
              </Button>
            </div>
          </Col>

          <Col span={18}>
            <Row gutter={[16, 16]}>
              {products.map((p) => (
                <Col key={p.id} span={8}>
                  <Card
                    hoverable
                    cover={
                      p.image ? (
                        <img
                          alt={p.name}
                          src={`http://localhost:4000${p.image}`}
                          style={{ height: 200, objectFit: "cover" }}
                        />
                      ) : null
                    }
                    onClick={() => setSelectedProduct(p)}
                  >
                    <Meta title={p.name} description={`${p.price} ₽`} />
                  </Card>
                </Col>
              ))}
            </Row>
          </Col>
        </Row>

        <Modal
          open={!!selectedProduct}
          title={selectedProduct?.name}
          onCancel={() => setSelectedProduct(null)}
          onOk={handlePurchase}
          okText="Купить"
          cancelText="Закрыть"
        >
          {selectedProduct && (
            <div>
              {selectedProduct.image && (
                <img
                  src={`http://localhost:4000${selectedProduct.image}`}
                  alt="img"
                  style={{ width: "100%", borderRadius: 8, marginBottom: 16 }}
                />
              )}
              <p>
                <b>Описание:</b> {selectedProduct.description}
              </p>
              <p>
                <b>Цена:</b> {selectedProduct.price} ₽
              </p>
              <p>
                <b>Категория:</b> {selectedProduct.category}
              </p>
              <Input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                style={{ width: 100 }}
              />
            </div>
          )}
        </Modal>
      </Content>
    </Layout>
  );
}
