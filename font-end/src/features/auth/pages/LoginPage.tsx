import React, { useEffect, useState } from "react";
import { Form, Input, Button, Typography, Card, message } from "antd";
import { UserOutlined, LockOutlined, ArrowLeftOutlined } from "@ant-design/icons";
import { useAuthStore } from "../../../store/AuthStore";
import { useNavigate, Link } from "react-router-dom";
import { handleSessionExpired } from "../../../lip/Utils";

const { Title, Text } = Typography;

// Ảnh nền đồng bộ với các trang Auth khác
const BG_IMAGE = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2832&auto=format&fit=crop";

interface LoginPageProps {
    setIsAuthenticated: (value: boolean) => void;
    setUserRole: (role: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({
    setIsAuthenticated,
    setUserRole
}) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const { login, setNoneUser } = useAuthStore();
    const navigate = useNavigate();

    useEffect(() => {
        handleSessionExpired();
        setNoneUser();
    }, []);

    const onFinish = async (values: any) => {
        try {
            setLoading(true);
            const { username, password } = values;

            const result = await login(username, password);
            if (result) {
                const token = localStorage.getItem("accessToken");
                const role = localStorage.getItem("role");

                if (token && role) {
                    setIsAuthenticated(true);
                    setUserRole(role);
                }
                message.success('Đăng nhập thành công!');
                navigate("/");
            } else {
                message.error('Tài khoản hoặc mật khẩu không đúng!');
            }
        } catch (error) {
            console.error("Login failed:", error);
            message.error('Lỗi kết nối đến máy chủ.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: "100vh",
                width: "100vw",
                // Background Agri-Modern: Ảnh thiên nhiên + Lớp phủ Gradient xanh nhẹ
                backgroundImage: `linear-gradient(rgba(16, 185, 129, 0.6), rgba(6, 78, 59, 0.7)), url('${BG_IMAGE}')`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "20px",
            }}
        >
            <Card
                style={{
                    width: "100%",
                    maxWidth: 450,
                    borderRadius: 24, // Bo góc lớn đồng bộ
                    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)", // Đổ bóng sâu tạo chiều không gian
                    border: "none",
                    background: "rgba(255, 255, 255, 0.98)", // Trắng đục nhẹ
                    overflow: "hidden"
                }}
                bodyStyle={{ padding: "40px 32px" }}
            >
                {/* Nút quay lại trang chủ (Optional) */}
                <div style={{ marginBottom: 10 }}>
                    <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/')} style={{ color: '#888' }}>
                        Trang chủ
                    </Button>
                </div>

                <div style={{ textAlign: "center", marginBottom: 32 }}>
                    <div style={{ display: 'inline-block', fontSize: 40, marginBottom: 8 }}>🌾</div>
                    <Title level={2} style={{ color: "#10B981", fontWeight: 800, margin: 0, fontFamily: "sans-serif" }}>
                        AgriMarket
                    </Title>
                    <Text type="secondary" style={{ fontSize: 16 }}>Đăng nhập hệ thống</Text>
                </div>

                <Form
                    layout="vertical"
                    form={form}
                    onFinish={onFinish}
                    size="large"
                >
                    <Form.Item
                        name="username"
                        rules={[{ required: true, message: "Vui lòng nhập tài khoản!" }]}
                    >
                        <Input
                            prefix={<UserOutlined style={{ color: "#10B981" }} />}
                            placeholder="Email / Số điện thoại"
                            style={{ borderRadius: 12, border: '1px solid #d9d9d9' }}
                        />
                    </Form.Item>

                    <Form.Item
                        name="password"
                        rules={[{ required: true, message: "Vui lòng nhập mật khẩu!" }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined style={{ color: "#10B981" }} />}
                            placeholder="Mật khẩu"
                            style={{ borderRadius: 12, border: '1px solid #d9d9d9' }}
                        />
                    </Form.Item>

                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                        {/* Có thể thêm checkbox "Ghi nhớ" nếu cần */}
                        <div />
                        <Link to="/forgot-password" style={{ color: "#10B981", fontWeight: 600 }}>
                            Quên mật khẩu?
                        </Link>
                    </div>

                    <Form.Item>
                        <Button
                            type="primary"
                            htmlType="submit"
                            block
                            loading={loading}
                            style={{
                                height: 50,
                                borderRadius: 30, // Nút bo tròn viên thuốc
                                fontWeight: 700,
                                fontSize: 16,
                                background: "linear-gradient(135deg, #10B981 0%, #059669 100%)",
                                border: "none",
                                boxShadow: "0 4px 15px rgba(16, 185, 129, 0.4)", // Bóng đổ cho nút
                                transition: "all 0.3s"
                            }}
                        >
                            ĐĂNG NHẬP
                        </Button>
                    </Form.Item>

                    <div style={{ textAlign: "center", marginTop: 24 }}>
                        <Text style={{ color: '#666' }}>Bạn chưa có tài khoản? </Text>
                        <Link to="/register" style={{ color: "#10B981", fontWeight: 700 }}>
                            Đăng ký ngay
                        </Link>
                    </div>
                </Form>
            </Card>
        </div>
    );
};

export default LoginPage;