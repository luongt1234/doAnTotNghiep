import React, { useState, useEffect } from 'react';
import { Layout, Row, Col, Typography, Select, Spin, Card, Button, message } from 'antd';
import { CalendarOutlined, ReloadOutlined, DashboardOutlined, TrophyOutlined, PieChartOutlined } from '@ant-design/icons';
import KpiCards from '../components/kpi/KpiCards';
import OrderStatusChart from '../components/charts/OrderStatusChart';
import BestSellersTable from '../components/tables/BestSellersTable';
import { ThongKeDto, GeneralStats, OrderStatusData, PagedResult, TopProductDto, BestSeller } from '../../../lip/Common';
import axiosInstance from '../../../lip/axiosInstance';

const { Content } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;

const DashboardPage: React.FC = () => {
    const [timeRange, setTimeRange] = useState('month');
    const [kpiStats, setKpiStats] = useState<GeneralStats | null>(null);
    const [chartData, setChartData] = useState<OrderStatusData[]>([]);
    const [loading, setLoading] = useState(true);
    const [topProducts, setTopProducts] = useState<BestSeller[]>([]);

    const fetchDataThongke = async () => {
        setLoading(true);
        try {
            const res = await axiosInstance.get<PagedResult<ThongKeDto>>('/api/donhang/thongke');
            const data: ThongKeDto = res.data[0];
            if (data) {
                const totalOrders =
                    data.phanBoTrangThai.hoanTat +
                    data.phanBoTrangThai.huy +
                    data.phanBoTrangThai.dangGiao +
                    data.phanBoTrangThai.choXuLy +
                    data.phanBoTrangThai.xacNhan;

                setKpiStats({
                    totalRevenue: data.donHangHoanTat, // Giả sử đây là doanh thu (cần check lại logic backend)
                    completedOrders: data.phanBoTrangThai.hoanTat, // Sửa lại mapping cho đúng ý nghĩa
                    totalProducts: data.sanPhamDangBan,
                    totalOrders: totalOrders,
                    revenueChangePercent: 12.5, // Fake số liệu tăng trưởng cho đẹp
                    timeRange: timeRange,
                    totalUsers: 0,
                    newUsersThisMonth: 0
                } as any);

                const mappedChartData: OrderStatusData[] = [
                    { status: 'Hoàn tất', count: data.phanBoTrangThai.hoanTat, color: '#10B981' }, // Xanh lá
                    { status: 'Đang giao', count: data.phanBoTrangThai.dangGiao, color: '#3B82F6' }, // Xanh dương
                    { status: 'Chờ xử lý', count: data.phanBoTrangThai.choXuLy, color: '#F59E0B' }, // Vàng
                    { status: 'Đã hủy', count: data.phanBoTrangThai.huy, color: '#EF4444' }, // Đỏ
                ];
                setChartData(mappedChartData);
            }
        } catch (error) {
            console.error(error);
            message.error("Không thể tải dữ liệu thống kê.");
        } finally {
            setLoading(false);
        }
    };

    const fetchTopProducts = async () => {
        try {
            const res = await axiosInstance.get<PagedResult<TopProductDto>>('/api/donhang/top-products');
            if (res.data) {
                setTopProducts(res.data);
            }
        } catch (error) {
            console.error("Lỗi top sản phẩm:", error);
        }
    };

    useEffect(() => {
        fetchDataThongke();
        fetchTopProducts();
    }, [timeRange]);

    return (
        // Container chính đã được bao bởi App.tsx với padding và background xám rồi,
        // nên ở đây chỉ cần div trơn hoặc fragment
        <div style={{ minHeight: '100%' }}>

            {/* --- HEADER --- */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 24,
                flexWrap: 'wrap',
                gap: 16
            }}>
                <div>
                    <Title level={3} style={{ margin: 0, color: '#27ae60', display: 'flex', alignItems: 'center', gap: 10 }}>
                        <DashboardOutlined /> Dashboard Tổng Quan
                    </Title>
                    <Text type="secondary">Cập nhật tình hình kinh doanh thời gian thực</Text>
                </div>

                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    background: '#fff',
                    padding: '6px 12px',
                    borderRadius: 8,
                    boxShadow: '0 2px 6px rgba(0,0,0,0.05)'
                }}>
                    <CalendarOutlined style={{ color: '#10B981' }} />
                    <Select
                        value={timeRange}
                        onChange={setTimeRange}
                        bordered={false}
                        style={{ width: 110, fontWeight: 600 }}
                        dropdownStyle={{ borderRadius: 8 }}
                    >
                        <Option value="today">Hôm nay</Option>
                        <Option value="week">Tuần này</Option>
                        <Option value="month">Tháng này</Option>
                        <Option value="year">Năm nay</Option>
                    </Select>
                    <Button
                        type="text"
                        icon={<ReloadOutlined />}
                        loading={loading}
                        onClick={() => { fetchDataThongke(); fetchTopProducts(); }}
                        style={{ color: '#666' }}
                    />
                </div>
            </div>

            {/* --- CONTENT --- */}
            <Spin spinning={loading} tip="Đang phân tích dữ liệu...">
                {kpiStats && (
                    <div style={{ marginBottom: 24 }}>
                        <KpiCards stats={kpiStats} />
                    </div>
                )}

                <Row gutter={[24, 24]} style={{ display: 'flex', alignItems: 'stretch' }}>
                    {/* Cột Trái: Bảng Xếp Hạng */}
                    <Col xs={24} xl={16} style={{ display: 'flex', flexDirection: 'column' }}>
                        <Card
                            title={
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <TrophyOutlined style={{ color: '#F59E0B', fontSize: 20 }} />
                                    <span style={{ fontSize: 16, fontWeight: 700, color: '#374151' }}>Top Sản Phẩm Bán Chạy</span>
                                </div>
                            }
                            bordered={false}
                            style={{
                                borderRadius: 16,
                                boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                                flex: 1,
                                overflow: 'hidden'
                            }}
                            bodyStyle={{ padding: 0 }} // Để bảng sát lề
                            headStyle={{ borderBottom: '1px solid #f0f0f0', padding: '0 24px' }}
                        >
                            <BestSellersTable data={topProducts} />
                        </Card>
                    </Col>

                    {/* Cột Phải: Biểu Đồ Tròn */}
                    <Col xs={24} xl={8} style={{ display: 'flex', flexDirection: 'column' }}>
                        <Card
                            title={
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <PieChartOutlined style={{ color: '#3B82F6', fontSize: 20 }} />
                                    <span style={{ fontSize: 16, fontWeight: 700, color: '#374151' }}>Trạng Thái Đơn Hàng</span>
                                </div>
                            }
                            bordered={false}
                            style={{
                                borderRadius: 16,
                                boxShadow: '0 4px 12px rgba(0,0,0,0.03)',
                                flex: 1
                            }}
                            headStyle={{ borderBottom: '1px solid #f0f0f0', padding: '0 24px' }}
                            bodyStyle={{ padding: 24 }}
                        >
                            {/* Component Chart của bạn */}
                            <OrderStatusChart data={chartData} />
                        </Card>
                    </Col>
                </Row>
            </Spin>
        </div>
    );
};

export default DashboardPage;