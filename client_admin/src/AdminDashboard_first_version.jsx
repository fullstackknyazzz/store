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
} from "antd";
import {
  UploadOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import axios from "axios";

const { Header, Content, Sider } = Layout;
const { Option } = Select;

const API = "http://localhost:4000/api";

export default function AdminDashboard() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form] = Form.useForm();
  const [categories, setCategories] = useState([]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/products`);
      setProducts(res.data.products);
    } catch (err) {
      message.error("Ошибка загрузки товаров");
    }
    setLoading(false);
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

  const handleOk = async () => {
    try {
      const values = await form.validateFields();
      const formData = new FormData();
      Object.entries(values).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (key === "image" && Array.isArray(value) && value.length) {
            formData.append("image", value[0].originFileObj);
          } else {
            formData.append(key, value);
          }
        }
      });

      if (editingProduct) {
        await axios.put(`${API}/products/${editingProduct.id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        message.success("Товар обновлён");
      } else {
        await axios.post(`${API}/products`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        message.success("Товар создан");
      }

      setIsModalVisible(false);
      form.resetFields();
      setEditingProduct(null);
      fetchProducts();
    } catch (err) {
      message.error("Ошибка при сохранении товара");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Удалить товар?")) {
      try {
        await axios.delete(`${API}/products/${id}`);
        message.success("Удалено");
        fetchProducts();
      } catch (err) {
        message.error("Ошибка удаления");
      }
    }
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "Название", dataIndex: "name" },
    { title: "Категория", dataIndex: "category" },
    { title: "Цена", dataIndex: "price", render: (p) => `${p} ₽` },
    {
      title: "Изображение",
      dataIndex: "image",
      render: (img) =>
        img ? (
          <img src={`http://localhost:4000${img}`} alt="img" width={60} />
        ) : (
          "—"
        ),
    },
    {
      title: "Действия",
      render: (_, record) => (
        <>
          <Button
            icon={<EditOutlined />}
            onClick={() => onEdit(record)}
            style={{ marginRight: 8 }}
          />
          <Button
            danger
            icon={<DeleteOutlined />}
            onClick={() => handleDelete(record.id)}
          />
        </>
      ),
    },
  ];

  const onEdit = (record) => {
    setEditingProduct(record);
    setIsModalVisible(true);
    form.setFieldsValue({ ...record, image: undefined });
  };

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider theme="light">
        <Menu defaultSelectedKeys={["1"]} mode="inline">
          <Menu.Item key="1">Товары</Menu.Item>
        </Menu>
      </Sider>
      <Layout>
        <Header style={{ background: "#fff", padding: "0 16px", fontSize: 20 }}>
          Админ-панель магазина
        </Header>
        <Content style={{ margin: 16 }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            style={{ marginBottom: 16 }}
            onClick={() => setIsModalVisible(true)}
          >
            Добавить товар
          </Button>

          <Table
            columns={columns}
            dataSource={products}
            rowKey="id"
            loading={loading}
            bordered
          />

          <Modal
            title={editingProduct ? "Редактировать товар" : "Создать товар"}
            open={isModalVisible}
            onOk={handleOk}
            onCancel={() => {
              setIsModalVisible(false);
              setEditingProduct(null);
              form.resetFields();
            }}
          >
            <Form form={form} layout="vertical">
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
                <InputNumber style={{ width: "100%" }} min={0} />
              </Form.Item>
              <Form.Item name="category" label="Категория">
                <Select allowClear>
                  {categories.map((c) => (
                    <Option key={c} value={c}>
                      {c}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item
                name="image"
                label="Изображение"
                valuePropName="fileList"
                getValueFromEvent={(e) => e && e.fileList}
              >
                <Upload
                  beforeUpload={() => false}
                  maxCount={1}
                  listType="picture"
                >
                  <Button icon={<UploadOutlined />}>Загрузить</Button>
                </Upload>
              </Form.Item>
            </Form>
          </Modal>
        </Content>
      </Layout>
    </Layout>
  );
}
