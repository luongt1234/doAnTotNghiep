// components/tables/BestSellersTable.tsx
import React from 'react';
import { Table, Tag, Typography, Avatar } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { BestSeller } from '../../../../lip/Common';
import { CrownFilled } from '@ant-design/icons';

const { Text } = Typography;

// Mock data
interface BestSellersTableProps {
    data: BestSeller[]; // Nhận dữ liệu từ cha
}
const columns: ColumnsType<BestSeller> = [
    {
        title: '#',
        dataIndex: 'rank',
        key: 'rank',
        width: 60,
        align: 'center',
        render: (rank: number) => {
            let color = 'default';
            let icon = null;
            if (rank === 1) { color = '#f5222d'; icon = <CrownFilled style={{ color: '#ffec3d', marginRight: 4 }} />; }
            if (rank === 2) color = '#fa8c16';
            if (rank === 3) color = '#faad14';

            return rank <= 3 ? (
                <div style={{ fontWeight: 'bold', color: color }}>
                    {icon} {rank}
                </div>
            ) : (
                <span style={{ color: '#8c8c8c', fontWeight: 500 }}>{rank}</span>
            );
        },
    },
    {
        title: 'Sản Phẩm',
        dataIndex: 'productName',
        key: 'productName',
        render: (text) => <Text strong style={{ fontSize: 15 }}>{text}</Text>
    },
    {
        title: 'Phân Loại',
        dataIndex: 'type',
        key: 'type',
        render: (text) => <Tag color="blue" style={{ borderRadius: 10 }}>{text}</Tag>
    },
    {
        title: 'Đã Bán',
        dataIndex: 'soldQuantity',
        key: 'soldQuantity',
        align: 'right',
        render: (text) => <Text style={{ fontFamily: 'monospace', fontSize: 15 }}>{text.toLocaleString()}</Text>,
    },
    {
        title: 'Doanh Thu',
        dataIndex: 'totalRevenue',
        key: 'totalRevenue',
        align: 'right',
        render: (text) => (
            <Text style={{ color: '#3f8600', fontWeight: 600, fontFamily: 'monospace', fontSize: 15 }}>
                {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(text)}
            </Text>
        ),
    },
];

const BestSellersTable: React.FC<BestSellersTableProps> = ({ data }) => {
    return (
        <Table<BestSeller>
            columns={columns}
            dataSource={data} // Dùng data thật thay vì mockBestSellers
            rowKey="rank"
            pagination={false}
            size="middle"
            rowClassName={() => "hover:bg-gray-50 cursor-default transition-colors"}
            // Thêm thông báo nếu không có dữ liệu
            locale={{ emptyText: 'Chưa có dữ liệu bán hàng' }}
        />
    );
};

export default BestSellersTable;