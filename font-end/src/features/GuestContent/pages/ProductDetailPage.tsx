import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Card, Row, Col, Button, Typography, Image, Tabs, Breadcrumb, message, Spin } from "antd";
import { HomeOutlined, FileProtectOutlined, MessageOutlined } from "@ant-design/icons";
import { useGuestContentStore } from "../../../store/GuestContentStore";
import { Product, uploadPath } from "../../../lip/Common"; // Giả định Product interface tồn tại
import PriceAnalysisPanel from "./PriceAnalysisPanel";
import TabPane from "antd/es/tabs/TabPane";
import PublicTraceabilityTimeline from "../components/PublicTraceabilityTimeline";
import ProductReviewsPanel from "../components/ProductReviewsPanel";
import InstantOrderModal from "../components/InstantOrderModal";
import { useAuthStore } from "../../../store/AuthStore"; // Dùng để lấy vai trò và ID
import PurchaseRequestModal from "../components/PurchaseRequestModal";
import { useApp } from "../../../hooks/AppContext";

const { Title, Text, Paragraph } = Typography;
const BACKGROUND_IMAGE = "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=2832&auto=format&fit=crop";

const ProductDetailPage: React.FC = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { getDetailProduct } = useGuestContentStore();

    // Khai báo state cho các modal
    const [isOrderModalVisible, setIsOrderModalVisible] = useState(false);
    const [isContractModalVisible, setIsContractModalVisible] = useState(false); // Modal Hợp đồng
    const { setTabActive, setTargetChatUser } = useApp();

    const [product, setProduct] = useState<Product | null>(null);

    // LẤY VAI TRÒ & ID USER
    const { user } = useAuthStore(state => state);
    const currentUserId = user?.id || "";
    // Giả định vai trò được lưu trong maGiaTri: nong_dan, thuong_lai, doanh_nghiep
    const userRole = user?.vaiTro?.maGiaTri || 'guest';
    const isEnterprise = userRole === 'doanh_nghiep';

    // --- HANDLERS ---
    // const handleCloseOrderModal = () => setIsOrderModalVisible(false);
    const handleShowOrderModal = () => {
        if (!currentUserId) {
            message.warning("Vui lòng đăng nhập để thực hiện giao dịch.");
            navigate('/login');
            return;
        }
        setIsOrderModalVisible(true);
    }

    const handleContact = (e: React.MouseEvent) => {
        e.stopPropagation(); // Ngăn click lan ra card
        debugger
        const storage = localStorage.getItem("auth-storage");

        if (!storage) {
            console.error("Không tìm thấy auth-storage trong localStorage");
            return;
        }

        let currentUser = JSON.parse(storage);

        const user_id = currentUser?.state?.user?.id;

        if (!product) {
            return
        }
        if (user_id && user_id === product.nguoi_ban_id) {
            return;
        }

        setTargetChatUser({
            id: product.nguoi_ban_id ?? "",
            name: product.ten_nguoi_ban,
            avatar: product.hinh_anh
        });

        setTabActive("messages");
        navigate("/");
    };

    useEffect(() => {
        const fetchProduct = async () => {
            if (!id) return;
            const res = await getDetailProduct(id);
            if (res) setProduct(res);
        };
        fetchProduct();
    }, [id]);

    if (!product) {
        return (
            <div style={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                backgroundImage: `url(${BACKGROUND_IMAGE})`,
                backgroundSize: "cover"
            }}>
                <Card style={{ textAlign: "center", padding: "2rem", opacity: 0.95 }}>
                    <Title level={3}>Đang tải thông tin sản phẩm...</Title>
                    <Spin size="large" style={{ marginTop: 20 }} />
                </Card>
            </div>
        );
    }

    // LOGIC QUAN TRỌNG: Kiểm tra trạng thái disable
    const isOutOfStock = product.so_luong <= 0;
    // Nút Đặt hàng chỉ disable nếu KHÔNG phải doanh nghiệp VÀ hết hàng
    const shouldDisableOrder = !isEnterprise && isOutOfStock;


    return (
        <div style={{
            minHeight: "100vh",
            backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.1), rgba(0, 0, 0, 0.2)), url('${BACKGROUND_IMAGE}')`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            backgroundAttachment: "fixed",
            padding: "24px 0",
        }}>
            <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 16px" }}>

                {/* --- BREADCRUMB --- */}
                <div style={{ marginBottom: 16, background: 'rgba(255,255,255,0.8)', padding: '8px 16px', borderRadius: 8, width: 'fit-content' }}>
                    <Breadcrumb
                        items={[
                            { href: '/', title: <HomeOutlined /> },
                            { title: 'Sản phẩm' },
                            { title: product.ten_san_pham },
                        ]}
                    />
                </div>

                {/* --- PHẦN THÔNG TIN CHÍNH SẢN PHẨM --- */}
                <Card
                    style={{ marginBottom: 24, borderRadius: 16, boxShadow: "0 4px 12px rgba(0,0,0,0.1)", border: 'none', overflow: 'hidden' }}
                    bodyStyle={{ padding: 32 }}
                >
                    <Row gutter={[32, 32]}>
                        {/* Cột 1: Ảnh */}
                        <Col xs={24} md={10}>
                            <div style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #f0f0f0' }}>
                                <Image
                                    src={`${uploadPath}${product.hinh_anh}`}
                                    alt={product.ten_san_pham}
                                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                                    fallback="placeholder_image_url" // Ảnh fallback nếu lỗi
                                />
                            </div>
                        </Col>

                        {/* Cột 2: Thông tin & Nút bấm */}
                        <Col xs={24} md={14}>
                            <Title level={2} style={{ color: '#2c3e50', marginBottom: 8 }}>{product.ten_san_pham}</Title>
                            <Text type="secondary" style={{ fontSize: 16 }}>
                                Cung cấp bởi: <strong style={{ color: '#1890ff' }}>{product.ten_nguoi_ban}</strong>
                            </Text>

                            {/* Khối giá */}
                            <div style={{ margin: '20px 0', padding: '16px', background: '#f6ffed', border: '1px solid #b7eb8f', borderRadius: 8 }}>
                                <Text style={{ fontSize: 14, color: '#52c41a', display: 'block', marginBottom: 4 }}>GIÁ TỐT HÔM NAY</Text>
                                <strong style={{ fontSize: 32, color: "#10B981" }}>{Number(product.gia).toLocaleString('vi-VN')}₫<span style={{ fontSize: 16, color: '#555', fontWeight: 400 }}> / {product.ten_don_vi}</span></strong>
                                <br />
                                <Text type="secondary">Kho còn: {product.so_luong} {product.ten_don_vi}</Text>
                            </div>

                            <Paragraph style={{ fontSize: 16, lineHeight: 1.6 }}>{product.mo_ta || "Sản phẩm được thu hoạch tươi mới, đảm bảo tiêu chuẩn chất lượng cao. Thích hợp cho cả bán buôn và bán lẻ."}</Paragraph>

                            {/* --- KHU VỰC 3 NÚT HÀNH ĐỘNG --- */}
                            <div style={{ marginTop: 24, display: 'flex', gap: 12, flexWrap: 'wrap' }}>

                                {/* 1. ĐẶT HÀNG NGAY (Primary) */}
                                <Button
                                    type="primary"
                                    size="large"
                                    style={{ height: 50, padding: '0 40px', fontSize: 18, borderRadius: 8, backgroundColor: '#10B981', borderColor: '#10B981', boxShadow: '0 4px 10px rgba(16, 185, 129, 0.3)' }}
                                    onClick={handleShowOrderModal}
                                    disabled={shouldDisableOrder}
                                >
                                    {isOutOfStock && !isEnterprise ? 'Đã hết hàng' : 'Đặt hàng ngay'}
                                </Button>

                                {/* 2. THƯƠNG THẢO HỢP ĐỒNG (CHỈ DOANH NGHIỆP) */}
                                {isEnterprise && (
                                    <Button
                                        size="large"
                                        icon={<FileProtectOutlined />}
                                        style={{ height: 50, borderRadius: 8, borderColor: '#faad14', color: '#faad14', fontWeight: 600 }}
                                        onClick={() => setIsContractModalVisible(true)}
                                    >
                                        Thương thảo HĐ
                                    </Button>
                                )}

                                {/* 3. LIÊN HỆ (CHAT) */}
                                {currentUserId && (
                                    <Button size="large" icon={<MessageOutlined />} style={{ height: 50, borderRadius: 8 }} onClick={handleContact}>
                                        Liên hệ
                                    </Button>
                                )}

                                <Button size="large" style={{ height: 50, borderRadius: 8 }} onClick={() => navigate(-1)}>
                                    Quay lại
                                </Button>
                            </div>
                        </Col>
                    </Row>
                </Card>

                {/* --- PHẦN TABS --- */}
                <div style={{
                    backgroundColor: "white",
                    borderRadius: 16,
                    padding: 24,
                    boxShadow: "0 4px 12px rgba(0,0,0,0.1)"
                }}>
                    <Tabs defaultActiveKey="reviews" size="large" type="line">
                        <TabPane tab={<span style={{ fontSize: 16 }}>📜 Nhật ký canh tác</span>} key="traceability">
                            <div style={{ padding: '20px 0' }}>
                                <PublicTraceabilityTimeline />
                            </div>
                        </TabPane>

                        <TabPane tab={<span style={{ fontSize: 16 }}>📈 Biến động giá</span>} key="price-analysis">
                            <div style={{ padding: '20px 0' }}>
                                <PriceAnalysisPanel productId={product.spc_id ?? ""} />
                            </div>
                        </TabPane>

                        <TabPane tab={<span style={{ fontSize: 16 }}>⭐ Đánh giá</span>} key="reviews">
                            <div style={{ padding: '20px 0' }}>
                                <ProductReviewsPanel productId={product.id} />
                            </div>
                        </TabPane>
                    </Tabs>
                </div>

            </div>

            {/* --- MODALS --- */}
            <InstantOrderModal visible={isContractModalVisible} onClose={() => setIsContractModalVisible(false)} product={product} />
            {/* Modal Thương Thảo Hợp Đồng (Cần được implement nếu isContractModalVisible được dùng) */}
            <PurchaseRequestModal visible={isOrderModalVisible} onClose={() => setIsOrderModalVisible(false)} product={product} />
        </div>
    );
};

export default ProductDetailPage;