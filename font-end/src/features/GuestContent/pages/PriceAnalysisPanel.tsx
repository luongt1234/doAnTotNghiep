import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import {
    Card,
    Spin,
    Alert,
    Typography,
    Row,
    Col,
    Statistic,
    Tag,
    Table,
    Divider,
} from 'antd';
import {
    RiseOutlined,
    FallOutlined,
    MinusOutlined,
    RobotOutlined,
    CalendarOutlined,
    DollarCircleOutlined,
} from '@ant-design/icons';
// Thư viện biểu đồ chuẩn của Ant Design
import { Area } from '@ant-design/plots';
import type { ColumnsType } from 'antd/es/table';

const { Title, Text } = Typography;

// --- INTERFACES (Giữ nguyên như cũ) ---
interface ForecastItem {
    tuan: string;
    ngay_cuoi_tuan: string;
    gia_du_doan: number;
}

interface PriceAnalysisResponse {
    id: string;
    san_pham: string;
    xu_huong: string;
    du_lieu_lich_su: { ngay: string; gia: number }[];
    du_lieu_du_bao: ForecastItem[];
}

// --- UTILS ---
const formatCurrency = (val: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(val);

const formatDateShort = (dateStr: string) => {
    const date = new Date(dateStr);
    return `${date.getDate()}/${date.getMonth() + 1}`;
};

// --- MAIN COMPONENT ---
const PriceAnalysisPanel: React.FC<{ productId: string }> = ({ productId }) => {
    const [data, setData] = useState<PriceAnalysisResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                // Gọi API Django
                const res = await axios.get(
                    `http://localhost:8000/api/analysis/predict/?id=${productId}`
                );
                setData(res.data);
            } catch (err) {
                setError('Chưa đủ dữ liệu lịch sử để phân tích sản phẩm này.');
            } finally {
                setLoading(false);
            }
        };
        if (productId) fetchData();
    }, [productId]);

    // --- XỬ LÝ DỮ LIỆU CHO BIỂU ĐỒ ANT DESIGN PLOTS ---
    // Ant Design Plots cần dữ liệu dạng mảng phẳng, có 1 trường để phân loại (type)
    const chartData = useMemo(() => {
        if (!data) return [];
        const history = data.du_lieu_lich_su.map((d) => ({
            date: d.ngay,
            price: d.gia,
            type: 'Lịch sử giá', // Nhãn cho chú thích
        }));
        const forecast = data.du_lieu_du_bao.map((d) => ({
            date: d.ngay_cuoi_tuan,
            price: d.gia_du_doan,
            type: 'Dự báo AI', // Nhãn cho chú thích
        }));
        // Nối lại thành 1 mảng duy nhất
        return [...history, ...forecast];
    }, [data]);

    // --- LOADING STATE ---
    if (loading) {
        return (
            <Card bordered={false} className="shadow-sm rounded-lg text-center py-12">
                <Spin size="large" tip="Đang phân tích dữ liệu thị trường..." />
            </Card>
        );
    }

    // --- ERROR STATE ---
    if (error || !data) {
        return (
            <Alert
                message="Không thể phân tích"
                description={error}
                type="warning"
                showIcon
                className="rounded-lg"
            />
        );
    }

    // --- LOGIC MÀU SẮC & ICON ---
    const isUp = data.xu_huong.includes('Tăng');
    const isDown = data.xu_huong.includes('Giảm');
    const trendColor = isUp ? '#52c41a' : isDown ? '#f5222d' : '#faad14'; // Màu chuẩn Antd (Xanh lá / Đỏ / Vàng)
    const TrendIcon = isUp ? RiseOutlined : isDown ? FallOutlined : MinusOutlined;

    // Giá hiện tại (lấy điểm cuối lịch sử)
    const currentPrice = data.du_lieu_lich_su[data.du_lieu_lich_su.length - 1]?.gia || 0;
    // Giá dự báo tuần tới (lấy điểm đầu dự báo)
    const nextWeekPrice = data.du_lieu_du_bao[0]?.gia_du_doan || 0;

    // --- CẤU HÌNH BIỂU ĐỒ VÙNG (AREA CHART CONFIG) ---
    // --- CẤU HÌNH BIỂU ĐỒ VÙNG (AREA CHART CONFIG - V2 CHUẨN) ---
    const areaConfig: any = {
        data: chartData,
        xField: 'date',
        yField: 'price',
        colorField: 'type', // QUAN TRỌNG: V2 dùng colorField thay vì seriesField
        shapeField: 'smooth', // QUAN TRỌNG: V2 dùng shapeField thay vì smooth: true

        // Cấu hình màu sắc
        scale: {
            color: {
                range: ['#1890ff', trendColor], // Màu sắc cho [Lịch sử, Dự báo]
            }
        },

        // Style vùng (độ mờ)
        style: {
            fillOpacity: 0.6,
        },

        // Cấu hình trục X và Y
        axis: {
            x: {
                labelFormatter: (v: any) => formatDateShort(v), // Format ngày 10/11
                tickCount: 8,
            },
            y: {
                labelFormatter: (v: any) =>
                    new Intl.NumberFormat('en-US', { notation: 'compact' }).format(Number(v)), // Format số gọn 30k
            }
        },

        // Cấu hình Tooltip (khi rê chuột vào)
        tooltip: {
            title: (d: any) => formatDateShort(d.date),
            items: [
                {
                    channel: 'y',
                    valueFormatter: (v: number) => formatCurrency(v) // Format tiền Việt
                }
            ]
        },

        legend: { position: 'top-left' },

        // LƯU Ý: Đã tạm ẩn annotations để tránh lỗi crash với phiên bản mới
        // annotations: [...] 
    };

    // --- CẤU HÌNH CỘT CHO BẢNG DỰ BÁO ---
    const tableColumns: ColumnsType<ForecastItem> = [
        {
            title: 'Tuần dự báo',
            dataIndex: 'tuan',
            key: 'tuan',
            render: (text, record) => (
                <div>
                    <Text strong>{text}</Text>
                    <br />
                    <Text type="secondary" style={{ fontSize: '12px' }}>
                        Kết thúc: {formatDateShort(record.ngay_cuoi_tuan)}
                    </Text>
                </div>
            ),
        },
        {
            title: 'Giá dự kiến',
            dataIndex: 'gia_du_doan',
            key: 'gia_du_doan',
            align: 'right',
            render: (price) => (
                <Text strong style={{ color: '#1890ff' }}>
                    {formatCurrency(price)}
                </Text>
            ),
        },
        {
            title: 'Biến động (dự kiến)',
            key: 'fluctuation',
            align: 'right',
            render: (_, record, index) => {
                // Tính toán % thay đổi so với tuần trước đó
                const prevPrice =
                    index === 0
                        ? currentPrice
                        : data.du_lieu_du_bao[index - 1].gia_du_doan;
                const percent = ((record.gia_du_doan - prevPrice) / prevPrice) * 100;
                const isPositive = percent >= 0;
                const ColorIcon = isPositive ? RiseOutlined : FallOutlined;
                const color = isPositive ? 'success' : 'error';

                return (
                    <Tag color={color} icon={<ColorIcon />}>
                        {isPositive ? '+' : ''}
                        {percent.toFixed(1)}%
                    </Tag>
                );
            },
        },
    ];

    // --- MAIN RENDER ---
    return (
        <Card
            bordered={false}
            className="shadow-sm rounded-lg overflow-hidden"
            bodyStyle={{ padding: '24px' }}
        >
            {/* Header */}
            <div style={{ marginBottom: '24px' }}>
                <Title level={4} style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                    <RobotOutlined style={{ color: '#1890ff' }} /> Phân Tích Giá & Dự Báo AI
                </Title>
                <Text type="secondary">Dữ liệu được cập nhật và phân tích theo tuần</Text>
            </div>

            {/* Summary Statistics Cards */}
            <Row gutter={[16, 16]} style={{ marginBottom: '32px' }}>
                <Col xs={24} sm={8}>
                    <Card bordered={true} className="bg-gray-50">
                        <Statistic
                            title={<Text type="secondary"><DollarCircleOutlined /> Giá hiện tại (ghi nhận)</Text>}
                            value={currentPrice}
                            formatter={(val) => formatCurrency(Number(val))}
                            valueStyle={{ fontWeight: 600 }}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card bordered={true} style={{ background: isUp ? '#f6ffed' : isDown ? '#fff1f0' : '#fffbe6' }}>
                        <Statistic
                            title={<Text type="secondary">Xu hướng chung (4 tuần tới)</Text>}
                            value={data.xu_huong}
                            valueStyle={{ color: trendColor, fontWeight: 'bold' }}
                            prefix={<TrendIcon />}
                        />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card bordered={true} className="bg-blue-50">
                        <Statistic
                            title={<Text type="secondary"><CalendarOutlined /> Dự báo tuần tiếp theo</Text>}
                            value={nextWeekPrice}
                            formatter={(val) => formatCurrency(Number(val))}
                            valueStyle={{ color: '#1890ff', fontWeight: 600 }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* Chart Section */}
            <div style={{ height: '350px', marginBottom: '32px' }}>
                <Text strong style={{ marginBottom: 16, display: 'block' }}>Biểu đồ biến động lịch sử và tương lai</Text>
                {/* Component biểu đồ của Ant Design Plots */}
                <Area {...areaConfig} />
            </div>

            <Divider />

            {/* Forecast Table Section */}
            <div>
                <Text strong style={{ marginBottom: 16, display: 'block' }}>Chi tiết dự báo 4 tuần tới</Text>
                <Table
                    dataSource={data.du_lieu_du_bao}
                    columns={tableColumns}
                    pagination={false}
                    rowKey="tuan"
                    size="middle"
                    bordered
                />
                <Alert
                    style={{ marginTop: 16 }}
                    type="info"
                    showIcon
                    icon={<RobotOutlined />}
                    message="Lưu ý: Kết quả chỉ mang tính chất tham khảo."
                />
            </div>
        </Card>
    );
};

export default PriceAnalysisPanel;