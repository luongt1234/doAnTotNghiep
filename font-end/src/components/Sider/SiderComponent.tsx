import React from "react";
import { Layout, Menu } from "antd";
import {
    HomeOutlined,
    UserOutlined,
    ShoppingOutlined,
    MessageOutlined,
    UploadOutlined,
    DashboardOutlined,
    HistoryOutlined,
    TeamOutlined,
    AppstoreOutlined,
    LineChartOutlined,
    QrcodeOutlined,
    BarChartOutlined,
    ShopOutlined
} from "@ant-design/icons";

const { Sider } = Layout;

type UserRole = "nong_dan" | "thuong_lai" | "doanh_nghiep" | "admin" | "guest";

interface SiderProps {
    userRole: UserRole;
    collapsed: boolean;
    tabActive: string; // Nhận tab đang active
    setTabActive: (tabKey: string) => void; // Nhận hàm để set tab
}

// 1. Sử dụng MENU_KEYS đúng như bạn yêu cầu
const MENU_KEYS = {
    HOME: "home",
    PRICE_PREDICTION: "price-prediction",
    PROFILE: "profile",
    MESSAGES: "messages",
    MY_ORDERS: "my_orders",
    POST_PRODUCT: "post_product",
    MY_PRODUCTS: "my_products",
    MY_STATISTICS: "my-statistics",
    BLOCKCHAIN_TRACE: "blockchain-trace",
    ADMIN_DASHBOARD: "admin_dashboard",
    ADMIN_USERS: "admin_users",
    ADMIN_PRODUCTS: "admin_products",
};


const SiderComponent: React.FC<SiderProps> = ({ userRole, collapsed, tabActive, setTabActive }) => {

    const handleClick = (e: any) => {
        localStorage.setItem("tabActive", e.key)
        setTabActive(e.key);
    };

    const canSell = userRole === "nong_dan" || userRole === "admin";
    const canTrade = userRole === "nong_dan" || userRole === "thuong_lai" || userRole === "doanh_nghiep" || userRole === "admin";

    // Style tùy chỉnh cho Menu Item Active (ghi đè CSS mặc định Antd)
    const menuItemStyle = {
        borderRadius: '8px',
        margin: '4px 8px',
        width: 'calc(100% - 16px)'
    };

    return (
        <Sider
            width={260}
            style={{
                background: "#FFFFFF",
                borderRight: '1px solid #f0f0f0',
                boxShadow: '2px 0 8px rgba(0,0,0,0.02)' // Shadow nhẹ bên phải
            }}
            collapsed={collapsed}
            theme="light"
        >
            {/* 2. Menu sẽ dùng props.tabActive để biết mục nào đang được chọn */}
            <Menu
                onClick={handleClick}
                selectedKeys={[tabActive]}
                mode="inline"
                style={{ borderRight: 0, padding: '16px 0' }}
                // Tùy chỉnh theme màu xanh lá cho active item
                theme="light"
            >

                {/* 3. Các Menu.Item dùng các key mới */}
                <Menu.Item key={MENU_KEYS.HOME} icon={<HomeOutlined />} style={menuItemStyle}>
                    Chợ nông sản
                </Menu.Item>

                {userRole !== "guest" && (
                    <Menu.Item key={MENU_KEYS.PROFILE} icon={<UserOutlined />} style={menuItemStyle}>
                        Hồ sơ cá nhân
                    </Menu.Item>
                )}

                {(canTrade || canSell) && (
                    <Menu.Item key={MENU_KEYS.MESSAGES} icon={<MessageOutlined />} style={menuItemStyle}>
                        Tin nhắn
                    </Menu.Item>
                )}

                {(canTrade || canSell) && (
                    <Menu.Item key={MENU_KEYS.MY_ORDERS} icon={<ShoppingOutlined />} style={menuItemStyle}>
                        Quản lý đơn hàng
                    </Menu.Item>
                )}

                {canSell && (
                    <>
                        <Menu.Item key={MENU_KEYS.POST_PRODUCT} icon={<UploadOutlined />} style={menuItemStyle}>
                            Đăng sản phẩm
                        </Menu.Item>
                        {/* <Menu.Item key={MENU_KEYS.MY_PRODUCTS} icon={<AppstoreOutlined />} style={menuItemStyle}>
                            Sản phẩm của tôi
                        </Menu.Item> */}
                        <Menu.Item key={MENU_KEYS.MY_STATISTICS} icon={<BarChartOutlined />} style={menuItemStyle}>
                            Thống kê của tôi
                        </Menu.Item>
                    </>
                )}

                {userRole === "admin" && (
                    <Menu.SubMenu key="admin_submenu" icon={<DashboardOutlined />} title="Quản trị hệ thống">
                        {/* <Menu.Item key={MENU_KEYS.ADMIN_DASHBOARD} icon={<HistoryOutlined />} style={menuItemStyle}>
                            Thống kê
                        </Menu.Item> */}
                        <Menu.Item key={MENU_KEYS.ADMIN_USERS} icon={<TeamOutlined />} style={menuItemStyle}>
                            Quản lý người dùng
                        </Menu.Item>
                        {/* <Menu.Item key={MENU_KEYS.ADMIN_PRODUCTS} icon={<AppstoreOutlined />} style={menuItemStyle}>
                            Quản lý sản phẩm
                        </Menu.Item> */}
                    </Menu.SubMenu>
                )}
            </Menu>

            {/* CSS Global hoặc Inject Style để đổi màu Active Item sang Xanh lá */}
            <style>
                {`
                    .ant-menu-item-selected {
                        background-color: #F0FDF4 !important; /* Xanh mint nhạt */
                        color: #10B981 !important; /* Chữ xanh lá đậm */
                    }
                    .ant-menu-item-selected .anticon {
                        color: #10B981 !important;
                    }
                    .ant-menu-item::after {
                        border-right: 3px solid #10B981 !important; /* Thanh active bên phải */
                    }
                    /* Hiệu ứng hover */
                    .ant-menu-item:hover:not(.ant-menu-item-selected) {
                        color: #10B981 !important;
                    }
                `}
            </style>
        </Sider>
    );
};

export default SiderComponent;