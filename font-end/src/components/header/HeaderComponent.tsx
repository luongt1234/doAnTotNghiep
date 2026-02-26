import React, { useState } from "react";
import { Layout, Input, Button, Avatar } from "antd";
import { SearchOutlined, UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/AuthStore";

const { Header } = Layout;

interface HeaderComponentProps {
    setIsAuthenticated: any;
}

const HeaderComponent: React.FC<HeaderComponentProps> = ({
    setIsAuthenticated
}) => {
    const [query, setQuery] = useState<string>("");
    const navigate = useNavigate();
    const user = useAuthStore(state => state.user);

    return (
        <Header
            style={{
                // Giữ lại Gradient xanh cũ nhưng tinh chỉnh một chút cho mượt hơn
                background: "linear-gradient(135deg, #10B981 0%, #047857 100%)",
                padding: 0,
                height: 80,
                boxShadow: "0 4px 20px rgba(16, 185, 129, 0.25)", // Bóng đổ màu xanh
                position: "sticky",
                top: 0,
                zIndex: 1000,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <div
                style={{
                    width: "100%",
                    maxWidth: 1400,
                    margin: "0 auto",
                    padding: "0 24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 24,
                }}
            >
                {/* Logo Trắng nổi bật trên nền Xanh */}
                <div
                    style={{
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        cursor: "pointer",
                        gap: 10
                    }}
                    onClick={() => navigate("/")}
                >
                    <span style={{ fontSize: 32, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))' }}>🌾</span>
                    <h2
                        style={{
                            color: "#FFFFFF",
                            margin: 0,
                            fontFamily: "'Nunito', sans-serif",
                            fontWeight: 800,
                            fontSize: 28,
                            letterSpacing: "-0.5px",
                            textShadow: "0 2px 4px rgba(0,0,0,0.1)"
                        }}
                    >
                        AgriMarket
                    </h2>
                </div>

                {/* Search Bar - Nền trắng sạch sẽ */}
                <div style={{ flex: "1 1 auto", maxWidth: 500, minWidth: 200 }}>
                    <Input
                        prefix={<SearchOutlined style={{ color: "#10B981", fontSize: 18, marginRight: 8 }} />}
                        placeholder="Tìm nông sản, nhà vườn..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        size="large"
                        style={{
                            borderRadius: 50,
                            height: 48,
                            background: "#FFFFFF",
                            border: "none",
                            fontSize: 15,
                            paddingLeft: 20,
                            boxShadow: "0 4px 10px rgba(0,0,0,0.1)" // Đổ bóng nhẹ cho thanh search
                        }}
                    />
                </div>

                {/* User Button - Style Glassmorphism (Kính mờ) */}
                <div style={{ flexShrink: 0, display: "flex", alignItems: "center", gap: 16 }}>
                    <Button
                        type="text"
                        size="large"
                        style={{
                            height: 48,
                            padding: user ? "4px 6px 4px 20px" : "0 30px",
                            borderRadius: 50,
                            // Hiệu ứng kính mờ
                            background: "rgba(255, 255, 255, 0.2)",
                            border: "1px solid rgba(255, 255, 255, 0.3)",
                            color: "#FFFFFF",
                            fontWeight: 600,
                            fontSize: 15,
                            display: "flex",
                            alignItems: "center",
                            gap: 12,
                            backdropFilter: "blur(4px)",
                            transition: "all 0.3s ease",
                        }}
                        onClick={(e) => {
                            e.preventDefault();
                            if (!user) navigate("/login");
                        }}
                        onMouseEnter={(e) => {
                            // Hover thì sáng lên
                            e.currentTarget.style.background = "rgba(255, 255, 255, 0.3)";
                            e.currentTarget.style.transform = "translateY(-1px)";
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.background = "rgba(255, 255, 255, 0.2)";
                            e.currentTarget.style.transform = "translateY(0)";
                        }}
                    >
                        {user ? (
                            <>
                                <span>{user.hoTen}</span>
                                <Avatar
                                    style={{
                                        backgroundColor: '#FFFFFF',
                                        color: '#10B981',
                                        border: '2px solid rgba(255,255,255,0.5)'
                                    }}
                                    icon={<UserOutlined />}
                                    // src={user.avatarUrl}
                                />
                            </>
                        ) : (
                            <>
                                <UserOutlined /> Đăng nhập
                            </>
                        )}
                    </Button>
                </div>
            </div>
        </Header>
    );
};

export default HeaderComponent;