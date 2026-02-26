import React, { useState, useEffect } from 'react';
import { Tabs, Table, Tag, Button, Space, Typography, message, Spin, Modal, Form, Radio, Input, Card, Descriptions, Divider, Avatar, Image } from 'antd'; // Đã thêm Descriptions, Divider, Avatar, Image
import type { ColumnsType } from 'antd/es/table';
import { UsePostdProductsStore } from '../../../store/usePostedProductsStore';
import { DonHangDto, PagedResult, uploadPath } from '../../../lip/Common';
import { AxiosError } from 'axios';
import axiosInstance from '../../../lip/axiosInstance';
import ReviewModal from '../components/ReviewModal';
import { CheckCircleOutlined, CloseCircleOutlined, DollarCircleOutlined, EditOutlined, EyeOutlined, UserOutlined, PhoneOutlined, EnvironmentOutlined } from '@ant-design/icons'; // Đã thêm icon
import dayjs from 'dayjs'; // Cần import dayjs để format ngày tháng

const { Title, Text } = Typography;
const { TabPane } = Tabs;

type OrderStatus = 'cho_xu_ly' | 'xac_nhan' | 'dang_giao' | 'hoan_tat' | 'huy' | 'dat_hang';
type UserRole = 'nong_dan' | 'thuong_lai' | 'doanh_nghiep';

const OrderManagementPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [currentUserRole] = useState<UserRole>((localStorage.getItem('role') ?? 'nong_dan') as UserRole);

  // --- State cho Modal Thanh Toán ---
  const [isPaymentModalVisible, setIsPaymentModalVisible] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<DonHangDto | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);

  // --- State cho Modal Đánh Giá ---
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [reviewOrder, setReviewOrder] = useState<DonHangDto | null>(null);

  // --- State cho Modal Xem Chi Tiết (Mới thêm) ---
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false);
  const [detailOrder, setDetailOrder] = useState<DonHangDto | null>(null);

  const [form] = Form.useForm();

  const { postedProducts, getProductByUser, updateOrderStatus } = UsePostdProductsStore();
  const orders = postedProducts || [];

  useEffect(() => {
    loadOrders();
  }, []);

  useEffect(() => {
    if (postedProducts !== null) {
      setLoading(false);
    }
  }, [postedProducts]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const success = await getProductByUser();
      if (!success) {
        setLoading(false);
      }
    } catch (error) {
      console.error("Lỗi khi tải đơn hàng:", error);
      message.error('Không thể tải danh sách đơn hàng');
      setLoading(false);
    }
  };

  // --- Xử lý xem chi tiết (Mới thêm) ---
  const handleViewDetail = (record: DonHangDto) => {
    setDetailOrder(record);
    setIsDetailModalVisible(true);
  };

  const handleCloseDetailModal = () => {
    setIsDetailModalVisible(false);
    setDetailOrder(null);
  };

  // ... (Giữ nguyên các hàm handlePay, handlePaymentCancel, handleCompleteOrder, handleAcceptContract, handlePaymentSubmit, handleAction cũ của bạn) ...
  const handlePay = (record: DonHangDto) => {
    setSelectedOrder(record);
    setIsPaymentModalVisible(true);
    form.setFieldsValue({ phuong_thuc: 'chuyen_khoan' });
  };

  const handlePaymentCancel = () => {
    setIsPaymentModalVisible(false);
    setSelectedOrder(null);
    form.resetFields();
  };

  const handleCompleteOrder = async (record: DonHangDto) => {
    const key = 'complete';
    message.loading({ content: 'Đang xác nhận hoàn tất đơn hàng...', key });
    try {
      if (record.phuong_thuc === "COD") {
        await updateOrderStatus(record.id, 'hoan_tat', currentUserRole);
      } else if (record.phuong_thuc === "vi_dien_tu") {
        await axiosInstance.post('/api/thanhtoan/complete-order', { donHangId: record.id });
      } else {
        await updateOrderStatus(record.id, 'hoan_tat', currentUserRole);
      }
      message.success({ content: 'Đã hoàn tất đơn hàng!', key, duration: 2 });
      loadOrders();
    } catch (error) {
      console.error("Lỗi khi hoàn tất đơn hàng:", error);
      message.error({ content: 'Có lỗi xảy ra!', key, duration: 3 });
    }
  };

  const handleAcceptContract = async (record: DonHangDto) => {
    try {
      await axiosInstance.post('/api/donhang/create-from-order', {
        order_id: record.id,
        doanh_nghiep_id: record.nguoi_mua_id,
        NgayNhanHang: record.ngay_tao,
      });
      loadOrders();
    } catch (error) {
      message.error({ content: 'Có lỗi xảy ra!', duration: 3 });
    }
  }

  const handleOpenReview = (record: DonHangDto) => {
    setReviewOrder(record);
    setReviewModalVisible(true);
  };

  const handleCloseReview = () => {
    setReviewModalVisible(false);
    setReviewOrder(null);
  };

  const handlePaymentSubmit = async (values: { phuong_thuc: string }) => {
    if (!selectedOrder) return;
    setPaymentLoading(true);
    const key = 'payment';
    message.loading({ content: 'Đang kết nối cổng thanh toán...', key, duration: 0 });

    try {
      if (values.phuong_thuc === 'vi_dien_tu') {
        const response = await axiosInstance.post<PagedResult<string>>('/api/thanhtoan/create-url', {
          donHangId: selectedOrder.id,
          soTien: selectedOrder.tong_tien,
          hoTenKhachHang: selectedOrder.tenNguoiMua
        });
        const payUrl = response.data[0];
        if (payUrl) window.location.href = payUrl;
        else throw new Error('Hệ thống không nhận được link thanh toán.');
      } else {
        await axiosInstance.post('/api/thanhtoan/tao-moi', {
          donHangId: selectedOrder.id,
          phuongThuc: values.phuong_thuc,
          soTien: selectedOrder.tong_tien,
        });
        const nextStatus: OrderStatus = values.phuong_thuc === 'COD' ? 'dang_giao' : 'xac_nhan';
        await updateOrderStatus(selectedOrder.id, nextStatus, currentUserRole);
        message.success({ content: 'Đã xác nhận thanh toán!', key, duration: 3 });
        setPaymentLoading(false);
        handlePaymentCancel();
        loadOrders();
      }
    } catch (error) {
      setPaymentLoading(false);
      message.error({ content: 'Lỗi kết nối!', key, duration: 3 });
    }
  };

  const handleAction = async (action: 'accept' | 'reject', record: DonHangDto) => {
    const key = 'action';
    message.loading({ content: 'Đang xử lý...', key });
    const newTrangThai = action === 'accept' ? 'xac_nhan' : 'huy';
    try {
      await updateOrderStatus(record.id, newTrangThai, currentUserRole);
      if (action === 'accept') message.success({ content: 'Chấp nhận đơn hàng thành công!', key, duration: 2 });
      else message.info({ content: 'Đã từ chối/hủy đơn hàng.', key, duration: 2 });
      loadOrders();
    } catch (error) {
      message.error({ content: 'Có lỗi xảy ra, vui lòng thử lại!', key, duration: 3 });
    }
  };

  // --- Cấu hình cột Table ---
  const columns: ColumnsType<DonHangDto> = [
    {
      title: 'Sản phẩm',
      key: 'sanPham',
      width: 250,
      render: (_, record) => {
        const chiTiet = record.chiTietDonHangs?.[0];
        return (
          <div>
            <Text strong style={{ fontSize: 15 }}>{chiTiet?.ten_san_pham || 'Đơn hàng'}</Text>
            <div style={{ fontSize: 12, color: '#888' }}>Mã: {record.id.substring(0, 8).toUpperCase()}</div>
          </div>
        );
      },
    },
    {
      title: currentUserRole === 'nong_dan' ? 'Người mua' : 'Người bán',
      key: 'partner',
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 32, height: 32, background: '#f0f2f5', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10B981', fontWeight: 'bold' }}>
            {(currentUserRole === 'nong_dan' ? record.tenNguoiMua : record.tenNguoiBan)?.charAt(0)}
          </div>
          <Text>{currentUserRole === 'nong_dan' ? record.tenNguoiMua : record.tenNguoiBan}</Text>
        </div>
      )
    },
    {
      title: 'Tổng tiền',
      dataIndex: 'tong_tien',
      key: 'tongTien',
      render: (tien: number) => (
        <Text strong style={{ color: '#10B981', fontSize: 15 }}>
          {tien ? `${tien.toLocaleString('vi-VN')}₫` : '---'}
        </Text>
      ),
    },
    {
      title: 'Trạng thái',
      key: 'trangThai',
      render: (_, record) => {
        const trangThai = record.trang_thai || 'cho_xu_ly';
        const statusMap: Record<string, string> = {
          cho_xu_ly: 'Chờ xử lý', xac_nhan: 'Xác nhận', dang_giao: 'Đang giao',
          hoan_tat: 'Hoàn tất', huy: 'Hủy', dat_hang: 'Đặt hàng'
        };
        const colorMap: Record<string, string> = {
          cho_xu_ly: '#1890ff', xac_nhan: '#13c2c2', dang_giao: '#722ed1',
          hoan_tat: '#52c41a', huy: '#f5222d', dat_hang: '#fa8c16'
        };
        return (
          <Tag color={colorMap[trangThai]}>
            {statusMap[trangThai]?.toUpperCase() || 'KHÁC'}
          </Tag>
        );
      },
    },
    {
      title: 'Hành động',
      key: 'action',
      render: (_, record: DonHangDto) => {
        const trangThai = record.trang_thai || 'cho_xu_ly';
        let actionButtons;

        // Logic nút bấm tùy thuộc vào vai trò (Giữ nguyên logic của bạn)
        if (trangThai === 'cho_xu_ly' && !record.is_dat_hang) {
          if (currentUserRole === 'nong_dan') {
            actionButtons = (
              <Space>
                <Button type="primary" size="small" icon={<CheckCircleOutlined />} style={{ background: '#10B981', borderColor: '#10B981' }} onClick={() => handleAction('accept', record)}>Duyệt</Button>
                <Button danger size="small" icon={<CloseCircleOutlined />} onClick={() => handleAction('reject', record)}>Hủy</Button>
              </Space>
            );
          } else {
            actionButtons = <Button danger size="small" onClick={() => handleAction('reject', record)}>Hủy yêu cầu</Button>;
          }
        } else if (trangThai === 'xac_nhan' && (currentUserRole === 'thuong_lai' || currentUserRole === 'doanh_nghiep')) {
          actionButtons = <Button type="primary" size="small" icon={<DollarCircleOutlined />} style={{ background: '#10B981', borderColor: '#10B981' }} onClick={() => handlePay(record)}>Thanh toán</Button>;
        } else if (trangThai === 'dang_giao') {
          const showCompleteBtn = ((currentUserRole === 'thuong_lai' || currentUserRole === 'doanh_nghiep') && record.phuong_thuc_nhan_hang === "giao_hang") ||
            (currentUserRole === 'nong_dan' && record.phuong_thuc_nhan_hang === "tai_kho");
          if (showCompleteBtn) {
            actionButtons = <Button type="primary" size="small" style={{ background: '#10B981', borderColor: '#10B981' }} onClick={() => handleCompleteOrder(record)}>Đã nhận hàng</Button>;
          }
        } else if (trangThai === 'hoan_tat' && (currentUserRole === 'thuong_lai' || currentUserRole === 'doanh_nghiep')) {
          actionButtons = <Button size="small" icon={<EditOutlined />} onClick={() => handleOpenReview(record)}>Đánh giá</Button>;
        } else if (trangThai === 'cho_xu_ly' && record.is_dat_hang) {
          if (currentUserRole === 'nong_dan') {
            actionButtons = (
              <Space>
                <Button type="primary" size="small" icon={<CheckCircleOutlined />} style={{ background: '#10B981', borderColor: '#10B981' }} onClick={() => handleAction('accept', record)}></Button>
                <Button size="small" icon={<EditOutlined />} onClick={() => handleAcceptContract(record)}>Xác nhận</Button>
                <Button danger size="small" icon={<CloseCircleOutlined />} onClick={() => handleAction('reject', record)}>Hủy</Button>
              </Space>
            )
          }
        }

        // Luôn hiển thị nút "Chi tiết" ở cuối hoặc nếu không có nút nào khác
        return (
          <Space>
            {actionButtons}
            {/* Nút Xem Chi Tiết mới được thêm vào */}
            <Button type="text" size="small" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>
              Chi tiết
            </Button>
          </Space>
        );
      },
    },
  ];

  // --- Render Modal Xem Chi Tiết ---
  const renderDetailModal = () => {
    if (!detailOrder) return null;

    const partnerName = currentUserRole === 'nong_dan' ? detailOrder.tenNguoiMua : detailOrder.tenNguoiBan;
    const partnerRole = currentUserRole === 'nong_dan' ? 'Người mua' : 'Người bán';

    return (
      <Modal
        title={
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 20, color: '#10B981' }}>📄 Thông tin đơn hàng</span>
            <Tag color="blue">#{detailOrder.id.substring(0, 8).toUpperCase()}</Tag>
          </div>
        }
        visible={isDetailModalVisible}
        onCancel={handleCloseDetailModal}
        footer={[
          <Button key="close" onClick={handleCloseDetailModal}>Đóng</Button>,
          // Có thể thêm nút In hóa đơn ở đây nếu cần
        ]}
        width={800}
        style={{ top: 20 }}
      >
        <Card bordered={false} bodyStyle={{ padding: 0 }}>
          {/* Thông tin chung */}
          <Descriptions title="Thông tin chung" bordered column={2} size="small" labelStyle={{ fontWeight: 'bold' }}>
            <Descriptions.Item label="Ngày tạo">{dayjs(detailOrder.ngay_tao).format('DD/MM/YYYY HH:mm')}</Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              <Tag color="geekblue">{detailOrder.trang_thai?.toUpperCase()}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Phương thức thanh toán">
              {detailOrder.phuong_thuc === 'vi_dien_tu' ? 'Ví điện tử (VNPay/MoMo)' : detailOrder.phuong_thuc === 'chuyen_khoan' ? 'Chuyển khoản' : 'Thanh toán khi nhận hàng (COD)'}
            </Descriptions.Item>
            <Descriptions.Item label="Nhận hàng">
              {detailOrder.phuong_thuc_nhan_hang === 'tai_kho' ? 'Khách đến lấy tại kho' : 'Giao hàng tận nơi'}
            </Descriptions.Item>
          </Descriptions>

          <Divider orientation="left" style={{ borderColor: '#10B981', color: '#10B981' }}><UserOutlined /> Thông tin đối tác</Divider>

          <div style={{ display: 'flex', gap: 16, alignItems: 'center', padding: '0 12px' }}>
            <Avatar size={64} style={{ backgroundColor: '#fde3cf', color: '#f56a00' }}>{partnerName?.charAt(0)}</Avatar>
            <div>
              <Text strong style={{ fontSize: 16 }}>{partnerName}</Text> <Tag>{partnerRole}</Tag>
              {/* <div style={{ marginTop: 4 }}><PhoneOutlined /> {detailOrder. || '09xx xxx xxx'}</div> */}
              {/* Giả sử API trả về sdt, nếu không có thì placeholder */}
              {/* <div style={{ marginTop: 4 }}><EnvironmentOutlined /> {detailOrder.diaChi || 'Chưa cập nhật địa chỉ'}</div> */}
            </div>
          </div>

          <Divider orientation="left" style={{ borderColor: '#10B981', color: '#10B981' }}>📦 Danh sách sản phẩm</Divider>

          <Table
            dataSource={detailOrder.chiTietDonHangs}
            rowKey="id"
            pagination={false}
            bordered
            size="small"
            summary={(pageData) => {
              return (
                <Table.Summary.Row style={{ background: '#fafafa' }}>
                  <Table.Summary.Cell index={0} colSpan={3} align="right">
                    <Text strong>Tổng thành tiền:</Text>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={1} align="right">
                    <Text strong style={{ color: '#d4380d', fontSize: 16 }}>
                      {detailOrder.tong_tien?.toLocaleString('vi-VN')}₫
                    </Text>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              );
            }}
          >
            <Table.Column
              title="Sản phẩm"
              key="ten_san_pham"
              render={(_, item: any) => (
                <Space>
                  <Image
                    width={50}
                    style={{ borderRadius: 4 }}
                    fallback="https://via.placeholder.com/50"
                    src={(() => {
                      const firstItem = item;
                      const relativePath = firstItem?.hinh_anh;
                      if (!relativePath) return "https://via.placeholder.com/50";
                      const cleanPath = relativePath.replace(/\\/g, "/");
                      const separator = (!uploadPath.endsWith("/") && !cleanPath.startsWith("/")) ? "/" : "";

                      return `${uploadPath}${separator}${cleanPath}`;
                    })()}
                  />
                  <span>{item?.ten_san_pham || "Sản phẩm không xác định"}</span>
                </Space>
              )}
            />
            <Table.Column
              title="Đơn giá"
              dataIndex="don_gia"
              key="don_gia"
              align="right"
              render={(val) => `${val?.toLocaleString('vi-VN')}₫`}
            />
            <Table.Column
              title="Số lượng"
              dataIndex="so_luong"
              key="so_luong"
              align="center"
            />
            <Table.Column
              title="Thành tiền"
              key="thanh_tien"
              align="right"
              render={(_, item: any) => (
                <Text strong>{(item.don_gia * item.so_luong)?.toLocaleString('vi-VN')}₫</Text>
              )}
            />
          </Table>

          {detailOrder.ghi_chu_mua && (
            <div style={{ marginTop: 16, background: '#fffbe6', padding: 12, borderRadius: 4, border: '1px dashed #ffe58f' }}>
              <Text strong>📝 Ghi chú từ người mua: </Text>
              <Text>{detailOrder.ghi_chu_mua}</Text>
            </div>
          )}
        </Card>
      </Modal>
    );
  };

  const renderTable = (statusKey: OrderStatus) => {
    const filteredData = orders.filter(order => {
      const trangThai = order.trang_thai || 'cho_xu_ly';
      if (order.is_dat_hang && (order.trang_thai === 'cho_xu_ly' || order.trang_thai === 'hoan_tat')) {
        return statusKey === 'dat_hang';
      }
      return trangThai === statusKey;
    });

    return (
      <Table
        columns={columns}
        dataSource={filteredData}
        rowKey="id"
        loading={loading}
        locale={{ emptyText: 'Chưa có đơn hàng nào' }}
        pagination={{ pageSize: 8 }}
        rowClassName="order-row"
        style={{ background: '#fff', borderRadius: 8, overflow: 'hidden' }}
      />
    );
  };

  // ... (Phần renderPaymentModal giữ nguyên) ...
  const renderPaymentModal = () => (
    <Modal
      title={<div style={{ color: '#10B981', fontSize: 18 }}>💳 Xác nhận Thanh toán</div>}
      visible={isPaymentModalVisible}
      onCancel={handlePaymentCancel}
      footer={[
        <Button key="back" onClick={handlePaymentCancel} disabled={paymentLoading}>Hủy</Button>,
        <Button key="submit" type="primary" loading={paymentLoading} onClick={() => form.submit()} style={{ background: '#10B981', borderColor: '#10B981' }}>Thanh toán ngay</Button>,
      ]}
    >
      {selectedOrder ? (
        <Form form={form} layout="vertical" onFinish={handlePaymentSubmit} initialValues={{ phuong_thuc: 'vi_dien_tu' }}>
          <div style={{ background: '#f6ffed', padding: 16, borderRadius: 8, marginBottom: 20, border: '1px solid #b7eb8f' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <Text type="secondary">Đơn hàng:</Text>
              <Text strong>{selectedOrder.chiTietDonHangs?.[0]?.ten_san_pham}</Text>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16 }}>
              <Text>Tổng thanh toán:</Text>
              <Text strong style={{ color: '#10B981' }}>{selectedOrder.tong_tien.toLocaleString('vi-VN')}₫</Text>
            </div>
          </div>
          <Form.Item name="phuong_thuc" label="Phương thức thanh toán" rules={[{ required: true, message: 'Vui lòng chọn phương thức!' }]}>
            <Radio.Group style={{ width: '100%' }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Radio value="vi_dien_tu" style={{ padding: 12, border: '1px solid #f0f0f0', borderRadius: 8, width: '100%' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <img src="https://upload.wikimedia.org/wikipedia/vi/f/fe/MoMo_Logo.png" alt="MoMo" width={24} />
                    <span>Ví MoMo / VNPay (QR Code)</span>
                  </div>
                </Radio>
                <Radio value="COD" style={{ padding: 12, border: '1px solid #f0f0f0', borderRadius: 8, width: '100%' }}>
                  💵 Thanh toán khi nhận hàng (COD)
                </Radio>
              </Space>
            </Radio.Group>
          </Form.Item>
        </Form>
      ) : <Spin />}
    </Modal>
  );

  return (
    <div style={{ padding: '0 12px' }}>
      <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Title level={3} style={{ margin: 0, color: '#27ae60' }}>📦 Quản lý đơn hàng</Title>
      </div>

      <Card bordered={false} style={{ borderRadius: 16, boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }} bodyStyle={{ padding: '12px 24px' }}>
        <Tabs defaultActiveKey="cho_xu_ly" type="line" size="large" tabBarGutter={32}>
          <TabPane tab="Chờ xử lý" key="cho_xu_ly">{renderTable('cho_xu_ly')}</TabPane>
          <TabPane tab="Đã xác nhận" key="xac_nhan">{renderTable('xac_nhan')}</TabPane>
          <TabPane tab="Đang giao" key="dang_giao">{renderTable('dang_giao')}</TabPane>
          <TabPane tab="Hoàn tất" key="hoan_tat">{renderTable('hoan_tat')}</TabPane>
          <TabPane tab="Đã hủy" key="huy">{renderTable('huy')}</TabPane>
          {currentUserRole !== "thuong_lai" && (<TabPane tab="Đặt hàng" key="dat_hang">{renderTable('dat_hang')}</TabPane>)}
        </Tabs>
      </Card>

      {renderPaymentModal()}
      {/* Modal Xem Chi Tiết được thêm vào đây */}
      {renderDetailModal()}

      <ReviewModal visible={reviewModalVisible} order={reviewOrder} onClose={handleCloseReview} onSuccess={() => loadOrders()} />
    </div>
  );
};

export default OrderManagementPage;