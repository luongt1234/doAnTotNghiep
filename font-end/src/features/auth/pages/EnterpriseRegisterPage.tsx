import React, { useState } from 'react';
import { Form, Input, Button, Typography, message, Upload, Card } from 'antd';
import { ShopOutlined, CloudUploadOutlined, BankOutlined, ArrowLeftOutlined, UserOutlined, MailOutlined, PhoneOutlined, EnvironmentOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../../lip/axiosInstance';
import { RcFile, UploadFile, UploadProps } from 'antd/es/upload/interface';

const { Title, Text, Paragraph } = Typography;

const BG_IMAGE = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2832&auto=format&fit=crop";

const EnterpriseRegisterPage: React.FC = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(0);

    // State lưu file (thay vì lưu URL)
    const [fileList, setFileList] = useState<UploadFile[]>([]);

    // Cấu hình Upload để KHÔNG tự động gửi, chỉ lưu file vào state
    const uploadProps: UploadProps = {
        onRemove: (file) => {
            setFileList((prev) => {
                const index = prev.indexOf(file);
                const newFileList = prev.slice();
                newFileList.splice(index, 1);
                return newFileList;
            });
        },
        beforeUpload: (file) => {
            // Giới hạn 1 file duy nhất
            setFileList([file]);
            return false; // Return false để chặn Antd tự upload
        },
        fileList,
        maxCount: 1,
        listType: "picture"
    };

    const onFinish = async (values: any) => {
        if (fileList.length === 0) {
            message.error("Vui lòng đính kèm Giấy phép kinh doanh!");
            return;
        }

        setLoading(true);
        try {
            // 1. Tạo FormData để chứa cả Text và File
            const formData = new FormData();

            // 2. Append các trường dữ liệu (snake_case để khớp với Backend sau này)
            formData.append('ten_doanh_nghiep', values.tenDoanhNghiep);
            formData.append('ma_so_thue', values.maSoThue);
            formData.append('email_lien_he', values.email);
            formData.append('so_dien_thoai', values.soDienThoai);
            formData.append('dia_chi_tru_so', values.diaChi);
            formData.append('nguoi_dai_dien', values.nguoiDaiDien);

            // 3. Append File ảnh vào FormData
            // Lưu ý: Key 'file' này phải trùng với tên tham số IFormFile ở Backend
            formData.append('file', fileList[0] as RcFile);

            // 4. Gửi Request với header multipart/form-data
            await axiosInstance.post('/api/auth/register-enterprise-request', formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            setCurrentStep(1);
            message.success('Gửi hồ sơ thành công!');
        } catch (error: any) {
            console.error(error);
            const msg = error.response?.data?.message || 'Gửi hồ sơ thất bại. Vui lòng thử lại.';
            message.error(msg);
        } finally {
            setLoading(false);
        }
    };

    if (currentStep === 1) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.6)), url('${BG_IMAGE}')`, backgroundSize: 'cover', backgroundPosition: 'center', padding: 20 }}>
                <Card style={{ maxWidth: 500, textAlign: 'center', borderRadius: 24, padding: 40, border: 'none', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
                    <div style={{ marginBottom: 24, background: '#f6ffed', width: 100, height: 100, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ShopOutlined style={{ fontSize: 48, color: '#52c41a' }} />
                    </div>
                    <Title level={2} style={{ color: '#27ae60', marginBottom: 16 }}>Hồ sơ đã được gửi!</Title>
                    <Paragraph style={{ fontSize: 16 }}>
                        Cảm ơn bạn đã đăng ký. Hồ sơ đang được xét duyệt.
                    </Paragraph>
                    <Button type="primary" size="large" onClick={() => navigate('/')} style={{ background: '#10B981', borderColor: '#10B981', width: '100%', height: 48, borderRadius: 12 }}>
                        Về trang chủ
                    </Button>
                </Card>
            </div>
        );
    }

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.7)), url('${BG_IMAGE}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundAttachment: 'fixed',
            padding: '40px 16px'
        }}>
            <Card
                style={{
                    width: '100%',
                    maxWidth: 700,
                    borderRadius: 24,
                    boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
                    border: 'none',
                    background: 'rgba(255, 255, 255, 0.98)'
                }}
                bodyStyle={{ padding: '32px 40px' }}
            >
                <div style={{ position: 'relative', textAlign: 'center', marginBottom: 32 }}>
                    <Button type="text" icon={<ArrowLeftOutlined />} onClick={() => navigate('/register')} style={{ position: 'absolute', left: 0, top: 0 }}>Quay lại</Button>
                    <Title level={3} style={{ margin: 0, color: '#10B981' }}>Hồ Sơ Doanh Nghiệp</Title>
                    <Text type="secondary">Đăng ký xét duyệt đối tác Công ty / Hợp tác xã</Text>
                </div>

                <Form onFinish={onFinish} layout="vertical" size="large">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
                        <Form.Item name="tenDoanhNghiep" label="Tên Công ty / HTX" rules={[{ required: true, message: 'Vui lòng nhập tên DN' }]} style={{ gridColumn: '1 / -1' }}>
                            <Input prefix={<ShopOutlined style={{ color: '#10B981' }} />} placeholder="Nhập tên đầy đủ theo GPKD" style={{ borderRadius: 8 }} />
                        </Form.Item>

                        <Form.Item name="maSoThue" label="Mã số thuế" rules={[{ required: true, message: 'Vui lòng nhập MST' }]}>
                            <Input prefix={<BankOutlined style={{ color: '#10B981' }} />} placeholder="VD: 0101234567" style={{ borderRadius: 8 }} />
                        </Form.Item>

                        <Form.Item name="nguoiDaiDien" label="Người đại diện" rules={[{ required: true, message: 'Vui lòng nhập người đại diện' }]}>
                            <Input prefix={<UserOutlined style={{ color: '#10B981' }} />} placeholder="Họ tên người liên hệ" style={{ borderRadius: 8 }} />
                        </Form.Item>

                        <Form.Item name="email" label="Email doanh nghiệp" rules={[{ required: true, type: 'email', message: 'Email không hợp lệ' }]}>
                            <Input prefix={<MailOutlined style={{ color: '#10B981' }} />} placeholder="contact@company.com" style={{ borderRadius: 8 }} />
                        </Form.Item>

                        <Form.Item name="soDienThoai" label="Số điện thoại" rules={[{ required: true, message: 'Vui lòng nhập SĐT' }]}>
                            <Input prefix={<PhoneOutlined style={{ color: '#10B981' }} />} placeholder="Hotline / SĐT" style={{ borderRadius: 8 }} />
                        </Form.Item>

                        <Form.Item name="diaChi" label="Địa chỉ trụ sở" style={{ gridColumn: '1 / -1' }} rules={[{ required: true, message: 'Vui lòng nhập địa chỉ' }]}>
                            <Input prefix={<EnvironmentOutlined style={{ color: '#10B981' }} />} placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố..." style={{ borderRadius: 8 }} />
                        </Form.Item>

                        <Form.Item label="Giấy phép kinh doanh (Bản scan/ảnh)" style={{ gridColumn: '1 / -1' }} required tooltip="Bắt buộc để xét duyệt">
                            {/* Dùng uploadProps đã cấu hình để chặn upload tự động */}
                            <Upload.Dragger
                                {...uploadProps}
                                style={{ background: '#f0fdf4', border: '1px dashed #10B981', borderRadius: 12 }}
                            >
                                <p className="ant-upload-drag-icon"><CloudUploadOutlined style={{ color: '#10B981', fontSize: 32 }} /></p>
                                <p className="ant-upload-text" style={{ fontSize: 14 }}>Kéo thả hoặc click để tải lên GPKD</p>
                                <p className="ant-upload-hint" style={{ fontSize: 12, color: '#999' }}>Hỗ trợ: .png, .jpg, .pdf (Max 5MB)</p>
                            </Upload.Dragger>
                        </Form.Item>
                    </div>

                    <Form.Item style={{ marginTop: 12, marginBottom: 0 }}>
                        <Button type="primary" htmlType="submit" loading={loading} block style={{ height: 50, background: 'linear-gradient(135deg, #faad14 0%, #d48806 100%)', border: 'none', fontSize: 16, fontWeight: 'bold', borderRadius: 12, boxShadow: '0 4px 12px rgba(250, 173, 20, 0.4)' }}>
                            GỬI HỒ SƠ XÉT DUYỆT
                        </Button>
                    </Form.Item>
                </Form>
            </Card>
        </div>
    );
};

export default EnterpriseRegisterPage;