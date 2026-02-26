import React, { useState, useEffect } from "react";
import { Layout } from "antd";
import { Routes, Route, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Components
import HeaderComponent from "./components/header/HeaderComponent";
import SiderComponent from "./components/Sider/SiderComponent";
import RegisterPage from "./features/auth/pages/RegisterPage";
import LoginPage from "./features/auth/pages/LoginPage";
import GuestContent from "./features/GuestContent/pages/GuestContent";
import ProductDetailPage from "./features/GuestContent/pages/ProductDetailPage";
import OrderManagementPage from "./features/MyOrders/pages/OrderManagementPage";
import NoneContent from "./features/NoneContent";
import ProductManagementPage from "./features/CreateProduct/pages/ProductManagementPage";
import UserProfile from "./features/UserProfile/Pages/UserProfile";
import ChatPage from "./features/ChatPage/Pages/ChatPage";
import FarmerTraceabilityForm from "./features/CreateProduct/components/FarmerTraceabilityForm";
import DashboardPage from "./features/MyStatistics/pages/DashboardPage";
import PaymentResultPage from "./features/MyOrders/pages/PaymentResultPage";
import EnterpriseRegisterPage from "./features/auth/pages/EnterpriseRegisterPage";
import EnterpriseRequestManager from "./features/AdminPage/pages/EnterpriseRequestManager";

// Hook Context
import { useApp } from "./hooks/AppContext";

const { Content } = Layout;

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  const { tabActive, setTabActive } = useApp();

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    const role = localStorage.getItem("role");

    if (token && role) {
      setIsAuthenticated(true);
      setUserRole(role);
    } else {
      setIsAuthenticated(false);
      setUserRole(null);
      localStorage.removeItem("accessToken");
      localStorage.removeItem("role");
      setTabActive("home");
    }
  }, [setTabActive]);

  const handleSwitchTab = () => {
    switch (tabActive) {
      case "home": return <GuestContent />;
      case "price-prediction": return <NoneContent />;
      case "profile": return <UserProfile />;
      case "messages": return <ChatPage />;
      case "my_orders": return <OrderManagementPage />;
      case "post_product": return <ProductManagementPage />;
      case "my_products": return <NoneContent />;
      case "my-statistics": return <DashboardPage />;
      case "blockchain-trace": return <NoneContent />;
      case "admin_dashboard": return <NoneContent />;
      case "admin_users": return <EnterpriseRequestManager />;
      case "admin_products": return <NoneContent />;
      default: return <GuestContent />;
    }
  };

  // --- Layout Dashboard (Có Sidebar & Header) ---
  const DashboardLayout = (
    <Layout style={{ height: "100vh", overflow: "hidden" }}> {/* 1. Khóa scroll body */}
      <HeaderComponent setIsAuthenticated={setIsAuthenticated} />

      <Layout style={{ overflow: "hidden" }}> {/* 2. Layout chứa Sider & Content cũng ko scroll */}
        <SiderComponent
          userRole={userRole || "guest"}
          collapsed={collapsed}
          tabActive={tabActive}
          setTabActive={setTabActive}
        />

        {/* Container màu xám */}
        <Layout style={{ padding: "16px 24px 24px", background: "#F3F4F6", display: "flex", flexDirection: "column" }}>

          {/* Content màu trắng, bo góc */}
          <Content
            style={{
              background: "#FFFFFF",
              padding: 24,
              borderRadius: "20px",
              boxShadow: "0 4px 20px rgba(0,0,0,0.03)",
              flex: 1, // Chiếm hết chiều cao còn lại
              overflowY: "auto", // 3. CHỈ CHO PHÉP SCROLL Ở ĐÂY
              height: "100%", // Đảm bảo height full
            }}
          >
            {handleSwitchTab()}
          </Content>
        </Layout>
      </Layout>
    </Layout>
  );

  // --- Layout Đơn giản (Chỉ có Header) ---
  const SimpleLayout = ({ children }) => (
    <Layout style={{ minHeight: "100vh", background: "#F3F4F6" }}>
      <HeaderComponent setIsAuthenticated={setIsAuthenticated} />
      <Content>{children}</Content>
    </Layout>
  );

  return (
    <>
      <ToastContainer position="top-right" autoClose={3000} theme="colored" />

      <Routes>
        {/* Route trang chủ/dashboard */}
        <Route path="/" element={DashboardLayout} />

        {/* Các Route con (Full width) */}
        <Route path="/product/:id" element={<SimpleLayout><ProductDetailPage /></SimpleLayout>} />
        <Route path="/thanh-toan/ket-qua" element={<SimpleLayout><PaymentResultPage /></SimpleLayout>} />
        <Route
          path="/register-enterprise"
          element={<EnterpriseRegisterPage />}
        />
        <Route path="/seller/trace-log/:sanPhamId" element={
          <SimpleLayout>
            <div style={{ maxWidth: 1200, margin: '24px auto', padding: '0 16px' }}>
              <FarmerTraceabilityForm sanPhamId={new URLSearchParams(window.location.search).get('sanPhamId') || ''} />
            </div>
          </SimpleLayout>
        }
        />

        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage setIsAuthenticated={setIsAuthenticated} setUserRole={setUserRole} />} />
        <Route path="/register" element={<RegisterPage setIsAuthenticated={setIsAuthenticated} setUserRole={setUserRole} />} />
        <Route path="*" element={<div style={{ textAlign: "center", marginTop: "100px" }}><h1>404</h1></div>} />
      </Routes>
    </>
  );
}

export default App;