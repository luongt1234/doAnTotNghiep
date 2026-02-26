// src/features/MyStatistics/components/charts/OrderStatusChart.tsx
import React from 'react';
import { Card, Typography } from 'antd';
import { Pie } from '@ant-design/plots';
// import { OrderStatusData } from '../../../../lip/Common'; 

// Khai báo lại nếu chưa import được từ Common
export interface OrderStatusData {
    status: string;
    count: number;
    color: string;
}

// Khai báo kiểu dữ liệu cho AntV Plots (dạng mảng phẳng)
interface AntVPieData {
    status: string;
    count: number;
}

interface OrderStatusChartProps {
    data: OrderStatusData[];
}

const mockOrderStatusData: OrderStatusData[] = [
    { status: 'Hoàn tất', count: 1800, color: '#52c41a' },
    { status: 'Đang giao', count: 250, color: '#faad14' },
    { status: 'Chờ xử lý', count: 120, color: '#1890ff' },
    { status: 'Đã hủy', count: 80, color: '#f5222d' },
];

const OrderStatusChart: React.FC<OrderStatusChartProps> = ({ data }) => {

    const inputData = data && data.length > 0 ? data : mockOrderStatusData;

    const chartData: AntVPieData[] = inputData.map((item: any) => ({
        status: item.status,
        count: item.count,
    }));

    const customColors = inputData.map((item: any) => item.color);
    const totalOrders = chartData.reduce((sum, item) => sum + item.count, 0);

    // --- CẤU HÌNH BIỂU ĐỒ PIE (PIE CHART CONFIG) ---
    const config: any = {
        appendPadding: 10,
        data: chartData,
        angleField: 'count',
        colorField: 'status',
        color: customColors,
        radius: 0.9,
        innerRadius: 0.6, // Donut chart

        // === SỬA LỖI shape.inner TẠI ĐÂY ===
        label: {
            // XÓA DÒNG: type: 'inner', 
            // AntV sẽ tự hiểu dựa trên offset. offset âm là nằm trong.
            offset: '-30%', 
            content: ({ percent }: { percent: number }) => percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : '',
            style: {
                textAlign: 'center',
                fontSize: 12,
                fill: '#fff', // Màu chữ trắng
                textShadow: '0px 0px 2px rgba(0,0,0,0.5)', // Thêm bóng chữ để dễ đọc
            },
        },

        interactions: [{
            type: 'element-active',
        }],

        statistic: {
            title: {
                formatter: () => 'Tổng Đơn',
                style: { fontSize: '14px', fontWeight: 400, color: '#8c8c8c' }
            },
            content: {
                formatter: () => totalOrders.toLocaleString(),
                style: {
                    fontSize: '28px',
                    fontWeight: 'bold',
                    color: '#262626'
                },
            },
        },

        legend: {
            position: 'right',
            itemHeight: 28,
        },
        
        // Tắt tooltip mặc định nếu muốn (tùy chọn)
        tooltip: {
            showMarkers: false
        }
    };

    return (
        <Card
            title={<Typography.Title level={5} style={{ marginBottom: 0 }}>📦 Phân Bố Trạng Thái Đơn Hàng</Typography.Title>}
            bordered={false}
            className="shadow-sm rounded-lg h-full"
            bodyStyle={{ padding: '24px' }}
        >
            <div style={{ height: 320 }}>
                <Pie {...config} />
            </div>
        </Card>
    );
};

export default OrderStatusChart;