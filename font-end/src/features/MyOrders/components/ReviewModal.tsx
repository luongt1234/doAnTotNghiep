import React, { useState, useEffect } from 'react';
import { Modal, Form, Rate, Input, Button, message, Typography } from 'antd';
import { AxiosError } from 'axios';
import { DonHangDto } from '../../../lip/Common'; // Chỉnh lại đường dẫn import nếu cần
import axiosInstance from '../../../lip/axiosInstance'; // Chỉnh lại đường dẫn import nếu cần

const { TextArea } = Input;

interface ReviewModalProps {
    visible: boolean;
    order: DonHangDto | null;
    onClose: () => void;
    onSuccess?: () => void; // Callback để reload lại list đơn hàng ở trang cha nếu cần
}

const ReviewModal: React.FC<ReviewModalProps> = ({ visible, order, onClose, onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [form] = Form.useForm();

    // Reset form mỗi khi mở modal hoặc đổi đơn hàng
    useEffect(() => {
        if (visible && order) {
            form.resetFields();
            form.setFieldsValue({ so_sao: 5 }); // Mặc định 5 sao
        }
    }, [visible, order, form]);

    const handleSubmit = async (values: { so_sao: number; binh_luan: string }) => {
        if (!order) return;

        setLoading(true);
        const key = 'review_submit';
        message.loading({ content: 'Đang gửi đánh giá...', key });

        const reviewPayload = {
            donHangId: order.id,
            soSao: values.so_sao,
            binhLuan: values.binh_luan
        };

        try {
            await axiosInstance.post('/api/danhgia', reviewPayload);

            message.success({ content: 'Gửi đánh giá thành công!', key, duration: 2 });
            setLoading(false);

            if (onSuccess) {
                onSuccess();
            }
            onClose();
        } catch (error) {
            setLoading(false);
            let errorMessage = 'Không thể gửi đánh giá!';

            if (error instanceof AxiosError && error.response) {
                errorMessage = error.response.data?.message || error.message;
            }

            message.error({ content: errorMessage, key, duration: 3 });
        }
    };

    return (
        <Modal
            title="Đánh giá sản phẩm & dịch vụ"
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="back" onClick={onClose} disabled={loading}>
                    Đóng
                </Button>,
                <Button
                    key="submit"
                    type="primary"
                    loading={loading}
                    onClick={() => form.submit()}
                    style={{ backgroundColor: '#fadb14', borderColor: '#fadb14', color: '#000' }} // Style màu vàng cho nổi bật
                >
                    Gửi đánh giá
                </Button>,
            ]}
        >
            {order && (
                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                >
                    <div style={{ marginBottom: 16, textAlign: 'center' }}>
                        <Typography.Text strong>
                            Đơn hàng: {order.chiTietDonHangs?.[0]?.ten_san_pham}
                        </Typography.Text>
                        <br />
                        <Typography.Text type="secondary" style={{ fontSize: '12px' }}>
                            Mã đơn: {order.id.substring(0, 8)}...
                        </Typography.Text>
                    </div>

                    <Form.Item
                        name="so_sao"
                        label="Mức độ hài lòng"
                        rules={[{ required: true, message: 'Vui lòng chọn số sao!' }]}
                        style={{ textAlign: 'center' }}
                    >
                        <Rate style={{ fontSize: 32 }} tooltips={['Tệ', 'Kém', 'Bình thường', 'Tốt', 'Tuyệt vời']} />
                    </Form.Item>

                    <Form.Item
                        name="binh_luan"
                        label="Nhận xét chi tiết"
                        rules={[
                            { required: true, message: 'Vui lòng nhập nội dung đánh giá!' },
                            { min: 5, message: 'Nhận xét quá ngắn' }
                        ]}
                    >
                        <TextArea
                            rows={4}
                            placeholder="Chất lượng sản phẩm thế nào? Thái độ phục vụ ra sao?"
                            maxLength={500}
                            showCount
                        />
                    </Form.Item>
                </Form>
            )}
        </Modal>
    );
};

export default ReviewModal;