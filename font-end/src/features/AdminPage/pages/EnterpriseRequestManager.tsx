import React, { useState, useEffect } from 'react';
import { Table, Button, Card, Typography, Tag, Space, Modal, message, Descriptions, Image } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, EyeOutlined, ShopOutlined, ClockCircleOutlined, FileTextOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import axiosInstance from '../../../lip/axiosInstance';
import { Tabs } from 'antd'; // Import Tabs
import { uploadPath } from '../../../lip/Common';

const { Title, Text } = Typography;
const { TabPane } = Tabs;

interface RegistrationRequest {
    id: string;
    ten_doanh_nghiep: string;
    ma_so_thue: string;
    nguoi_dai_dien: string;
    email_lien_he: string;
    so_dien_thoai: string;
    dia_chi_tru_so: string;
    giay_phep_kinh_doanh_url: string;
    trang_thai: string;
    ngay_tao: string;
}

const EnterpriseRequestManager: React.FC = () => {
    const [data, setData] = useState<RegistrationRequest[]>([]);
    const [loading, setLoading] = useState(false);

    // State quản lý filter
    const [statusFilter, setStatusFilter] = useState<string | null>(null);

    // State cho Modal chi tiết
    const [selectedReq, setSelectedReq] = useState<RegistrationRequest | null>(null);
    const [isModalVisible, setIsModalVisible] = useState(false);


    const loadData = async (status: string | null) => {
        setLoading(true);
        try {
            const res = await axiosInstance.get('/api/auth/enterprise-requests', {
                params: { status: status }
            });
            setData(res.data);

        } catch (error) {
            console.error("Lỗi tải dữ liệu:", error);
            message.error("Không thể tải danh sách yêu cầu.");
            setData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData(statusFilter);
    }, [statusFilter]);

    const handleApprove = async (id: string, isApproved: boolean) => {
        try {
            await axiosInstance.post('/api/auth/approve-enterprise', {
                request_id: id,
                is_approved: isApproved
            });
            message.success(isApproved ? 'Đã duyệt doanh nghiệp thành công!' : 'Đã từ chối yêu cầu.');
            setIsModalVisible(false);
            loadData(statusFilter);
        } catch (e) {
            message.error('Có lỗi xảy ra khi xử lý.');
        }
    };

    const columns = [
        {
            title: 'Doanh Nghiệp',
            key: 'dn',
            render: (_: any, record: RegistrationRequest) => (
                <div>
                    <div style={{ fontWeight: 700, color: '#2c3e50', fontSize: 15 }}>{record.ten_doanh_nghiep}</div>
                    <div style={{ fontSize: 12, color: '#888' }}>MST: {record.ma_so_thue}</div>
                </div>
            )
        },
        {
            title: 'Liên hệ',
            key: 'contact',
            render: (_: any, record: RegistrationRequest) => (
                <div>
                    <div>{record.nguoi_dai_dien}</div>
                    <div style={{ fontSize: 12, color: '#10B981' }}>{record.so_dien_thoai}</div>
                </div>
            )
        },
        {
            title: 'Ngày gửi',
            dataIndex: 'ngay_tao',
            key: 'date',
            render: (date: string) => <span style={{ color: '#666' }}>{dayjs(date).format('DD/MM/YYYY HH:mm')}</span>
        },
        {
            title: 'Hành động',
            key: 'action',
            render: (_: any, record: RegistrationRequest) => (
                <Button
                    type="primary"
                    ghost
                    size="small"
                    icon={<EyeOutlined />}
                    onClick={() => { setSelectedReq(record); setIsModalVisible(true); }}
                    style={{ borderRadius: 6, borderColor: '#10B981', color: '#10B981' }}
                >
                    Xem chi tiết
                </Button>
            )
        }
    ];

    const renderTableByStatus = () => (
        <Table
            columns={columns}
            dataSource={data}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 8 }}
            style={{ borderRadius: 16, overflow: 'hidden' }}
        />
    );


    return (
        <div style={{ padding: '0 12px' }}>
            <div style={{ marginBottom: 24 }}>
                <Title level={3} style={{ margin: 0, color: '#27ae60', display: 'flex', alignItems: 'center', gap: 10 }}>
                    <ShopOutlined /> Xét duyệt Doanh nghiệp
                </Title>
                <Text type="secondary">Tổng số yêu cầu đang chờ: {data.length}</Text>
            </div>

            <Card
                bordered={false}
                style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}
                bodyStyle={{ padding: 0 }}
            >
                {/* --- KHU VỰC TABS (FILTER) --- */}
                <Tabs
                    defaultActiveKey="cho_duyet"
                    onChange={setStatusFilter}
                    style={{ padding: '0 24px' }}
                >
                    <TabPane tab="Đang chờ duyệt" key="cho_duyet">
                        {renderTableByStatus()}
                    </TabPane>
                    <TabPane tab="Đã duyệt" key="da_duyet">
                        {renderTableByStatus()}
                    </TabPane>
                    <TabPane tab="Đã từ chối" key="tu_choi">
                        {renderTableByStatus()}
                    </TabPane>
                </Tabs>

            </Card>

            {/* MODAL CHI TIẾT & DUYỆT */}
            <Modal
                title={<span style={{ color: '#10B981', fontSize: 18 }}>📋 Hồ sơ đăng ký</span>}
                visible={isModalVisible}
                onCancel={() => setIsModalVisible(false)}
                footer={selectedReq?.trang_thai === 'cho_duyet' ? [
                    <Button key="reject" danger onClick={() => handleApprove(selectedReq!.id, false)}>
                        Từ chối
                    </Button>,
                    <Button
                        key="approve"
                        type="primary"
                        icon={<CheckCircleOutlined />}
                        onClick={() => handleApprove(selectedReq!.id, true)}
                        style={{ background: '#10B981', borderColor: '#10B981' }}
                    >
                        Duyệt & Tạo tài khoản
                    </Button>
                ] : [
                    <Button key="close" onClick={() => setIsModalVisible(false)}>Đóng</Button>
                ]}
                width={700}
                centered
            >
                {/* Modal content giữ nguyên */}
                {selectedReq && (
                    <div style={{ padding: 10 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                            <Title level={4} style={{ margin: 0 }}>{selectedReq.ten_doanh_nghiep}</Title>
                            <Tag color={selectedReq.trang_thai === 'cho_duyet' ? 'blue' : (selectedReq.trang_thai === 'da_duyet' ? 'green' : 'red')}>
                                {selectedReq.trang_thai.toUpperCase()}
                            </Tag>
                        </div>
                        <Descriptions column={2} bordered size="small" labelStyle={{ width: 140, fontWeight: 600 }}>
                            <Descriptions.Item label="Mã số thuế">{selectedReq.ma_so_thue}</Descriptions.Item>
                            <Descriptions.Item label="Người đại diện">{selectedReq.nguoi_dai_dien}</Descriptions.Item>
                            <Descriptions.Item label="Email liên hệ">{selectedReq.email_lien_he}</Descriptions.Item>
                            <Descriptions.Item label="Số điện thoại">{selectedReq.so_dien_thoai}</Descriptions.Item>
                            <Descriptions.Item label="Địa chỉ trụ sở" span={2}>{selectedReq.dia_chi_tru_so}</Descriptions.Item>
                            <Descriptions.Item label="Ngày đăng ký" span={2}>{dayjs(selectedReq.ngay_tao).format('DD/MM/YYYY HH:mm')}</Descriptions.Item>
                        </Descriptions>
                        <div style={{ marginTop: 24 }}>
                            <Text strong style={{ display: 'block', marginBottom: 12 }}>
                                <FileTextOutlined /> Giấy phép kinh doanh:
                            </Text>
                            <div style={{ background: '#f5f5f5', padding: 20, borderRadius: 12, textAlign: 'center' }}>
                                {selectedReq.giay_phep_kinh_doanh_url ? (
                                    selectedReq.giay_phep_kinh_doanh_url.endsWith('.pdf') ? (
                                        <a href={selectedReq.giay_phep_kinh_doanh_url} target="_blank" rel="noreferrer">
                                            <Button icon={<FileTextOutlined />}>Xem tài liệu PDF</Button>
                                        </a>
                                    ) : (
                                        <Image src={`${uploadPath}${selectedReq.giay_phep_kinh_doanh_url}`} alt="GPKD" style={{ maxHeight: 300, objectFit: 'contain', borderRadius: 8 }} />
                                    )
                                ) : (
                                    <Text type="secondary">Người dùng không tải lên ảnh.</Text>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default EnterpriseRequestManager;