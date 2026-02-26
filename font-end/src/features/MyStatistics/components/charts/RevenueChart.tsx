// components/charts/RevenueChart.tsx (Không thay đổi nhiều so với bản Recharts trước)
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { RevenueDataPoint } from '../../../../lip/Common';
// import { RevenueDataPoint } from '../../types/dashboardTypes';

interface RevenueChartProps {
    data: RevenueDataPoint[];
}

// Hàm format tooltip tùy chỉnh
const customTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-gray-800 text-white p-2 border rounded-md shadow-lg text-sm">
                <p className="font-bold">{`Ngày: ${label}`}</p>
                <p>{`Doanh Thu: ${new Intl.NumberFormat('vi-VN').format(payload[0].value)} VND`}</p>
            </div>
        );
    }
    return null;
};

const RevenueChart: React.FC<RevenueChartProps> = ({ data }) => {
    return (
        <ResponsiveContainer width="100%" height={300}>
            <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="date" />
                <YAxis 
                    tickFormatter={(value) => `${(value / 1000000).toFixed(1)}M`} 
                />
                <Tooltip content={customTooltip} />
                <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#52c41a" // Antd Green
                    strokeWidth={3} 
                    activeDot={{ r: 6 }}
                    name="Doanh Thu"
                />
            </LineChart>
        </ResponsiveContainer>
    );
};

export default RevenueChart;