import React, { useState } from 'react';
import { Modal, Form, Input, Button, Typography, message, Radio, Space, DatePicker, InputNumber } from 'antd';
import { ShoppingCartOutlined, SendOutlined } from '@ant-design/icons';
import axiosInstance from '../../../lip/axiosInstance';
import { Product } from '../../../lip/Common';
import dayjs from 'dayjs';

const { Text } = Typography;

interface Props {
    visible: boolean;
    onClose: () => void;
    product: Product | null;
    currentUserId?: string;
}

const InstantOrderModal: React.FC<Props> = ({ visible, onClose, product }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    if (!product) return null;

    const onFinish = async (values: any) => {
        setLoading(true);
        try {
            const payload = {
                spd_id: product.id,
                so_luong: values.so_luong,
                phuong_thuc_nhan_hang: values.phuong_thuc_nhan_hang,
                ghi_chu_mua: values.ghi_chu || "",
                // Thêm 2 trường mới
                gia_de_nghi: values.gia_de_nghi,
                ngay_nhan_hang: values.ngay_nhan_hang ? values.ngay_nhan_hang.format("YYYY-MM-DD") : null
            };

            await axiosInstance.post('/api/donhang/tao-moi', payload);

            message.success('Đơn hàng đã được tạo thành công! Vui lòng chờ xác nhận.');
            form.resetFields();
            onClose();
        } catch (error: any) {
            console.error("Order creation failed:", error);
            message.error(error.response?.data?.message || 'Tạo đơn hàng thất bại. Vui lòng thử lại.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Modal
            title={<span style={{ color: '#10B981', fontWeight: 600 }}><ShoppingCartOutlined /> Đặt hàng nhanh</span>}
            visible={visible}
            onCancel={onClose}
            footer={null}
            width={600}
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={onFinish}
                size="large"
                initialValues={{
                    phuong_thuc_nhan_hang: "tai_kho",
                    gia_de_nghi: product.gia // Mặc định lấy giá niêm yết
                }}
            >
                {/* Thông tin sản phẩm (Đọc) */}
                <div style={{ background: '#f6ffed', padding: 16, borderRadius: 12, marginBottom: 20, border: '1px solid #b7eb8f' }}>
                    <Text strong style={{ fontSize: 16, color: '#27ae60' }}>{product.ten_san_pham}</Text>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
                        <Text type="secondary">Giá niêm yết:</Text>
                        <Text strong style={{ color: '#10B981' }}>{Number(product.gia).toLocaleString('vi-VN')}₫ / {product.ten_don_vi}</Text>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Text type="secondary">Tồn kho:</Text>
                        <Text>{Number(product.so_luong).toLocaleString('vi-VN')} {product.ten_don_vi}</Text>
                    </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Form.Item
                        name="so_luong"
                        label={`Số lượng (${product.ten_don_vi})`}
                        rules={[
                            { required: true, message: 'Nhập số lượng!' },
                            // Validate max nếu cần
                            // { type: 'number', max: product.so_luong, message: 'Vượt quá tồn kho' }
                        ]}
                        getValueFromEvent={(e) => Number(e.target.value)}
                    >
                        <Input type="number" min={1} placeholder="Số lượng mua" style={{ borderRadius: 8 }} />
                    </Form.Item>

                    <Form.Item
                        name="gia_de_nghi"
                        label="Giá đề nghị (VNĐ)"
                        tooltip="Bạn có thể đề xuất giá mua khác với giá niêm yết nếu mua số lượng lớn."
                        rules={[{ required: true, message: 'Nhập giá đề nghị!' }]}
                    >
                        <InputNumber
                            style={{ width: '100%', borderRadius: 8 }}
                            formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            // parser={(value) => value?.replace(/\$\s?|(,*)/g, '') as unknown as number}
                            min={1000}
                        />
                    </Form.Item>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Form.Item
                        name="ngay_nhan_hang"
                        label="Ngày nhận hàng dự kiến"
                        rules={[{ required: true, message: 'Chọn ngày nhận hàng!' }]}
                    >
                        <DatePicker
                            style={{ width: '100%', borderRadius: 8 }}
                            format="DD/MM/YYYY"
                            disabledDate={(current) => current && current < dayjs().startOf('day')} // Không chọn ngày quá khứ
                            placeholder="Chọn ngày"
                        />
                    </Form.Item>

                    <Form.Item
                        name="phuong_thuc_nhan_hang"
                        label="Phương thức nhận"
                        rules={[{ required: true, message: 'Chọn phương thức!' }]}
                    >
                        <Radio.Group buttonStyle="solid">
                            <Radio.Button value="tai_kho">Tự đến lấy</Radio.Button>
                            <Radio.Button value="giao_hang">Giao hàng</Radio.Button>
                        </Radio.Group>
                    </Form.Item>
                </div>

                <Form.Item name="ghi_chu" label="Ghi chú (Tùy chọn)">
                    <Input.TextArea rows={2} placeholder="Yêu cầu đặc biệt về đóng gói, thời gian..." style={{ borderRadius: 8 }} />
                </Form.Item>

                <Form.Item style={{ marginTop: 10 }}>
                    <Button
                        type="primary"
                        htmlType="submit"
                        block
                        size="large"
                        loading={loading}
                        icon={<SendOutlined />}
                        style={{ background: '#10B981', borderColor: '#10B981', borderRadius: 12, fontWeight: 600, height: 48 }}
                    >
                        Gửi Đơn Đặt Hàng
                    </Button>
                </Form.Item>

            </Form>
        </Modal>
    );
};

export default InstantOrderModal;