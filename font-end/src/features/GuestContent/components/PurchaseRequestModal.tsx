// PurchaseRequestModal.jsx
import React, { useState, useEffect } from "react";
import {
    Modal,
    Form,
    InputNumber,
    Input,
    Button,
    Alert,
    Spin,
    Typography,
    Divider,
    message,
    Radio,
    Space,
    Row,
    Col
} from "antd";
import { ShoppingCartOutlined, SendOutlined, DollarCircleOutlined } from "@ant-design/icons";
import { useGuestContentStore } from "../../../store/GuestContentStore";
import { Product } from "../../../lip/Common";

const { Text } = Typography;
const { TextArea } = Input;

interface PurchaseRequestModalProps {
    visible: boolean;
    onClose: () => void;
    product: Product | null;
}

interface FormValues {
    soLuong: number;
    giaDeNghi?: number;
    phuongThucNhanHang: string;
    ghiChu?: string;
}

const PurchaseRequestModal: React.FC<PurchaseRequestModalProps> = ({
    visible,
    onClose,
    product,
}) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // GIỮ NGUYÊN LOGIC STORE CỦA BẠN
    const { createPurchaseRequest } = useGuestContentStore();

    useEffect(() => {
        if (visible && product) {
            form.resetFields();
            form.setFieldsValue({
                soLuong: 1,
                phuongThucNhanHang: "tai_kho", // Mặc định
                giaDeNghi: product.gia // Mặc định gợi ý giá gốc
            });
            setError(null);
        }
    }, [visible, product, form]);

    if (!product) return null;

    const handleFinish = async (values: FormValues) => {
        setLoading(true);
        setError(null);

        // Validate logic cũ của bạn
        if (values.soLuong > product.so_luong) {
            setError(
                `Số lượng yêu cầu ${values.soLuong} vượt quá số lượng còn lại ${product.so_luong}.`
            );
            setLoading(false);
            return;
        }

        // GIỮ NGUYÊN PAYLOAD CỦA BẠN
        const commandPayload = {
            sanPhamDangId: product.id, // Giữ nguyên tên trường này
            soLuong: values.soLuong,
            giaDeNghi: values.giaDeNghi || product.gia,
            phuongThucNhanHang: values.phuongThucNhanHang,
            ghiChu: values.ghiChu || "",
        };

        try {
            // Gọi hàm từ Store như cũ
            await createPurchaseRequest(commandPayload);

            setLoading(false);
            message.success("Gửi yêu cầu mua thành công!");
            onClose();
        } catch (err: any) {
            setLoading(false);
            setError(
                err.message || "Gửi yêu cầu thất bại, vui lòng thử lại sau."
            );
        }
    };

    return (
        <Modal
            title={
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ background: '#E6FFFB', padding: 6, borderRadius: 8, color: '#10B981' }}>
                        <ShoppingCartOutlined />
                    </span>
                    <span style={{ color: '#2c3e50', fontWeight: 600, fontSize: 18 }}>Gửi yêu cầu mua hàng</span>
                </div>
            }
            open={visible} // Antd v5 dùng 'open', nếu bạn dùng v4 thì đổi thành 'visible'
            onCancel={onClose}
            footer={null}
            width={600}
            centered
            style={{ top: 20 }}
        >
            <Spin spinning={loading}>
                {/* 1. KHỐI THÔNG TIN SẢN PHẨM (UI MỚI) */}
                <div style={{
                    background: '#f6ffed',
                    padding: '16px 20px',
                    borderRadius: 12,
                    border: '1px solid #b7eb8f',
                    marginBottom: 24
                }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <Text strong style={{ fontSize: 16, color: '#27ae60', display: 'block', marginBottom: 4 }}>
                                {product.ten_san_pham}
                            </Text>
                            <Text type="secondary" style={{ fontSize: 13 }}>
                                Cung cấp bởi: <span style={{ color: '#1890ff', fontWeight: 500 }}>{product.ten_nguoi_ban}</span>
                            </Text>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                            <Text style={{ fontSize: 12, color: '#888', display: 'block' }}>Kho hàng</Text>
                            <Text strong>{product.so_luong.toLocaleString('vi-VN')} {product.ten_don_vi}</Text>
                        </div>
                    </div>
                    <Divider style={{ margin: '12px 0', borderColor: '#d9f7be' }} />
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Text type="secondary">Đơn giá niêm yết:</Text>
                        <Text strong style={{ color: '#10B981', fontSize: 16 }}>
                            {product.gia.toLocaleString('vi-VN')}₫ / {product.ten_don_vi}
                        </Text>
                    </div>
                </div>

                {/* 2. FORM NHẬP LIỆU (GIỮ LOGIC, ĐỔI GIAO DIỆN) */}
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleFinish}
                    size="large"
                >
                    <Row gutter={16}>
                        <Col span={12}>
                            <Form.Item
                                name="soLuong"
                                label={`Số lượng mua (${product.ten_don_vi})`}
                                rules={[{ required: true, message: "Vui lòng nhập số lượng!" }]}
                            >
                                <InputNumber
                                    min={1}
                                    max={product.so_luong}
                                    style={{ width: "100%", borderRadius: 8 }}
                                    placeholder="Nhập số lượng"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={12}>
                            <Form.Item
                                name="giaDeNghi"
                                label={<span><DollarCircleOutlined /> Giá đề nghị (VNĐ)</span>}
                                help="Bạn có thể thương lượng giá nếu mua sỉ"
                            >
                                <InputNumber
                                    min={1000}
                                    style={{ width: "100%", borderRadius: 8 }}
                                    formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                                    // parser={(value) => value?.replace(/\$\s?|(,*)/g, '') as unknown as number}
                                    placeholder={`Giá gốc: ${product.gia}`}
                                />
                            </Form.Item>
                        </Col>
                    </Row>

                    <Form.Item
                        name="phuongThucNhanHang"
                        label="Phương thức nhận"
                        rules={[{ required: true, message: 'Chọn phương thức!' }]}
                    >
                        <Radio.Group buttonStyle="solid">
                            <Radio.Button value="tai_kho">Tự đến lấy</Radio.Button>
                            <Radio.Button value="giao_hang">Giao hàng</Radio.Button>
                        </Radio.Group>
                    </Form.Item>
                    <Form.Item
                        name="ghiChu"
                        label="Ghi chú cho người bán"
                    >
                        <TextArea
                            rows={3}
                            placeholder="VD: Yêu cầu đóng bao 50kg, giao vào buổi sáng..."
                            style={{ borderRadius: 8 }}
                        />
                    </Form.Item>

                    {error && (
                        <Alert
                            message="Không thể gửi yêu cầu"
                            description={error}
                            type="error"
                            showIcon
                            style={{ marginBottom: 16, borderRadius: 8 }}
                        />
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 10 }}>
                        <Button size="large" onClick={onClose} style={{ borderRadius: 8 }}>
                            Hủy bỏ
                        </Button>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={loading}
                            size="large"
                            icon={<SendOutlined />}
                            style={{
                                background: '#10B981',
                                borderColor: '#10B981',
                                borderRadius: 8,
                                fontWeight: 600,
                                padding: '0 32px',
                                boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
                            }}
                        >
                            Gửi Yêu Cầu
                        </Button>
                    </div>
                </Form>
            </Spin>
        </Modal>
    );
};

export default PurchaseRequestModal;