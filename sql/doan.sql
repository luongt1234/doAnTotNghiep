DROP SCHEMA do_an_tot_nghiep;

create database do_an_tot_nghiep;
use do_an_tot_nghiep;
CREATE TABLE nguoi_dung (
    id CHAR(36) PRIMARY KEY,  -- GUID
    username VARCHAR(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    ho_ten VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    email VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL UNIQUE,
    so_dien_thoai VARCHAR(15),
	vai_tro ENUM('admin', 'nong_dan', 'thuong_lai', 'doanh_nghiep') NOT NULL DEFAULT 'nong_dan', -- Vai trò
    diem_uy_tin INT DEFAULT 0,
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE san_pham_chung (
    id CHAR(36) PRIMARY KEY,  -- GUID
    ten_san_pham VARCHAR(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    loai VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
    mo_ta TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
    don_vi VARCHAR(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE san_pham_dang (
    id CHAR(36) PRIMARY KEY,  -- GUID
    spc_id CHAR(36) NOT NULL,     -- FK → san_pham_chung
    user_id CHAR(36) NOT NULL,    -- FK → nguoi_dung
    gia DECIMAL(18,2) NOT NULL,
    so_luong INT NOT NULL,
    tinh_trang ENUM('con_hang', 'het_hang') NOT NULL DEFAULT 'con_hang',
    hinh_anh VARCHAR(255),
    ngay_dang DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_spdang_spc FOREIGN KEY (spc_id) REFERENCES san_pham_chung(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_spdang_user FOREIGN KEY (user_id) REFERENCES nguoi_dung(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE don_hang (
    id CHAR(36) PRIMARY KEY,                 -- GUID
    nguoi_mua_id CHAR(36) NOT NULL,                   -- FK → nguoi_dung
    nguoi_ban_id CHAR(36) NOT NULL,                   -- FK → nguoi_dung
    ngay_tao DATETIME DEFAULT CURRENT_TIMESTAMP,
    tong_tien DECIMAL(18,2) NOT NULL,
    trang_thai ENUM('cho_xu_ly', 'xac_nhan', 'dang_giao', 'hoan_tat', 'huy') 
              NOT NULL DEFAULT 'cho_xu_ly',

    CONSTRAINT fk_donhang_mua FOREIGN KEY (nguoi_mua_id) REFERENCES nguoi_dung(id)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_donhang_ban FOREIGN KEY (nguoi_ban_id) REFERENCES nguoi_dung(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE chi_tiet_don_hang (
    ctdh_id CHAR(36) PRIMARY KEY,     -- GUID
    don_hang_id CHAR(36) NOT NULL,    -- FK → don_hang
    spd_id CHAR(36) NOT NULL,         -- FK → san_pham_dang
    so_luong INT NOT NULL,
    don_gia DECIMAL(18,2) NOT NULL,

    CONSTRAINT fk_ctdh_donhang FOREIGN KEY (don_hang_id) REFERENCES don_hang(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_ctdh_spdang FOREIGN KEY (spd_id) REFERENCES san_pham_dang(id)
        ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE thanh_toan (
    id CHAR(36) PRIMARY KEY,   -- GUID
    don_hang_id CHAR(36) NOT NULL,        -- FK → don_hang
    phuong_thuc ENUM('COD', 'chuyen_khoan', 'vi_dien_tu') NOT NULL,
    ngay_thanh_toan DATETIME DEFAULT CURRENT_TIMESTAMP,
    so_tien DECIMAL(18,2) NOT NULL,
    trang_thai ENUM('cho', 'thanh_cong', 'that_bai') NOT NULL DEFAULT 'cho',

    CONSTRAINT fk_thanhtoan_donhang FOREIGN KEY (don_hang_id) REFERENCES don_hang(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE hoa_don_dien_tu (
    id CHAR(36) PRIMARY KEY,   -- GUID
    don_hang_id CHAR(36) NOT NULL,     -- FK → don_hang
    ngay_xuat DATETIME DEFAULT CURRENT_TIMESTAMP,
    ma_so_thue VARCHAR(50),            -- Nếu có thông tin MST của người bán/doanh nghiệp
    duong_dan_pdf VARCHAR(255),        -- Link tới file PDF hóa đơn (lưu trong server hoặc cloud)

    CONSTRAINT fk_hoadon_donhang FOREIGN KEY (don_hang_id) REFERENCES don_hang(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE danh_gia (
    id CHAR(36) PRIMARY KEY,         -- GUID
    don_hang_id CHAR(36) NOT NULL,            -- FK → don_hang (đánh giá gắn với đơn hàng)
    nguoi_danh_gia_id CHAR(36) NOT NULL,      -- FK → nguoi_dung (ai đánh giá)
    nguoi_bi_danh_gia_id CHAR(36) NOT NULL,   -- FK → nguoi_dung (ai bị đánh giá)
    so_sao INT CHECK (so_sao BETWEEN 1 AND 5),-- Điểm (1–5 sao)
    binh_luan TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
    ngay_danh_gia DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_danhgia_donhang FOREIGN KEY (don_hang_id) REFERENCES don_hang(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_danhgia_nguoi_danhgia FOREIGN KEY (nguoi_danh_gia_id) REFERENCES nguoi_dung(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_danhgia_nguoi_bi_danhgia FOREIGN KEY (nguoi_bi_danh_gia_id) REFERENCES nguoi_dung(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE tin_nhan (
    id CHAR(36) PRIMARY KEY,        -- GUID
    nguoi_gui_id CHAR(36) NOT NULL,          -- FK → nguoi_dung
    nguoi_nhan_id CHAR(36) NOT NULL,         -- FK → nguoi_dung
    noi_dung TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL,
    thoi_gian DATETIME DEFAULT CURRENT_TIMESTAMP,
    trang_thai ENUM('chua_doc', 'da_doc') DEFAULT 'chua_doc',

    CONSTRAINT fk_tinnhan_nguoi_gui FOREIGN KEY (nguoi_gui_id) REFERENCES nguoi_dung(id)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT fk_tinnhan_nguoi_nhan FOREIGN KEY (nguoi_nhan_id) REFERENCES nguoi_dung(id)
        ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE lich_su_giao_dich (
    id CHAR(36) PRIMARY KEY,      
    don_hang_id CHAR(36) NOT NULL,        
    thanh_toan_id CHAR(36) NULL,               -- cho phép NULL
    hanh_dong VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL, 
    mo_ta TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
    thoi_gian DATETIME DEFAULT CURRENT_TIMESTAMP,
    thuc_hien_boi CHAR(36) NULL,               -- cho phép NULL

    CONSTRAINT fk_lichsu_donhang FOREIGN KEY (don_hang_id) REFERENCES don_hang(id)
        ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_lichsu_thanhtoan FOREIGN KEY (thanh_toan_id) REFERENCES thanh_toan(id)
        ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_lichsu_user FOREIGN KEY (thuc_hien_boi) REFERENCES nguoi_dung(id)
        ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
