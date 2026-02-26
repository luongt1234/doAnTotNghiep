import React from 'react';
import { Card, Row, Col, Statistic, Typography } from 'antd';
import { ArrowUpOutlined, CheckCircleFilled, ShopFilled, WalletFilled } from '@ant-design/icons';
import { GeneralStats } from '../../../../lip/Common';

const { Text } = Typography;

interface KpiCardsProps {
    stats: GeneralStats;
}

const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('vi-VN', { style: 'decimal' }).format(amount);

// Component Card con để tái sử dụng style
const StatCard = ({ title, value, prefix, suffix, icon, color, bgColor }: any) => (
    <Card
        bordered={false}
        className="shadow-sm hover:shadow-md transition-all duration-300 rounded-lg h-full overflow-hidden relative"
        bodyStyle={{ padding: '20px 24px' }}
    >
        <div className="flex items-center mb-4">
            <div style={{
                backgroundColor: bgColor,
                color: color,
                padding: 10,
                borderRadius: '12px',
                marginRight: 12,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <span style={{ fontSize: 22 }}>{icon}</span>
            </div>
            <Text type="secondary" style={{ fontSize: 16, fontWeight: 500 }}>{title}</Text>
        </div>

        <Statistic
            value={value}
            valueStyle={{ fontWeight: 700, fontSize: 28, color: '#1f1f1f' }}
            prefix={prefix}
            suffix={suffix}
        />
    </Card>
);

const KpiCards: React.FC<KpiCardsProps> = ({ stats }) => {
    console.log({ stats })
    return (
        // ĐÃ FIX LỖI: Xóa dấu ' ở cuối dòng style
        <Row gutter={[24, 24]} style={{ marginBottom: "24px" }}>

            {/* 1. Tổng Doanh Thu */}
            <Col xs={24} sm={12} lg={8}> {/* Chia 3 cột (24/3 = 8) */}
                <StatCard
                    title="Tổng Doanh Thu"
                    value={formatCurrency(stats.totalRevenue)}
                    icon={<WalletFilled />}
                    color="#3f8600"
                    bgColor="#f6ffed"
                    suffix={
                        stats.revenueChangePercent > 0 ? (
                            <div style={{ display: 'inline-flex', alignItems: 'center', fontSize: 14, marginLeft: 8, backgroundColor: '#f6ffed', padding: '2px 8px', borderRadius: 20, color: '#3f8600', fontWeight: 600 }}>
                                <ArrowUpOutlined style={{ fontSize: 12, marginRight: 4 }} /> {stats.revenueChangePercent}%
                            </div>
                        ) : null
                    }
                />
            </Col>

            {/* 2. Đơn Hàng Hoàn Tất */}
            <Col xs={24} sm={12} lg={8}>
                <StatCard
                    title="Đơn Hàng Hoàn Tất"
                    value={stats.completedOrders}
                    icon={<CheckCircleFilled />}
                    color="#1890ff"
                    bgColor="#e6f7ff"
                    suffix={
                        <span style={{ fontSize: 18, color: '#8c8c8c', fontWeight: 400, marginLeft: 8 }}>
                            / {stats.totalOrders} <span style={{ fontSize: 13 }}>(Đơn)</span>
                        </span>
                    }
                />
            </Col>

            {/* 3. Sản Phẩm Đang Bán */}
            <Col xs={24} sm={12} lg={8}>
                <StatCard
                    title="Sản Phẩm Đang Bán"
                    value={stats.totalProducts}
                    icon={<ShopFilled />}
                    color="#faad14"
                    bgColor="#fffbe6"
                    suffix={<span style={{ fontSize: 14, color: '#8c8c8c', fontWeight: 400, marginLeft: 6 }}>sản phẩm</span>}
                />
            </Col>
        </Row>
    );
};

export default KpiCards;