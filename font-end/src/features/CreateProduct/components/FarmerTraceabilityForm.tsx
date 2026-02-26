import React, { useState, useEffect } from 'react';
import { Button, Form, Input, Spin, Card, Typography, Alert, Space, Radio, Row, Col } from 'antd';
import { getNextAllowedAction, ICreateLogPayload, INhatKySanPhamDTO } from '../../../lip/Common';
import { useParams, useNavigate } from 'react-router-dom'; // Thêm useNavigate để có nút quay lại
import axiosInstance from '../../../lip/axiosInstance';
import { QrcodeOutlined, SendOutlined, ArrowLeftOutlined, CheckCircleOutlined, SyncOutlined, RocketOutlined } from '@ant-design/icons';

const { Title, Text, Paragraph } = Typography;
const API_BASE = '/api/NhatKiSanPham';

const ACTION_QUAN_LY = 'quan_ly_sinh_truong';
const ACTION_THU_HOACH = 'hoan_tat_thu_hoach';
const ACTION_XUAT_KHO = 'xuat_kho_chot_gia';

// Ảnh nền nông trại (bạn có thể thay link khác)
const FARM_BACKGROUND = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2832&auto=format&fit=crop";

interface FarmerFormProps { }

const FarmerTraceabilityForm: React.FC<FarmerFormProps> = ({ }) => {
    const navigate = useNavigate();
    const { sanPhamId } = useParams<{ sanPhamId: string }>();
    const [loading, setLoading] = useState<boolean>(true);
    const [nextAction, setNextAction] = useState<string | null>(null);
    const [message, setMessage] = useState<string>('');
    const [form] = Form.useForm();
    const [lastAction, setLastAction] = useState<string | null>(null);

    const fetchCurrentStatus = async () => {
        setLoading(true);
        try {
            const response = await axiosInstance.get(`${API_BASE}?sanPhamId=${sanPhamId}`);
            const logs: INhatKySanPhamDTO[] = response.data;

            const lastLogEntry = logs.length > 0
                ? logs.sort((a, b) => new Date(b.thoi_gian).getTime() - new Date(a.thoi_gian).getTime())[0]
                : null;

            const lastActionCode = lastLogEntry?.hanh_dong || null;
            setLastAction(lastActionCode);

            const next = getNextAllowedAction(lastActionCode);
            setNextAction(next);

        } catch (error) {
            setMessage('Lỗi tải dữ liệu. Vui lòng kiểm tra kết nối.');
            setNextAction(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCurrentStatus();
    }, [sanPhamId]);

    const sendLog = async (actionToSend: string, values: { moTa: string, hinhAnhUrl?: string, gia?: number, soLuong?: number}) => {
        if (!sanPhamId) return;

        setLoading(true);
        setMessage(`Đang ghi hành động '${actionToSend}' lên Blockchain (vui lòng chờ 10-20s)...`);

        try {
            const payload: ICreateLogPayload = {
                sanPhamId: sanPhamId,
                hanhDong: actionToSend,
                moTa: values.moTa,
                hinhAnhUrl: values.hinhAnhUrl,
                gia: values.gia,    
                soLuong: values.soLuong
            };

            await axiosInstance.post(API_BASE, payload);

            setMessage(`Bước '${actionToSend.toUpperCase()}' hoàn tất. Đã gửi giao dịch.`);
            form.resetFields();
            setTimeout(fetchCurrentStatus, 1000);

        } catch (error: any) {
            setMessage(`Lỗi ghi nhật ký: ${error.response?.data || error.message}`);
        } finally {
            setLoading(false);
        }
    };
    const isFinished = nextAction === null;

    const isReadyToHarvestChoice =
        lastAction === ACTION_QUAN_LY && nextAction === ACTION_THU_HOACH;

    // --- FORM COMPONENT ---
    const CommonLogForm = () => (
        <Form form={form} onFinish={(values) => sendLog(nextAction!, values)} layout="vertical">
            <Form.Item label="Hành động tiếp theo" style={{ marginBottom: 12 }}>
                <Alert
                    message={nextAction!.toUpperCase().replace(/_/g, ' ')}
                    type="info"
                    showIcon
                    style={{ borderRadius: 8, fontWeight: 600, color: '#096dd9', backgroundColor: '#e6f7ff', border: '1px solid #91d5ff' }}
                />
            </Form.Item>
            <Form.Item name="moTa" label="Mô tả chi tiết" rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}>
                <Input.TextArea rows={4} placeholder={`Chi tiết về hành động ${nextAction}...`} style={{ borderRadius: 8 }} />
            </Form.Item>
            <Form.Item name="hinhAnhUrl" label="Ảnh minh chứng (URL)">
                <Input placeholder="Link ảnh sau khi đã upload lên server" style={{ borderRadius: 8 }} />
            </Form.Item>
            <Form.Item>
                <Button type="primary" htmlType="submit" loading={loading} style={{ width: '100%', height: 48, borderRadius: 8, fontSize: 16, background: '#10B981', borderColor: '#10B981' }} icon={<SendOutlined />}>
                    Ghi Log & Xác thực
                </Button>
            </Form.Item>
        </Form>
    );

    const HarvestChoiceForm = () => (
        <div style={{ marginTop: 10 }}>
            <Alert message="Lô hàng đã hoàn thành giai đoạn quản lý sinh trưởng." type="warning" showIcon style={{ marginBottom: 20, borderRadius: 8 }} />

            <Form form={form}
                layout="vertical"
                initialValues={{ actionChoice: ACTION_THU_HOACH }}
                onFinish={(values: { moTa: string, hinhAnhUrl?: string, actionChoice: string }) =>
                    sendLog(values.actionChoice, values)}
            >
                <Form.Item
                    name="actionChoice"
                    label="Quyết định tiếp theo của bạn là gì?"
                    rules={[{ required: true, message: 'Vui lòng chọn 1 hành động' }]}
                >
                    <Radio.Group style={{ width: '100%' }}>
                        <Space direction="vertical" style={{ width: '100%' }}>
                            <Radio.Button value={ACTION_THU_HOACH} style={{ height: 'auto', padding: '12px', borderRadius: 8, marginBottom: 10, width: '100%', border: '1px solid #b7eb8f', background: '#f6ffed' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <CheckCircleOutlined style={{ fontSize: 20, color: '#52c41a' }} />
                                    <div>
                                        <Text strong style={{ color: '#52c41a' }}>TIẾN HÀNH THU HOẠCH</Text>
                                        <div style={{ fontSize: 12, color: '#666' }}>Cây trồng đã đạt độ chín, kết thúc chăm sóc để thu hoạch.</div>
                                    </div>
                                </div>
                            </Radio.Button>

                            <Radio.Button value={ACTION_QUAN_LY} style={{ height: 'auto', padding: '12px', borderRadius: 8, width: '100%', border: '1px solid #d9d9d9' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                    <SyncOutlined style={{ fontSize: 20, color: '#1890ff' }} />
                                    <div>
                                        <Text strong style={{ color: '#1890ff' }}>TIẾP TỤC CHĂM SÓC</Text>
                                        <div style={{ fontSize: 12, color: '#666' }}>Cây chưa chín, cần thêm phân bón/nước hoặc thời gian.</div>
                                    </div>
                                </div>
                            </Radio.Button>
                        </Space>
                    </Radio.Group>
                </Form.Item>

                <Form.Item name="moTa" label="Mô tả lý do/chi tiết" rules={[{ required: true, message: 'Mô tả là bắt buộc' }]}>
                    <Input.TextArea rows={3} placeholder="Vd: Quyết định thu hoạch vì lúa đã ngả vàng đều..." style={{ borderRadius: 8 }} />
                </Form.Item>
                <Form.Item name="hinhAnhUrl" label="Ảnh minh chứng">
                    <Input placeholder="Link ảnh hiện trạng cây trồng" style={{ borderRadius: 8 }} />
                </Form.Item>

                <Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} style={{ width: '100%', height: 48, borderRadius: 8, background: '#10B981', borderColor: '#10B981' }} icon={<SendOutlined />}>
                        Xác nhận & Ghi Block
                    </Button>
                </Form.Item>
            </Form>
        </div>
    );

    const FinalizationForm: React.FC = () => (
        <div style={{ marginTop: 10 }}>
            <Alert
                message="Bước cuối cùng: Đóng gói & Xuất kho"
                description="Nhập số lượng thực tế thu được để hệ thống cập nhật kho và mở bán sản phẩm."
                type="success"
                showIcon
                style={{ marginBottom: 20, borderRadius: 8 }}
            />

            <Form
                form={form}
                onFinish={(values) => sendLog(ACTION_XUAT_KHO, values)}
                layout="vertical"
            >
                <Row gutter={16}>
                    <Col span={12}>
                        <Form.Item
                            name="gia"
                            label="Giá bán chính thức (VNĐ)"
                            rules={[{ required: true, message: 'Vui lòng nhập giá bán' }]}
                        >
                            <Input type="number" min={1000} suffix="VNĐ" style={{ borderRadius: 8 }} />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            name="soLuong"
                            label="Số lượng nhập kho"
                            rules={[{ required: true, message: 'Vui lòng nhập số lượng' }]}
                        >
                            <Input type="number" min={1} placeholder="Kg/Tấn..." style={{ borderRadius: 8 }} />
                        </Form.Item>
                    </Col>
                </Row>

                <Form.Item name="moTa" label="Ghi chú xuất kho" rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}>
                    <Input.TextArea rows={2} placeholder="Vd: Đóng gói quy cách 50kg/bao, chất lượng đạt chuẩn." style={{ borderRadius: 8 }} />
                </Form.Item>
                <Form.Item name="hinhAnhUrl" label="Ảnh sản phẩm hoàn thiện">
                    <Input placeholder="Link ảnh lô hàng đã đóng gói" style={{ borderRadius: 8 }} />
                </Form.Item>

                <Form.Item style={{ marginTop: 20 }}>
                    <Button type="primary" htmlType="submit" loading={loading} style={{ width: '100%', height: 50, borderRadius: 8, background: '#722ed1', borderColor: '#722ed1', fontSize: 16, fontWeight: 'bold' }} icon={<RocketOutlined />}>
                        🚀 Ghi Log, Chốt Kho & Mở Bán
                    </Button>
                </Form.Item>
            </Form>
        </div>
    );

    // --- MAIN RENDER ---
    return (
        <div style={{ minHeight: '100vh' }}> {/* Wrapper giữ chiều cao */}

            {/* 1. LỚP NỀN (BACKGROUND) - Dùng position: fixed để tràn màn hình */}
            <div style={{
                position: 'fixed', // Quan trọng: Cố định vị trí
                top: 0,
                left: 0,
                width: '100vw', // Full chiều rộng viewport
                height: '100vh', // Full chiều cao viewport
                backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.4), rgba(0, 0, 0, 0.4)), url('${FARM_BACKGROUND}')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                zIndex: 0, // Nằm dưới cùng
                pointerEvents: 'none' // Để không chặn click chuột vào content
            }} />

            {/* 2. LỚP NỘI DUNG (CONTENT) - Nổi lên trên */}
            <div style={{
                position: 'relative', // Để z-index hoạt động
                zIndex: 1, // Nổi lên trên background
                padding: "40px 16px",
                display: "flex",
                justifyContent: "center",
                alignItems: "flex-start"
            }}>
                <Card
                    style={{
                        width: '100%',
                        maxWidth: 600,
                        borderRadius: 16,
                        // Hiệu ứng kính mờ (Glassmorphism) đậm hơn chút để dễ đọc
                        boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
                        background: "rgba(255, 255, 255, 0.9)",
                        backdropFilter: "blur(10px)",
                        border: "1px solid rgba(255, 255, 255, 0.3)"
                    }}
                    bodyStyle={{ padding: "32px 24px" }}
                >
                    {/* Header Card */}
                    <div style={{ display: "flex", alignItems: "center", marginBottom: 24, justifyContent: 'space-between' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <div style={{ background: '#E6FFFB', padding: 10, borderRadius: 12 }}>
                                <QrcodeOutlined style={{ fontSize: 24, color: '#10B981' }} />
                            </div>
                            <div>
                                <Title level={3} style={{ margin: 0, color: '#10B981' }}>Nhật Ký Canh Tác</Title>
                                <Text type="secondary">Ghi lại hành trình minh bạch</Text>
                            </div>
                        </div>
                        <Button
                            icon={<ArrowLeftOutlined />}
                            onClick={() => navigate(-1)}
                            shape="circle"
                            size="large"
                            style={{ border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                        />
                    </div>

                    {/* Status Alert */}
                    <div style={{ marginBottom: 24 }}>
                        <Alert
                            message={isFinished ? "HOÀN TẤT QUY TRÌNH" : "TRẠNG THÁI HIỆN TẠI"}
                            description={isFinished
                                ? "✅ Lô hàng này đã hoàn tất quy trình sản xuất và đang được bán."
                                : <span style={{ fontWeight: 500 }}>Bước tiếp theo: <span style={{ color: '#10B981' }}>{nextAction?.toUpperCase().replace(/_/g, ' ') || '...'}</span></span>
                            }
                            type={isFinished ? "success" : "info"}
                            showIcon
                            style={{ borderRadius: 12, border: isFinished ? '1px solid #b7eb8f' : '1px solid #91d5ff' }}
                        />
                    </div>

                    {loading && !message && <div style={{ textAlign: 'center', padding: 20 }}><Spin size="large" tip="Đang tải dữ liệu..." /></div>}

                    {/* Nội dung form thay đổi theo trạng thái */}
                    {!loading && nextAction && !isFinished && (
                        <div style={{ pointerEvents: loading ? 'none' : 'auto' }}>
                            {isReadyToHarvestChoice ? (
                                <HarvestChoiceForm />
                            ) : nextAction === ACTION_XUAT_KHO ? (
                                <FinalizationForm />
                            ) : (
                                <CommonLogForm />
                            )}
                        </div>
                    )}

                    {/* Thông báo trạng thái gửi log */}
                    {message && (
                        <div style={{ marginTop: 24, textAlign: 'center', padding: 12, background: '#f9f9f9', borderRadius: 8 }}>
                            <Text type={message.includes("Lỗi") ? "danger" : "secondary"}>
                                {message}
                            </Text>
                            {message.includes("Đang ghi") && <Spin style={{ marginLeft: 10 }} />}
                        </div>
                    )}
                </Card>
            </div>
        </div>
    );
};

export default FarmerTraceabilityForm;