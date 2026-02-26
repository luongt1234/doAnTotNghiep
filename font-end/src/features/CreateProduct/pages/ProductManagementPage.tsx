import React, { useEffect, useState } from 'react';
import dayjs from "dayjs";
import {
    Layout,
    Typography,
    Button,
    Row,
    Col,
    Card,
    Statistic,
    Input,
    Select,
    Table,
    Space,
    Tag,
    Switch,
    Avatar,
    message
} from 'antd';
import {
    PlusOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined,
    QrcodeOutlined,
    HistoryOutlined,
    EditOutlined,
    DeleteOutlined,
    AppstoreAddOutlined
} from '@ant-design/icons';

// Import Modal
import CreateProductModal from '../components/CreateProductModal';
import CreateTraceLogModal from '../components/CreateTraceLogModal';

import { useGuestContentStore } from '../../../store/GuestContentStore';
import { Product } from '../../../lip/Common';
import { useNavigate } from 'react-router-dom';

const { Title, Text } = Typography;
const { Search } = Input;
const { Option } = Select;

const ProductManagementPage: React.FC = () => {
    const navigate = useNavigate();

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isCreateLogVisible, setIsCreateLogVisible] = useState(false);
    const [tableLoading, setTableLoading] = useState(false);
    const { createProduct, listProduct, getListProductByUser } = useGuestContentStore();
    const [product, setProduct] = useState<Product | null>(null);

    const showModal = () => setIsModalVisible(true);
    const handleModalCancel = () => setIsModalVisible(false);

    const handleModalSuccess = async () => {
        if (product) {
            const res = await createProduct(product);
            if (!res) return;
            setIsModalVisible(false);
            message.success('Thêm sản phẩm thành công!');
            handleFetchListProductByUser(1, 10);
        } else {
            message.error('Dữ liệu sản phẩm không hợp lệ!');
        }
    };

    const showCreateLogModal = () => setIsCreateLogVisible(true);
    const handleCreateLogCancel = () => setIsCreateLogVisible(false);

    const handleCreateLogSuccess = async () => {
        setIsCreateLogVisible(false);
        if (product) {
            const res = await createProduct(product);
            if (!res) return;
            setIsModalVisible(false);
            message.success('Thêm sản phẩm thành công!');
            handleFetchListProductByUser(1, 10);
        } else {
            message.error('Dữ liệu sản phẩm không hợp lệ!');
        }
    };

    const handleNavigateToTraceLog = (sanPhamId: string) => {
        navigate(`/seller/trace-log/${sanPhamId}`);
    };

    const handleFetchListProductByUser = async (pageNumber: number, pageSize: Number) => {
        setTableLoading(true);
        try {
            await getListProductByUser(1, 10);
        } catch (error: any) {
            console.log(`Lỗi khi lấy danh sách ${error}`);
        } finally {
            setTableLoading(false);
        }
    }

    useEffect(() => {
        handleFetchListProductByUser(1, 10);
    }, []);

    const columns = [
        {
            title: 'Sản phẩm',
            dataIndex: 'ten_san_pham',
            key: 'ten_san_pham',
            width: 250,
            render: (text: string, record: any) => (
                <Space>
                    <Avatar shape="square" size={64} src={record.hinh_anh} style={{ borderRadius: 8, border: '1px solid #f0f0f0' }} />
                    <div>
                        <Text strong style={{ fontSize: 16, display: 'block' }}>{text}</Text>
                        <Text type="secondary" style={{ fontSize: 12 }}>ID: {record.id.substring(0, 8)}...</Text>
                    </div>
                </Space>
            )
        },
        {
            title: 'Giá bán',
            dataIndex: 'gia',
            key: 'gia',
            render: (gia: number, record: any) => (
                <Text strong style={{ color: '#10B981' }}>
                    {gia ? `${gia.toLocaleString('vi-VN')}đ / ${record.ten_don_vi}` : 'Chưa định giá'}
                </Text>
            )
        },
        {
            title: 'Tồn kho',
            dataIndex: 'so_luong',
            key: 'so_luong',
            render: (so_luong: number, record: any) => (
                <Text>{so_luong ? `${so_luong.toLocaleString('vi-VN')} ${record.ten_don_vi}` : '0'}</Text>
            )
        },
        {
            title: 'Trạng thái',
            key: 'trang_thai',
            render: (_: string, record: any) => {
                let color = 'default';
                let text = 'Ngừng bán';
                if (record.so_luong > 0) { color = '#f6ffed'; text = 'Đang bán'; }
                else if (record.gia === 0) { color = '#e6f7ff'; text = 'Lô hàng mới'; }
                else { color = '#fff1f0'; text = 'Hết hàng'; }

                return (
                    <Tag style={{
                        background: color,
                        border: 'none',
                        color: record.so_luong > 0 ? '#52c41a' : (record.gia === 0 ? '#1890ff' : '#f5222d'),
                        fontWeight: 600,
                        padding: '4px 10px',
                        borderRadius: 20
                    }}>
                        {text.toUpperCase()}
                    </Tag>
                )
            }
        },
        {
            title: 'Ngày đăng',
            dataIndex: 'ngay_dang',
            key: 'ngay_dang',
            render: (value: string) => (
                <Text style={{ color: '#888' }}>
                    {value ? dayjs(value).format('DD/MM/YYYY') : '—'}
                </Text>
            ),
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: string, record: any) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <Switch
                            size="small"
                            checked={record.so_luong > 0}
                            disabled={record.so_luong === 0 && record.gia === 0}
                        />
                        <Space>
                            <Button type="text" icon={<EditOutlined />} size="small" />
                            <Button type="text" danger icon={<DeleteOutlined />} size="small" />
                        </Space>
                    </div>

                    {record.so_luong === 0 && record.gia === 0 && (
                        <Button
                            type="dashed"
                            size="small"
                            icon={<QrcodeOutlined />}
                            onClick={() => handleNavigateToTraceLog(record.id)}
                            style={{ borderColor: '#722ed1', color: '#722ed1', borderRadius: 12 }}
                        >
                            Ghi Nhật Ký
                        </Button>
                    )}
                </div>
            ),
        },
    ];

    return (
        <div style={{ padding: "0 12px" }}>
            <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Title level={3} style={{ margin: 0, color: '#27ae60' }}>
                    <AppstoreAddOutlined /> Quản lý sản phẩm
                </Title>
            </div>

            {/* --- THỐNG KÊ --- */}
            <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
                <Col xs={24} md={8}>
                    <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                        <Statistic
                            title="Đang bán"
                            value={listProduct.filter(p => p.so_luong > 0).length}
                            prefix={<CheckCircleOutlined style={{ color: '#52c41a' }} />}
                            valueStyle={{ color: '#52c41a', fontWeight: 'bold' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} md={8}>
                    <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                        <Statistic
                            title="Hết hàng / Chờ"
                            value={listProduct.filter(p => p.so_luong === 0).length}
                            prefix={<CloseCircleOutlined style={{ color: '#ff4d4f' }} />}
                            valueStyle={{ color: '#ff4d4f', fontWeight: 'bold' }}
                        />
                    </Card>
                </Col>
                <Col xs={24} md={8}>
                    <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                        <Statistic
                            title="Tổng sản phẩm"
                            value={listProduct.length}
                            prefix={<HistoryOutlined style={{ color: '#1890ff' }} />}
                            valueStyle={{ color: '#1890ff', fontWeight: 'bold' }}
                        />
                    </Card>
                </Col>
            </Row>

            {/* --- ACTION BAR & TABLE --- */}
            <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
                <Row justify="space-between" gutter={[16, 16]} style={{ marginBottom: 20 }}>
                    <Col xs={24} lg={14}>
                        <Space wrap>
                            <Button
                                type="primary"
                                icon={<PlusOutlined />}
                                size="large"
                                onClick={showModal}
                                style={{ background: '#10B981', borderColor: '#10B981', borderRadius: 8 }}
                            >
                                Đăng bán ngay
                            </Button>

                            <Button
                                icon={<QrcodeOutlined />}
                                size="large"
                                onClick={showCreateLogModal}
                                style={{ borderRadius: 8, borderColor: '#722ed1', color: '#722ed1', background: '#f9f0ff' }}
                            >
                                Tạo lô hàng
                            </Button>
                        </Space>
                    </Col>

                    <Col xs={24} lg={10}>
                        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
                            <Search placeholder="Tìm tên sản phẩm..." allowClear style={{ width: 200 }} />
                            <Select placeholder="Trạng thái" style={{ width: 140 }} allowClear>
                                <Option value="con_hang">Đang bán</Option>
                                <Option value="het_hang">Hết hàng</Option>
                            </Select>
                        </Space>
                    </Col>
                </Row>

                <Table
                    columns={columns}
                    dataSource={listProduct}
                    pagination={{ pageSize: 6 }}
                    loading={tableLoading}
                    rowKey="id"
                    rowClassName="align-middle"
                />
            </Card>

            {/* Modals */}
            <CreateProductModal
                visible={isModalVisible}
                onCancel={handleModalCancel}
                onSuccess={handleModalSuccess}
                product={product}
                setProduct={setProduct}
            />

            <CreateTraceLogModal
                visible={isCreateLogVisible}
                onCancel={handleCreateLogCancel}
                product={product}
                onSuccess={handleCreateLogSuccess}
                setProduct={setProduct}
            />
        </div>
    );
};

export default ProductManagementPage;