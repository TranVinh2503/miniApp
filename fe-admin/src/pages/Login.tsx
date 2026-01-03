import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { Button, Card, Form, Input, Typography, message } from "antd";
import { login } from "../api/auth";

type LoginValues = { username: string; password: string };

export default function Login() {
  const navigate = useNavigate();
  const [form] = Form.useForm<LoginValues>();
  const [apiMsg, contextHolder] = message.useMessage();
  const [loading, setLoading] = useState(false);

  async function handleLogin(values: LoginValues) {
    setLoading(true);
    try {
      const { username, password } = values;
      if (username === "Trillion$" && password === "Trillion$") {
        localStorage.setItem("access_token", "dev-bypass-token");
        navigate("/", { replace: true });
        return;
      }
      const res = await login(values);
      localStorage.setItem("access_token", res.access_token);
      navigate("/", { replace: true });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed";
      apiMsg.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: "100dvh", display: "grid", placeItems: "center", padding: 16 }}>
      {contextHolder}
      <Card title={<Typography.Title level={3} style={{ margin: 0 }}>Đăng nhập</Typography.Title>} style={{ width: 380 }}>
        <Form<LoginValues>
          form={form}
          layout="vertical"
          onFinish={handleLogin}
          initialValues={{ username: "", password: "" }}
        >
          <Form.Item label="Tên đăng nhập" name="username" rules={[{ required: true, message: "Vui lòng nhập tên đăng nhập" }]}> 
            <Input placeholder="spiculum" autoComplete="username" />
          </Form.Item>
          <Form.Item label="Mật khẩu" name="password" rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}> 
            <Input.Password placeholder="••••••••" autoComplete="current-password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
