import { useEffect, useState } from "react";
import {
  Layout,
  Menu,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Upload,
  Select,
  message,
  Space,
} from "antd";
import {
  UploadOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  AppstoreOutlined,
  TagsOutlined,
} from "@ant-design/icons";
import axios from "axios";
import './App.css'

const { Header, Content, Sider } = Layout;
const { Option } = Select;
const API = "http://localhost:4000/api";

export default function AdminDashboard() {
  const [activeMenu, setActiveMenu] = useState("products");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form] = Form.useForm();

  // ===== Fetch Data =====
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/products`);
      setProducts(Array.isArray(res.data.products) ? res.data.products : []);
    } catch {
      message.error("Ошибка загрузки товаров");
    } finally {
      setLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await axios.get(`${API}/categories`);
      setCategories(Array.isArray(res.data.categories) ? res.data.categories : []);
    } catch {
      message.error("Ошибка загрузки категорий");
    }
  };

  useEffect(() => {
    fetchCategories();
    fetchProducts();
  }, []);

  // ===== Handlers =====
  const handleOk = async () => {
    try {
      const values = await form.validateFields();

      // === Категории ===
      if (activeMenu === "categories") {
        if (editingItem) {
          await axios.put(`${API}/categories/${editingItem.id}`, values);
          message.success("Категория обновлена");
        } else {
          await axios.post(`${API}/categories`, values);
          message.success("Категория добавлена");
        }
        fetchCategories();
      }

      // === Товары ===
      if (activeMenu === "products") {
        const formData = new FormData();
        Object.entries(values).forEach(([key, value]) => {
          if (key === "image" && Array.isArray(value) && value.length) {
            formData.append("image", value[0].originFileObj);
          } else if (value !== undefined && value !== null) {
            formData.append(key, value);
          }
        });

        if (editingItem) {
          await axios.put(`${API}/products/${editingItem.id}`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          message.success("Товар обновлён");
        } else {
          await axios.post(`${API}/products`, formData, {
            headers: { "Content-Type": "multipart/form-data" },
          });
          message.success("Товар создан");
        }
        fetchProducts();
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingItem(null);
    } catch (err) {
      console.error(err);
      message.error("Ошибка при сохранении");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Удалить?")) return;
    try {
      if (activeMenu === "products") {
        await axios.delete(`${API}/products/${id}`);
        message.success("Товар удалён");
        fetchProducts();
      } else {
        await axios.delete(`${API}/categories/${id}`);
        message.success("Категория удалена");
        fetchCategories();
      }
    } catch {
      message.error("Ошибка удаления");
    }
  };

  const onEdit = (record) => {
    setEditingItem(record);
    setIsModalVisible(true);
    form.resetFields();
    if (activeMenu === "products") {
      form.setFieldsValue({
        name: record.name,
        description: record.description,
        price: record.price,
        size: record.size,
        count: record.count,
        category_id: record.category_id,
        image: undefined,
      });
    } else {
      form.setFieldsValue({ name: record.name });
    }
  };

  // ===== Table Configs =====
  const productColumns = [
    { title: "ID", dataIndex: "id", width: 60, sorter: (a, b) => a.id - b.id, defaultSortOrder: "ascend" },
    { title: "Название", dataIndex: "name" },
    {
      title: "Категория",
      dataIndex: "category_name",
      render: (cat) => cat || "—",
    },
    { title: "Цена", dataIndex: "price", render: (p) => `${p} ₽` },
    { title: "Размер", dataIndex: "size" },
    { title: "Кол-во", dataIndex: "count" },
    {
      title: "Изображение",
      dataIndex: "image",
      render: (img) =>
        img ? (
          <img
            src={`http://localhost:4000${img}`}
            alt="product"
            style={{ width: 60, height: 60, objectFit: "cover" }}
          />
        ) : (
          "—"
        ),
    },
    {
      title: "Действия",
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => onEdit(record)} />
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          />
        </Space>
      ),
    },
  ];

  const categoryColumns = [
    { title: "ID", dataIndex: "id", width: 80, sorter: (a, b) => a.id - b.id, defaultSortOrder: "ascend" },
    { title: "Название", dataIndex: "name" },
    {
      title: "Действия",
      render: (_, record) => (
        <Space>
          <Button icon={<EditOutlined />} onClick={() => onEdit(record)} />
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          />
        </Space>
      ),
    },
  ];

  // ===== UI =====
  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider theme="light">
        <Menu
          selectedKeys={[activeMenu]}
          mode="inline"
          onClick={(e) => setActiveMenu(e.key)}
        >
          <Menu.Item key="products" icon={<AppstoreOutlined />}>
            Товары
          </Menu.Item>
          <Menu.Item key="categories" icon={<TagsOutlined />}>
            Категории
          </Menu.Item>
        </Menu>
      </Sider>

      <Layout>
        <Header
          style={{
            background: "#fff",
            padding: "0 16px",
            fontSize: 20,
            fontWeight: "bold",
          }}
        >
          {activeMenu === "products"
            ? "Управление товарами"
            : "Управление категориями"}
        </Header>

        <Content style={{ margin: 16 }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            style={{ marginBottom: 16 }}
            onClick={() => {
              setEditingItem(null);
              form.resetFields();
              setIsModalVisible(true);
            }}
          >
            Добавить {activeMenu === "products" ? "товар" : "категорию"}
          </Button>

          {activeMenu === "products" ? (
            <Table
              columns={productColumns}
              dataSource={products}
              rowKey="id"
              bordered
              loading={loading}
            />
          ) : (
            <Table
              columns={categoryColumns}
              dataSource={categories}
              rowKey="id"
              bordered
            />
          )}

          <Modal
            title={
              editingItem
                ? `Редактировать ${
                    activeMenu === "products" ? "товар" : "категорию"
                  }`
                : `Добавить ${
                    activeMenu === "products" ? "товар" : "категорию"
                  }`
            }
            open={isModalVisible}
            onOk={handleOk}
            onCancel={() => {
              setIsModalVisible(false);
              setEditingItem(null);
              form.resetFields();
            }}
          >
            <Form form={form} layout="vertical">
              {/* === Категории === */}
              {activeMenu === "categories" && (
                <Form.Item
                  name="name"
                  label="Название категории"
                  rules={[{ required: true, message: "Введите название" }]}
                >
                  <Input />
                </Form.Item>
              )}

              {/* === Товары === */}
              {activeMenu === "products" && (
                <>
                  <Form.Item
                    name="name"
                    label="Название"
                    rules={[{ required: true, message: "Введите название" }]}
                  >
                    <Input />
                  </Form.Item>

                  <Form.Item name="description" label="Описание">
                    <Input.TextArea rows={3} />
                  </Form.Item>

                  <Form.Item
                    name="price"
                    label="Цена"
                    rules={[{ required: true, message: "Введите цену" }]}
                  >
                    <InputNumber min={0} style={{ width: "100%" }} />
                  </Form.Item>

                  <Form.Item name="size" label="Размер">
                    <Input placeholder="Например: L, 500г, 15.6 дюймов..." />
                  </Form.Item>

                  <Form.Item
                    name="count"
                    label="Количество"
                    rules={[{ required: true, message: "Введите количество" }]}
                  >
                    <InputNumber min={0} style={{ width: "100%" }} />
                  </Form.Item>

                  <Form.Item
                    name="category_id"
                    label="Категория"
                    rules={[{ required: true, message: "Выберите категорию" }]}
                  >
                    <Select placeholder="Выберите категорию" allowClear>
                      {categories.map((c) => (
                        <Option key={c.id} value={c.id}>
                          {c.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>

                  <Form.Item
                    name="image"
                    label="Изображение"
                    valuePropName="fileList"
                    getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList || [])}
                  >
                    <Upload
                      beforeUpload={() => false}
                      maxCount={1}
                      listType="picture"
                    >
                      <Button icon={<UploadOutlined />}>Загрузить</Button>
                    </Upload>
                  </Form.Item>
                </>
              )}
            </Form>
          </Modal>
        </Content>
      </Layout>
    </Layout>
  );
}
