import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Result, Button, Spin, Card } from 'antd';
import { SmileOutlined, FrownOutlined } from '@ant-design/icons';

const PaymentResultPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<'success' | 'error'>('success');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    // MoMo trả về các tham số trên URL: ?partnerCode=...&resultCode=0&message=Success...
    const resultCode = searchParams.get('resultCode');
    const message = searchParams.get('message');

    // Giả lập loading 1 xíu cho mượt
    setTimeout(() => {
      setLoading(false);
      if (resultCode === '0') {
        setStatus('success');
        setMsg(message || 'Giao dịch thành công!');
      } else {
        setStatus('error');
        setMsg(message || 'Giao dịch thất bại hoặc bị hủy.');
      }
    }, 1000);
  }, [searchParams]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', marginTop: 100 }}>
        <Spin size="large" tip="Đang kiểm tra kết quả giao dịch..." />
      </div>
    );
  }

  return (
    <div style={{ padding: '50px', display: 'flex', justifyContent: 'center' }}>
      <Card style={{ width: 600, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
        <Result
          icon={status === 'success' ? <SmileOutlined /> : <FrownOutlined />}
          status={status}
          title={status === 'success' ? "Thanh toán thành công!" : "Thanh toán thất bại"}
          subTitle={
            status === 'success' 
            ? "Đơn hàng của bạn đã được thanh toán và đang chờ người bán xử lý. Tiền đã được tạm giữ an toàn."
            : `Lỗi từ MoMo: ${msg}`
          }
          extra={[
            // <Button type="primary" key="console" onClick={() => navigate('/')}>
            //   Quản lý đơn hàng
            // </Button>,
            <Button key="buy" onClick={() => navigate('/')}>
              Về trang chủ
            </Button>,
          ]}
        />
      </Card>
    </div>
  );
};

export default PaymentResultPage;