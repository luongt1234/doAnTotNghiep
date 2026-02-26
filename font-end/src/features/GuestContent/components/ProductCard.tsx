import React, { useState } from "react";
import { Card, Button, Typography, Tag, Space } from "antd";
import { EyeOutlined, MessageOutlined, UserOutlined, ShopOutlined } from "@ant-design/icons";
import { Product, uploadPath } from "../../../lip/Common";
import { useApp } from "../../../hooks/AppContext";

const { Text } = Typography;

interface ProductCardProps {
    product: Product;
    onSelect: any;
    onBuy: any;
}

const ProductCard: React.FC<ProductCardProps> = ({
    product, onSelect, onBuy
}) => {
    const { setTabActive, setTargetChatUser } = useApp();
    const [isHovered, setIsHovered] = useState(false);

    const handleContact = (e: React.MouseEvent) => {
        e.stopPropagation(); // Ngăn click lan ra card
        const currentUserId = localStorage.getItem("userId");
        if (currentUserId && currentUserId === product.nguoi_ban_id) {
            return;
        }

        setTargetChatUser({
            id: product.nguoi_ban_id ?? "",
            name: product.ten_nguoi_ban,
            avatar: product.hinh_anh
        });

        setTabActive("messages");
    };

    const handleDetail = (e: React.MouseEvent) => {
        e.stopPropagation();
        onSelect(product);
    };

    return (
        <Card
            hoverable
            style={{
                borderRadius: '16px',
                border: 'none',
                boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                overflow: 'hidden',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                backgroundColor: '#f6ffed',
            }}
            bodyStyle={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            cover={
                <div style={{ height: 220, overflow: 'hidden', position: 'relative' }}>
                    <img
                        alt={product.ten_san_pham}
                        src={`${uploadPath}${product.hinh_anh}`}
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transition: 'transform 0.5s ease',
                            transform: isHovered ? 'scale(1.05)' : 'scale(1)'
                        }}
                    />
                    {/* Tag Giá nổi trên ảnh */}
                    <div style={{
                        position: 'absolute',
                        bottom: 12,
                        right: 12,
                        backgroundColor: 'rgba(255, 255, 255, 0.95)',
                        padding: '6px 14px',
                        borderRadius: '20px',
                        color: '#10B981',
                        fontWeight: '700',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                        fontSize: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4
                    }}>
                        {Number(product.gia).toLocaleString()}₫
                        <span style={{ fontSize: 12, fontWeight: 400, color: '#666' }}>/{product.ten_don_vi}</span>
                    </div>
                </div>
            }
        >
            <div style={{ flex: 1 }}>
                {/* Tên sản phẩm */}
                <div style={{ marginBottom: 8, height: 48, overflow: 'hidden' }}>
                    <Text strong style={{ fontSize: 18, color: '#2c3e50', lineHeight: 1.3 }}>
                        {product.ten_san_pham}
                    </Text>
                </div>

                {/* Thông tin người bán & Kho */}
                <Space direction="vertical" size={4} style={{ width: '100%', marginBottom: 16 }}>
                    <div style={{ display: 'flex', alignItems: 'center', color: '#888', fontSize: 13 }}>
                        <ShopOutlined style={{ marginRight: 6 }} />
                        <Text type="secondary" ellipsis style={{ maxWidth: 180 }}>
                            {product.ten_nguoi_ban}
                        </Text>
                    </div>

                    <div>
                        <Tag color="cyan" style={{ borderRadius: 10, border: 'none', background: '#e6f7ff', color: '#096dd9' }}>
                            📦 Sẵn: {product.so_luong} {product.ten_don_vi}
                        </Tag>
                    </div>
                </Space>
            </div>

            {/* Actions Buttons - Tự custom thay vì dùng actions prop của Antd */}
            <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
                <Button
                    icon={<EyeOutlined />}
                    onClick={handleDetail}
                    style={{
                        borderRadius: '12px',
                        flex: 1,
                        height: 40,
                        border: '1px solid #f0f0f0',
                        color: '#666'
                    }}
                >
                    Chi tiết
                </Button>

                <Button
                    type="primary"
                    icon={<MessageOutlined />}
                    onClick={handleContact}
                    style={{
                        backgroundColor: '#10B981',
                        borderColor: '#10B981',
                        borderRadius: '12px',
                        flex: 1,
                        height: 40,
                        fontWeight: 500,
                        boxShadow: '0 2px 6px rgba(16, 185, 129, 0.3)'
                    }}
                >
                    Liên hệ
                </Button>
            </div>
        </Card>
    );
}

export default ProductCard;