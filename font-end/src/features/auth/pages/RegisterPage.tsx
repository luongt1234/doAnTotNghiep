import React, { useState } from 'react';
import { Form, Input, Button, Card, Typography, Radio, Space, message } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, PhoneOutlined, IdcardOutlined, ShopOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import axiosInstance from '../../../lip/axiosInstance';

const { Title, Text } = Typography;

// Ảnh nền
const BG_IMAGE = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2832&auto=format&fit=crop";

interface RegisterPageProps {
  setIsAuthenticated: (auth: boolean) => void;
  setUserRole: (role: string) => void;
}

const ROLE_IDS = {
  NONG_DAN: 'e64c69ac-ae93-11f0-b24d-047c163270ca',
  THUONG_LAI: 'e64c6b0a-ae93-11f0-b24d-047c163270ca',
};

const RegisterPage: React.FC<RegisterPageProps> = ({ setIsAuthenticated, setUserRole }) => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState(ROLE_IDS.NONG_DAN);

  const onFinish = async (values: any) => {
    setLoading(true);
    try {
      const payload = {
        username: values.username,
        password: values.password,
        hoTen: values.hoTen,
        email: values.email,
        soDienThoai: values.soDienThoai,
        vaiTroId: role,
        diaChi: ""
      };

      const res = await axiosInstance.post('/api/auth/register', payload);

      if (res.data) {
        message.success('Đăng ký thành công! Vui lòng đăng nhập.');
        navigate('/login');
      }
    } catch (error: any) {
      console.error("Register Error:", error);
      const msg = error.response?.data?.message || 'Đăng ký thất bại. Vui lòng thử lại.';
      message.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      backgroundImage: `linear-gradient(135deg, rgba(16, 185, 129, 0.8) 0%, rgba(5, 150, 105, 0.9) 100%), url('${BG_IMAGE}')`,
      backgroundSize: 'cover',
      padding: '20px'
    }}>

      <Card
        style={{
          width: "100%",
          maxWidth: 500,
          borderRadius: 24,
          boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
          background: "#ffffff",
          border: "none",
          overflow: 'hidden'
        }}
        bodyStyle={{ padding: "40px 32px" }}
      >
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h1 style={{ color: "#10B981", margin: 0, fontSize: 32 }}>🌾 AgriMarket</h1>
          <Text type="secondary" style={{ fontSize: 16 }}>Đăng ký tài khoản thành viên</Text>
        </div>

        <Form
          name="register"
          onFinish={onFinish}
          layout="vertical"
          size="large"
          initialValues={{ remember: true }}
        >
          {/* CHỌN VAI TRÒ (CHỈ NÔNG DÂN & THƯƠNG LÁI) */}
          <Form.Item label="Bạn muốn đăng ký với vai trò?" style={{ marginBottom: 24 }}>
            <Radio.Group
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ width: '100%', display: 'flex', gap: 12 }}
            >
              <Radio.Button
                value={ROLE_IDS.NONG_DAN}
                style={{
                  flex: 1, height: 'auto', padding: '12px', borderRadius: 12,
                  textAlign: 'center', border: role === ROLE_IDS.NONG_DAN ? '2px solid #10B981' : '1px solid #d9d9d9',
                  background: role === ROLE_IDS.NONG_DAN ? '#F0FDF4' : 'white',
                  color: role === ROLE_IDS.NONG_DAN ? '#10B981' : '#666'
                }}
              >
                <UserOutlined style={{ fontSize: 24, marginBottom: 4 }} />
                <div style={{ fontWeight: 600 }}>Nông Dân</div>
              </Radio.Button>

              <Radio.Button
                value={ROLE_IDS.THUONG_LAI}
                style={{
                  flex: 1, height: 'auto', padding: '12px', borderRadius: 12,
                  textAlign: 'center', border: role === ROLE_IDS.THUONG_LAI ? '2px solid #10B981' : '1px solid #d9d9d9',
                  background: role === ROLE_IDS.THUONG_LAI ? '#F0FDF4' : 'white',
                  color: role === ROLE_IDS.THUONG_LAI ? '#10B981' : '#666'
                }}
              >
                <IdcardOutlined style={{ fontSize: 24, marginBottom: 4 }} />
                <div style={{ fontWeight: 600 }}>Thương Lái</div>
              </Radio.Button>
            </Radio.Group>
          </Form.Item>

          <Form.Item name="hoTen" rules={[{ required: true, message: 'Vui lòng nhập họ tên!' }]}>
            <Input prefix={<UserOutlined style={{ color: '#10B981' }} />} placeholder="Họ và tên đầy đủ" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item name="email" rules={[{ required: true, message: 'Vui lòng nhập Email!' }, { type: 'email', message: 'Email không hợp lệ!' }]}>
            <Input prefix={<MailOutlined style={{ color: '#10B981' }} />} placeholder="Email liên hệ" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item name="soDienThoai" rules={[{ required: true, message: 'Vui lòng nhập SĐT!' }]}>
            <Input prefix={<PhoneOutlined style={{ color: '#10B981' }} />} placeholder="Số điện thoại" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item name="username" rules={[{ required: true, message: 'Vui lòng nhập tên đăng nhập!' }]}>
            <Input prefix={<UserOutlined style={{ color: '#10B981' }} />} placeholder="Tên đăng nhập" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item name="password" rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}>
            <Input.Password prefix={<LockOutlined style={{ color: '#10B981' }} />} placeholder="Mật khẩu" style={{ borderRadius: 8 }} />
          </Form.Item>

          <Form.Item style={{ marginTop: 32 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={loading}
              block
              style={{
                height: 50,
                borderRadius: 30,
                background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                border: 'none',
                fontSize: 16,
                fontWeight: 700,
                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.4)'
              }}
            >
              ĐĂNG KÝ TÀI KHOẢN
            </Button>
          </Form.Item>

          {/* --- LIÊN KẾT ĐĂNG KÝ DOANH NGHIỆP --- */}
          <div style={{ textAlign: 'center', padding: '12px', background: '#FFFBE6', borderRadius: 8, border: '1px dashed #FFE58F', marginBottom: 20 }}>
            <ShopOutlined style={{ color: '#FAAD14', marginRight: 8 }} />
            <Text type="secondary">Bạn đại diện cho Doanh nghiệp?</Text> <br />
            <Link to="/register-enterprise" style={{ color: '#FAAD14', fontWeight: 700, textDecoration: 'underline' }}>
              Đăng ký hồ sơ xét duyệt tại đây
            </Link>
          </div>

          <div style={{ textAlign: 'center' }}>
            <Text type="secondary">Đã có tài khoản? </Text>
            <Link to="/login" style={{ color: '#10B981', fontWeight: 600 }}>Đăng nhập ngay</Link>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default RegisterPage;