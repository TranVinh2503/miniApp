import type { PropsWithChildren } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../api/auth";
import { appName } from "../config/env";
import { Layout, Menu, Button, Typography, Tooltip } from "antd";
import { DashboardOutlined, SettingOutlined, RobotOutlined, AppstoreOutlined } from "@ant-design/icons";

export default function DashboardLayout(_props: PropsWithChildren) {
  const navigate = useNavigate();
  const location = useLocation();

  async function onLogout() {
    const token = localStorage.getItem("access_token");
    try {
      if (token) {
        await logout(token);
      }
    } catch {
      // ignore API error for logout UX simplicity
    } finally {
      localStorage.removeItem("access_token");
      navigate("/login", { replace: true });
    }
  }

  const selectedKey = location.pathname === "/" ? "/" : location.pathname;
  const isSettings = location.pathname.startsWith('/settings');

  return (
    <Layout style={{ minHeight: "100dvh" }}>
      <Layout.Sider
        width={240}
        breakpoint="lg"
        collapsedWidth={0}
        style={{ position: 'fixed', height: '100vh', left: 0, top: 0, bottom: 0 }}
      >
        <div style={{ padding: 16 }}>
          <Typography.Text strong style={{ color: '#fff' }}>{appName}</Typography.Text>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100% - 56px)' }}>
          <div style={{ flex: 1, overflow: 'hidden auto' }}>
            <Menu
              theme="dark"
              mode="inline"
              selectedKeys={!isSettings ? [selectedKey] : []}
              items={[
                {
                  key: '/',
                  icon: <DashboardOutlined />,
                  label: (
                    <Tooltip title="Báo cáo Hồ sơ Đại lý">
                      <NavLink to="/">Báo cáo HS Đại lý</NavLink>
                    </Tooltip>
                  ),
                },
                {
                  key: '/ai-photo-report',
                  icon: <AppstoreOutlined />,
                  label: (
                    <Tooltip title="Báo cáo kết quả phân tích từ ảnh hiện trường">
                      <NavLink to="/ai-photo-report">Báo cáo Hiện trường</NavLink>
                    </Tooltip>
                  ),
                },
              ]}
            />
          </div>
          <div>
            <Menu
              theme="dark"
              mode="inline"
              selectedKeys={isSettings ? [selectedKey] : []}
              items={[
                {
                  key: 'settings',
                  icon: <SettingOutlined />,
                  label: <Tooltip title="Cấu hình hệ thống">CÀI ĐẶT</Tooltip>,
                  children: [
                    {
                      key: '/settings/ai-logo-slogan',
                      icon: <RobotOutlined />,
                      label: (
                        <Tooltip title="Thiết lập kịch bản sinh Logo/Slogan bằng AI">
                          <NavLink to="/settings/ai-logo-slogan">KỊCH BẢN AI LOGO SLOGAN</NavLink>
                        </Tooltip>
                      ),
                    },
                    {
                      key: '/settings/logo-templates',
                      icon: <AppstoreOutlined />,
                      label: (
                        <Tooltip title="Quản lý và tuỳ chỉnh bộ mẫu logo">
                          <NavLink to="/settings/logo-templates">QUẢN LÝ MẪU LOGO</NavLink>
                        </Tooltip>
                      ),
                    },
                    {
                      key: '/settings/generate-image-products',
                      icon: <AppstoreOutlined />,
                      label: (
                        <Tooltip title="Quản lý danh mục sản phẩm cho tính năng tạo ảnh">
                          <NavLink to="/settings/generate-image-products">QUẢN LÝ SẢN PHẨM TẠO ẢNH</NavLink>
                        </Tooltip>
                      ),
                    },
                  ],
                },
              ]}
            />
          </div>
        </div>
      </Layout.Sider>
      <Layout style={{ marginLeft: 240 }}>
        <Layout.Header style={{ background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingInline: 16 }}>
          <Button type="primary" danger onClick={onLogout}>
            Logout
          </Button>
        </Layout.Header>
        <Layout.Content style={{ padding: 16 }}>
          <Outlet />
        </Layout.Content>
      </Layout>
    </Layout>
  );
}
