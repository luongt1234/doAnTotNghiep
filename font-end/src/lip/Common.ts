
import dayjs, { Dayjs } from "dayjs";
import { UploadFile } from "antd/es/upload/interface";

export interface VaiTro {
    id: string;
    loai: string;
    maGiaTri: string;
    tenHienThi: string;
    thuTu: number;
}

export interface User {
    id: string;
    hoTen: string;
    email: string;
    token: string;
    soDienThoai: string;
    vaiTro: VaiTro;
    diemUyTin: number;
}

export interface Product {
    spc_id: any;
    id: string;
    gia: number;
    so_luong: number;
    tinh_trang: string;
    hinh_anh: string;
    ngay_dang: Dayjs; // ✅ dùng Dayjs thay vì string
    ten_san_pham: string;
    loai: string;
    mo_ta: string | null;
    don_vi: string;
    nguoi_ban_id: string | null;
    ten_nguoi_ban: string;
    hinh_anh_dang: UploadFile[];
    chat_luong_id: string | null;
    ten_don_vi: string;
}

export interface SanPhamChung {
    id: string;
    ten_san_pham: string;
    maGiaTri: string;
    loai_id: string;
    thuTu: number;
    parent_id?: string | null;
    don_vi_id: string;
    sanPhamCons?: SanPhamChung[];
}

export interface TreeNodeData {
    title: string;
    value: string;
    donViId: string;
    key: string;
    children?: TreeNodeData[];
}

export interface ChiTietDonHang {
    id: string;
    spd_id: string;
    don_hang_id: string;
    so_luong: number;
    don_gia: number;
    hinh_anh: string | null;
    ten_san_pham: string | null;
    don_vi_id: string;
    // hinh_anh: string;
}

export interface DonHangDto {
    id: string;
    nguoi_mua_id: string;
    nguoi_ban_id: string;
    ngay_tao: Dayjs;
    tong_tien: number;
    ghi_chu_mua: string;
    phuong_thuc_nhan_hang: string;
    trang_thai: string | null;

    tenNguoiMua: string;
    tenNguoiBan: string;
    tenTrangThai: string | null;
    tenPhuongThucNhanHang: string | null;
    phuong_thuc: string | null;
    is_dat_hang: boolean;

    chiTietDonHangs: ChiTietDonHang[];
}


// mock data chat
export const CURRENT_USER_ID = (() => {
    try {
        const raw = localStorage.getItem("auth-storage");
        if (!raw) return "";
        const parsed = JSON.parse(raw); // phải parse
        return parsed?.state?.user?.id ?? "";
    } catch {
        return "";
    }
})();

export interface TinNhanDto {
    id: string;
    nguoi_gui_id: string;
    nguoi_nhan_id: string;
    noi_dung: string;
    thoi_gian: string; // ISO String
    ten_nguoi_gui: string;
    ten_nguoi_nhan: string;
}

export interface PagedResult<T> {
    pageNumber: number;
    pageSize: number;
    totalPages: number;
    totalCount: number;
    data: T[];
}

// 1. Kiểu cho từng dòng dữ liệu lịch sử
export interface HistoryItem {
    ngay: string;
    gia: number;
}

// 2. Kiểu cho từng dòng dữ liệu dự báo
export interface ForecastItem {
    tuan: string;
    ngay_cuoi_tuan: string;
    gia_du_doan: number;
}

// 3. Kiểu dữ liệu phản hồi từ API Django
export interface PriceAnalysisResponse {
    id: string;
    san_pham: string;
    don_vi_thoi_gian: string;
    xu_huong: string;
    du_lieu_lich_su: HistoryItem[];
    du_lieu_du_bao: ForecastItem[];
}

// 5. Kiểu dữ liệu đã chuẩn hóa để vẽ biểu đồ
export interface ChartDataPoint {
    name: string;
    GiaLichSu: number | null;
    GiaDuBao: number | null;
}

export interface INhatKySanPhamDTO {
    id: string;
    san_pham_id: string;
    hanh_dong: string;
    mo_ta: string;
    hinh_anh: string | null;
    thoi_gian: string; // Sẽ là chuỗi DateTime, cần convert sang Moment để hiển thị
    tx_hash: string;
    nguoi_thuc_hien_ho_ten: string;
}

// 2. Payload gửi đi khi tạo Log mới (PascalCase của Command)
export interface ICreateLogPayload {
    sanPhamId: string;
    hanhDong: string;
    moTa: string;
    hinhAnhUrl?: string;
    gia?: number;
    soLuong?: number;
    // nguoiThucHienId: string;
}

// 3. Khai báo 6 bước quy trình
export const UNIVERSAL_FLOW_STEPS: string[] = [
    "dang_ky_lo_hang",
    "bat_dau_canh_tac",
    "quan_ly_sinh_truong",
    "hoan_tat_thu_hoach",
    "so_che_dong_goi",
    "xuat_kho_chot_gia",
];

// Hàm tìm bước tiếp theo (Logic kiểm soát trình tự)
export const getNextAllowedAction = (lastAction: string | null): string | null => {
    if (!lastAction) {
        return "dang_ky_lo_hang";
    }

    const lastIndex = UNIVERSAL_FLOW_STEPS.indexOf(lastAction);

    // Cho phép lặp lại 'quan_ly_sinh_truong'
    // if (lastAction === "quan_ly_sinh_truong") {
    //     return "quan_ly_sinh_truong";
    // }

    // Nếu đã hoàn tất bước cuối cùng
    if (lastAction === "xuat_kho_chot_gia") {
        return null;
    }

    // Trả về bước tiếp theo
    if (lastIndex !== -1 && lastIndex < UNIVERSAL_FLOW_STEPS.length - 1) {
        return UNIVERSAL_FLOW_STEPS[lastIndex + 1];
    }

    return null;
};

export interface GeneralStats {
    timeRange: string;
    totalRevenue: number;
    revenueChangePercent: number;
    totalOrders: number;
    completedOrders: number;
    totalUsers: number;
    newUsersThisMonth: number;
    totalProducts: number;
}

// Kiểu dữ liệu cho Biểu đồ Doanh thu
export interface RevenueDataPoint {
    date: string;
    revenue: number;
}

// Kiểu dữ liệu cho Biểu đồ trạng thái Đơn hàng
export interface OrderStatusData {
    status: string;
    count: number;
    color: string;
}

// Kiểu dữ liệu cho bảng Top Sản phẩm
export interface BestSeller {
    rank: number;
    productName: string;
    type: string;
    soldQuantity: number;
    totalRevenue: number;
}

// Kiểu dữ liệu cho phân phối Người dùng
export interface UserRoleDistribution {
    role: string;
    count: number;
}

export interface TrangThaiDto {
    hoanTat: number;  // Chú ý: JSON response thường là camelCase (chữ thường đầu)
    huy: number;
    dangGiao: number;
    choXuLy: number;
    xacNhan: number;
}

export interface ThongKeDto {
    sanPhamDangBan: number;
    tongDoanhThu: number;
    donHangHoanTat: number;
    phanBoTrangThai: TrangThaiDto;
}
export interface OrderStatusData {
    status: string;
    count: number;
    color: string;
}

// Dữ liệu tổng quan cho KPI Cards
export interface GeneralStats {
    totalRevenue: number;
    completedOrders: number; // Số đơn hoàn tất
    totalProducts: number;   // Sản phẩm đang bán
    // Các trường sau Backend chưa có, ta có thể tạm tính hoặc để mặc định
    totalOrders: number;     // Tổng tất cả các đơn (tính từ PhanBoTrangThai)
    revenueChangePercent: number; // Tạm thời hardcode hoặc tính nếu có dữ liệu cũ
}
export interface TopProductDto {
    rank: number;
    productName: string;
    type: string;
    soldQuantity: number;
    totalRevenue: number;
}

export interface TargetUser {
    id: string;
    name: string;
    avatar?: string;
}

export interface ConversationDto {
    partnerId: string;
    partnerName: string;
    partnerAvatar?: string;
    lastMessage: string;
    unreadCount: number;
    lastMessageTime?: Dayjs;
}

export const uploadPath = "http://localhost:5042/";