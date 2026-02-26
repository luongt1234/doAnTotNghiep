import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Timeline, Spin, Alert, Card, Tag, Typography, Tooltip, Layout } from 'antd';
// Import DTO và Interfaces (đặt tên file theo cấu trúc của bạn)
import { INhatKySanPhamDTO, PagedResult, uploadPath } from '../../../lip/Common';
import axiosInstance from '../../../lip/axiosInstance';
import dayjs, { Dayjs } from 'dayjs';

const { Title } = Typography;
const ETHERSCAN_URL = 'https://sepolia.etherscan.io/tx/';

const PublicTraceabilityTimeline: React.FC = () => {
    // Lấy ID sản phẩm từ URL (hoặc từ props, nhưng ở đây ta dùng useParams)
    const { id: sanPhamId } = useParams<{ id: string }>();

    const [logs, setLogs] = useState<INhatKySanPhamDTO[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTimeline = async () => {
            if (!sanPhamId) return;
            try {
                const response = await axiosInstance.get<PagedResult<INhatKySanPhamDTO>>(`/api/nhatkisanpham/?sanPhamId=${sanPhamId}`);

                setLogs(response.data);
                setError(null);
            } catch (err: any) {
                if (err.response?.status === 404) {
                    setError("Không tìm thấy lô hàng này hoặc chưa có lịch sử ghi nhận.");
                } else {
                    setError("Lỗi khi tải lịch sử truy xuất nguồn gốc.");
                }
            } finally {
                setLoading(false);
            }
        };

        fetchTimeline();
    }, [sanPhamId]);

    if (loading) return <div style={{ textAlign: 'center', padding: 50 }}><Spin size="large" tip="Đang tải lịch sử..." /></div>;

    if (error) return (
        <Layout.Content style={{ padding: 20 }}>
            <Alert message="Lỗi truy xuất" description={error} type="error" showIcon />
        </Layout.Content>
    );

    if (logs.length === 0) return <Alert message="Chưa có dữ liệu" description="Lô hàng này chưa được ghi nhận bước canh tác nào." type="warning" showIcon />;


    return (
        <div style={{ maxHeight: '60vh', overflowY: 'auto', paddingRight: 10 }}>
            <Timeline mode="left">
                {logs.map((log) => {
                    const isSuccess = log.tx_hash && !log.tx_hash.includes('Pending') && !log.tx_hash.includes('Error');

                    const statusTag = isSuccess ?
                        <Tag color="green">Đã Khóa (Tx)</Tag> :
                        log.tx_hash.includes('Pending') ?
                            <Tag color="orange">Đang chờ</Tag> :
                            <Tag color="red">Lỗi Ghi Block</Tag>;

                    return (
                        <Timeline.Item key={log.id} color={isSuccess ? 'green' : 'red'}>
                            <Card size="small" title={log.hanh_dong.toUpperCase().replace(/_/g, ' ')} extra={statusTag}>

                                <p><strong>Thời gian hệ thống:</strong> {dayjs(log.thoi_gian).format('HH:mm DD/MM/YYYY')}</p>
                                <p><strong>Người thực hiện:</strong> {log.nguoi_thuc_hien_ho_ten || 'Nông dân/Hệ thống'}</p>
                                <p><strong>Mô tả:</strong> {log.mo_ta}</p>

                                {log.hinh_anh && <img src={`${uploadPath}${log.hinh_anh}`} alt="Bằng chứng" style={{ maxWidth: '100%', maxHeight: 200, marginTop: 10 }} />}

                                {isSuccess ? (
                                    <div style={{ marginTop: 10 }}>
                                        <a href={`${ETHERSCAN_URL}${log.tx_hash}`} target="_blank" rel="noopener noreferrer">
                                            🔍 Xem Bằng Chứng Bất Biến (Etherscan)
                                        </a>
                                    </div>
                                ) : (
                                    <Tooltip title={log.tx_hash}>
                                        <Typography.Text type="danger" style={{ cursor: 'help' }}>
                                            Chưa có Proof Blockchain
                                        </Typography.Text>
                                    </Tooltip>
                                )}
                            </Card>
                        </Timeline.Item>
                    );
                })}
            </Timeline>
        </div>
    );
};

export default PublicTraceabilityTimeline;