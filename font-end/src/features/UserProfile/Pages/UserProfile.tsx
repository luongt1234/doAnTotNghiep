import React, { useState, useEffect } from 'react';
import {
    Form,
    Input,
    Button,
    Spin,
    Typography,
    Descriptions,
    Divider,
    message,
    Card,
    Tag,
    Avatar
} from 'antd';
import { UserOutlined, EditOutlined, SaveOutlined, CloseOutlined, PhoneOutlined, HomeOutlined, BankOutlined } from '@ant-design/icons';
import axiosInstance from '../../../lip/axiosInstance'; // Đảm bảo đường dẫn đúng

const { Title, Text } = Typography;
const { TextArea } = Input;

// --- Định nghĩa Interface (Chỉ dùng nếu file là .tsx) ---
interface VaiTro {
    id: string;
    tenHienThi: string;
}

interface User {
    id: string;
    hoTen: string;
    email: string;
    soDienThoai: string;
    diaChi?: string; // Thêm trường này
    thongTinNganHang?: string; // Thêm trường này
    anhDaiDienUrl?: string; // Thêm trường này
    diemUyTin: number;
    vaiTro: VaiTro;
}

const UserProfile: React.FC = () => {
    const [profile, setProfile] = useState<User | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [form] = Form.useForm();

    // 1. Fetch Data
    useEffect(() => {
        const fetchProfile = async () => {
            // Cách 1: Lấy từ LocalStorage (Nhanh nhưng có thể cũ)
            const state = localStorage.getItem('auth-storage');
            let userFromStorage = null;
            if (state) {
                try {
                    const parsed = JSON.parse(state);
                    userFromStorage = parsed?.state?.user || parsed?.user;
                } catch (e) {
                    console.error("Parse auth-storage error", e);
                }
            }

            // Cách 2: Gọi API lấy thông tin mới nhất (Khuyên dùng)
            // Nếu có ID trong storage, gọi API để lấy data mới nhất (đặc biệt là điểm uy tín, số dư...)
            if (userFromStorage?.id) {
                try {
                    // Giả sử endpoint là /nguoi-dung/me hoặc /nguoi-dung/{id}
                    const res = await axiosInstance.get(`/nguoi-dung/${userFromStorage.id}`);
                    // Nếu API trả về data chuẩn thì set, không thì dùng storage
                    setProfile(res.data || userFromStorage);
                } catch (error) {
                    console.error("Lỗi fetch profile API:", error);
                    setProfile(userFromStorage); // Fallback về storage nếu lỗi mạng
                }
            } else {
                setProfile(userFromStorage);
            }

            setLoading(false);
        };

        fetchProfile();
    }, []);

    // 2. Xử lý Lưu
    const handleSave = async (values: any) => {
        if (!profile) return;
        setLoading(true); // Hiển thị loading khi đang lưu
        try {
            const updateData = {
                hoTen: values.hoTen,
                soDienThoai: values.soDienThoai,
                diaChi: values.diaChi,
                thongTinNganHang: values.thongTinNganHang
            };

            // Gọi API Update
            await axiosInstance.put(`/nguoi-dung/${profile.id}`, updateData);

            // Cập nhật State & LocalStorage (để đồng bộ)
            const newProfile = { ...profile, ...updateData };
            setProfile(newProfile);

            // Cập nhật lại localStorage nếu cần thiết (tùy logic app của bạn)
            // localStorage.setItem('auth-storage', JSON.stringify({ state: { user: newProfile } }));

            setIsEditing(false);
            message.success("Cập nhật hồ sơ thành công!");
        } catch (error) {
            console.error("Lỗi cập nhật:", error);
            message.error("Cập nhật thất bại! Vui lòng thử lại.");
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
        form.resetFields(); // Reset form về initialValues
    };

    if (loading && !profile) {
        return <div style={{ textAlign: 'center', padding: '50px' }}><Spin size="large" tip="Đang tải hồ sơ..." /></div>;
    }

    if (!profile) {
        return <div style={{ textAlign: 'center', padding: '50px' }}>Không tìm thấy thông tin người dùng. Vui lòng đăng nhập lại.</div>;
    }

    return (
        <Card
            style={{ maxWidth: 900, margin: '20px auto', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}
            bodyStyle={{ padding: 32 }}
        >
            {/* Header Profile */}
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32, gap: 24 }}>
                <Avatar
                    size={80}
                    src={profile.anhDaiDienUrl}
                    icon={<UserOutlined />}
                    style={{ backgroundColor: '#10B981' }} // Màu xanh chủ đạo
                />
                <div>
                    <Title level={3} style={{ margin: 0, color: '#2c3e50' }}>{profile.hoTen}</Title>
                    <Text type="secondary">{profile.email}</Text>
                    <div style={{ marginTop: 8 }}>
                        <Tag color="blue">{profile.vaiTro?.tenHienThi || "Người dùng"}</Tag>
                        <Tag color="gold">Uy tín: {profile.diemUyTin || 0} điểm</Tag>
                    </div>
                </div>
                {!isEditing && (
                    <Button
                        type="default"
                        icon={<EditOutlined />}
                        style={{ marginLeft: 'auto', borderRadius: 20 }}
                        onClick={() => setIsEditing(true)}
                    >
                        Chỉnh sửa
                    </Button>
                )}
            </div>

            <Divider />

            {/* Form Chi tiết */}
            <Form
                form={form}
                layout="vertical"
                onFinish={handleSave}
                initialValues={profile}
                disabled={!isEditing && !loading} // Disable toàn bộ form khi không edit
            >
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                    <Form.Item
                        name="hoTen"
                        label="Họ và tên"
                        rules={[{ required: true, message: 'Họ tên không được để trống' }]}
                    >
                        {isEditing ? <Input size="large" /> : <Text strong>{profile.hoTen}</Text>}
                    </Form.Item>

                    <Form.Item
                        name="soDienThoai"
                        label={<span><PhoneOutlined /> Số điện thoại</span>}
                        rules={[
                            { required: true, message: 'Vui lòng nhập SĐT' },
                            { pattern: /^(0?)(3[2-9]|5[6|8|9]|7[0|6-9]|8[0-6|8|9]|9[0-4|6-9])[0-9]{7}$/, message: 'Số điện thoại không hợp lệ' }
                        ]}
                    >
                        {isEditing ? <Input size="large" /> : <Text>{profile.soDienThoai || '---'}</Text>}
                    </Form.Item>

                    <Form.Item
                        name="diaChi"
                        label={<span><HomeOutlined /> Địa chỉ</span>}
                        style={{ gridColumn: '1 / -1' }} // Full width
                    >
                        {isEditing ? <TextArea rows={2} /> : <Text>{profile.diaChi || 'Chưa cập nhật'}</Text>}
                    </Form.Item>

                    <Form.Item
                        name="thongTinNganHang"
                        label={<span><BankOutlined /> Thông tin ngân hàng</span>}
                        tooltip="Dùng để nhận thanh toán (Tên NH - STK - Tên CTK)"
                        style={{ gridColumn: '1 / -1' }}
                    >
                        {isEditing ? <TextArea rows={2} placeholder="VD: Vietcombank - 0123456789 - NGUYEN VAN A" /> : <Text>{profile.thongTinNganHang || 'Chưa cập nhật'}</Text>}
                    </Form.Item>
                </div>

                {isEditing && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
                        <Button onClick={handleCancel} icon={<CloseOutlined />} size="large">
                            Hủy bỏ
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            icon={<SaveOutlined />}
                            size="large"
                            loading={loading}
                            style={{ backgroundColor: '#10B981', borderColor: '#10B981' }}
                        >
                            Lưu thay đổi
                        </Button>
                    </div>
                )}
            </Form>
        </Card>
    );
};

export default UserProfile;