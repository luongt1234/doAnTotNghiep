import React, { useEffect, useState } from "react";
import { List, Avatar, Rate, Typography, Spin, Empty, Space } from "antd";
import { UserOutlined } from "@ant-design/icons";
import dayjs from "dayjs";
import Title from "antd/es/typography/Title";
import axiosInstance from "../../../lip/axiosInstance";
const { Text, Paragraph } = Typography;

interface ReviewDto {
    id: string;
    don_hang_id: string;
    nguoi_danh_gia_id: string;
    ten_nguoi_danh_gia: string;
    so_sao: number;
    binh_luan: string;
    ngay_danh_gia: string;
}

interface Props {
    productId: string;
}

const ProductReviewsPanel: React.FC<Props> = ({ productId }) => {
    const [reviews, setReviews] = useState<ReviewDto[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        const fetchReviews = async () => {
            if (!productId) return;
            setLoading(true);
            try {
                // Thay thế dòng này bằng hàm gọi API thực tế của bạn
                const res = await axiosInstance.get(`/api/danhgia/${productId}`);
                setReviews(res.data);

                // --- DỮ LIỆU MẪU (Xóa phần này khi ghép API) ---
                // await new Promise(r => setTimeout(r, 1000)); // Fake delay
                // const mockData: ReviewDto[] = [
                //     {
                //         id: "1",
                //         don_hang_id: "dh1",
                //         nguoi_danh_gia_id: "u1",
                //         ten_nguoi_danh_gia: "Nguyễn Văn A",
                //         so_sao: 5,
                //         binh_luan: "Gạo rất thơm, dẻo, đóng gói cẩn thận. Sẽ ủng hộ tiếp!",
                //         ngay_danh_gia: "2025-11-20T10:00:00Z"
                //     },
                //     {
                //         id: "2",
                //         don_hang_id: "dh2",
                //         nguoi_danh_gia_id: "u2",
                //         ten_nguoi_danh_gia: "Trần Thị B",
                //         so_sao: 4,
                //         binh_luan: "Giao hàng hơi chậm chút nhưng chất lượng sản phẩm tốt.",
                //         ngay_danh_gia: "2025-11-18T14:30:00Z"
                //     }
                // ];
                // setReviews(mockData);
                // ----------------------------------------------

            } catch (error) {
                console.error("Failed to fetch reviews", error);
            } finally {
                setLoading(false);
            }
        };

        fetchReviews();
    }, [productId]);

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '20px' }}><Spin size="large" /></div>;
    }

    if (reviews.length === 0) {
        return <Empty description="Chưa có đánh giá nào cho sản phẩm này" />;
    }

    const averageRating = (reviews.reduce((acc, curr) => acc + curr.so_sao, 0) / reviews.length).toFixed(1);

    return (
        <div style={{ padding: '0 10px' }}>
            <div style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 15 }}>
                <Title level={4} style={{ margin: 0 }}>{averageRating}/5.0</Title>
                <Rate allowHalf disabled value={parseFloat(averageRating)} />
                <Text type="secondary">({reviews.length} đánh giá)</Text>
            </div>

            <List
                itemLayout="horizontal"
                dataSource={reviews}
                renderItem={(item) => (
                    <List.Item>
                        <List.Item.Meta
                            // avatar={
                            //     <Avatar
                            //         src={item.anh_dai_dien_nguoi_danh_gia}
                            //         icon={<UserOutlined />}
                            //         size="large"
                            //     />
                            // }
                            title={
                                <Space>
                                    <Text strong>{item.ten_nguoi_danh_gia}</Text>
                                    <Text type="secondary" style={{ fontSize: '12px' }}>
                                        - {dayjs(item.ngay_danh_gia).format("DD/MM/YYYY HH:mm")}
                                    </Text>
                                </Space>
                            }
                            description={
                                <div>
                                    <Rate disabled value={item.so_sao} style={{ fontSize: 14, marginBottom: 5 }} />
                                    <Paragraph style={{ margin: 0 }}>{item.binh_luan}</Paragraph>
                                </div>
                            }
                        />
                    </List.Item>
                )}
            />
        </div>
    );
};

export default ProductReviewsPanel;