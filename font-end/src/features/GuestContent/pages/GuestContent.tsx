import React, { useEffect, useRef, useState } from "react";
import { useGuestContentStore } from "../../../store/GuestContentStore";
import ProductCard from "../components/ProductCard";
import { Row, Col, Typography, Button, Spin, Empty } from "antd";
import { useNavigate } from "react-router-dom";
import { ShopOutlined, DownOutlined } from "@ant-design/icons";

const { Title, Text } = Typography;

interface GuestContentProps { }

const GuestContent: React.FC<GuestContentProps> = () => {
    const navigate = useNavigate();
    const { listProduct, lengCurrentProduct, getListProduct, totalCount, setNoneListProduct } = useGuestContentStore();
    const [pageNumber, setPageNumber] = useState<number>(1);
    const [loading, setLoading] = useState(false);

    const called = useRef(false);

    useEffect(() => {
        if (!called.current) {
            const initData = async () => {
                setLoading(true);
                setNoneListProduct();
                await getListProduct(pageNumber);
                setLoading(false);
            }
            initData();
            called.current = true;
        }
    }, []);

    const onSelect = (product: any) => {
        navigate(`/product/${product.id}`);
    };

    const onBuy = () => {
        console.log("onBuy");
    };

    const onLoadMore = async () => {
        setLoading(true);
        const nextPage = pageNumber + 1;
        setPageNumber(nextPage);
        await getListProduct(nextPage);
        setLoading(false);
    };

    return (
        <div style={{
            minHeight: "100vh",
            // backgroundColor: "#f6ffed", // Nền xanh mint nhạt
            padding: "32px 24px",
            backgroundSize: "cover"
        }}>
            {/* --- HEADER SECTION --- */}
            <div style={{
                marginBottom: 32,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 16
            }}>
                <div>
                    <Title level={2} style={{ color: '#27ae60', margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
                        <ShopOutlined /> Chợ Nông Sản
                    </Title>
                    <Text type="secondary" style={{ fontSize: 16 }}>
                        Khám phá nông sản tươi sạch trực tiếp từ nhà vườn
                    </Text>
                </div>

                <div style={{
                    background: 'white',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    border: '1px solid #d9f7be'
                }}>
                    <Text strong style={{ color: '#10B981' }}>
                        Hiển thị {listProduct.length} / {totalCount} sản phẩm
                    </Text>
                </div>
            </div>

            {/* --- LIST PRODUCTS --- */}
            {listProduct.length === 0 && !loading ? (
                <div style={{ padding: 40, textAlign: 'center' }}>
                    <Empty description="Chưa có sản phẩm nào" />
                </div>
            ) : (
                <Row gutter={[24, 32]}> {/* Tăng khoảng cách gutter để thoáng hơn */}
                    {listProduct.map((item: any) => (
                        <Col key={item.id} xs={24} sm={12} md={8} lg={6} xl={6}>
                            <ProductCard
                                product={item}
                                onSelect={onSelect}
                                onBuy={onBuy}
                            />
                        </Col>
                    ))}
                </Row>
            )}

            {/* --- LOAD MORE BUTTON --- */}
            <div style={{ textAlign: "center", marginTop: 40, marginBottom: 20 }}>
                {loading && <Spin size="large" style={{ marginBottom: 20, display: 'block' }} />}

                {listProduct.length < totalCount && !loading && (
                    <Button
                        type="primary"
                        onClick={onLoadMore}
                        icon={<DownOutlined />}
                        size="large"
                        style={{
                            backgroundColor: 'white',
                            color: '#10B981',
                            borderColor: '#10B981',
                            borderRadius: '30px',
                            padding: '0 40px',
                            height: '48px',
                            fontWeight: 600,
                            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.2)',
                            transition: 'all 0.3s'
                        }}
                        onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor = '#10B981';
                            e.currentTarget.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor = 'white';
                            e.currentTarget.style.color = '#10B981';
                        }}
                    >
                        Xem thêm sản phẩm
                    </Button>
                )}

                {listProduct.length >= totalCount && listProduct.length > 0 && (
                    <Text type="secondary">Đã hiển thị tất cả sản phẩm</Text>
                )}
            </div>
        </div>
    );
};

export default GuestContent;