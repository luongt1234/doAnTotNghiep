using backend.Models;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("nguoi_dung")]
public class NguoiDung
{
    [Key]
    public Guid Id { get; set; }

    [Required, MaxLength(50)]
    public string? Username { get; set; }

    [Required, MaxLength(255)]
    public string password_hash { get; set; }

    [Required, MaxLength(100)]
    public string ho_ten { get; set; }

    [Required, MaxLength(100)]
    public string Email { get; set; }

    [MaxLength(15)]
    public string so_dien_thoai { get; set; }

    //[Required]
    public Guid? vai_tro_id { get; set; }

    public int diem_uy_tin { get; set; } = 0;
    public DateTime ngay_tao { get; set; }
    public string? dia_chi { get; set; }
    public bool trang_thai { get; set; } = false;
    public decimal so_du_kha_dung { get; set; } = 0;

    // Map thẳng vào cột so_du_cho_xu_ly trong DB
    public decimal so_du_cho_xu_ly { get; set; } = 0;

    // 2. Thông tin Ngân hàng & Rút tiền
    [MaxLength(100)]
    public string? ten_ngan_hang { get; set; }

    [MaxLength(50)]
    public string? so_tai_khoan { get; set; }

    [MaxLength(100)]
    public string? ten_chu_tai_khoan { get; set; }

    [MaxLength(20)]
    public string? sdt_momo_ca_nhan { get; set; }

    // --- Navigation Properties ---

    [ForeignKey("vai_tro_id")]
    public virtual DanhMuc? VaiTro { get; set; }

    // Sản phẩm người này đăng bán
    public virtual ICollection<SanPhamDang> SanPhamDangs { get; set; }

    // Đơn hàng người này MUA
    public virtual ICollection<DonHang> DonHangMua { get; set; }

    // Đơn hàng người này BÁN
    public virtual ICollection<DonHang> DonHangBan { get; set; }

    // Đánh giá người này VIẾT (liên kết bằng nguoi_danh_gia_id)
    public virtual ICollection<DanhGia> DanhGias { get; set; }

    public virtual ICollection<DanhGia> DanhGiaNhan { get; set; }
    public virtual ICollection<TinNhan> TinNhanGui { get; set; }

    public virtual ICollection<TinNhan> TinNhanNhan { get; set; }
    public virtual ICollection<ViGiaoDich> LichSuVi { get; set; }

    public NguoiDung()
    {
        SanPhamDangs = new HashSet<SanPhamDang>();
        DonHangMua = new HashSet<DonHang>();
        DonHangBan = new HashSet<DonHang>();
        DanhGias = new HashSet<DanhGia>();
        DanhGiaNhan = new HashSet<DanhGia>(); // <-- Khởi tạo
        TinNhanGui = new HashSet<TinNhan>();  // <-- Khởi tạo (đã đổi tên)
        TinNhanNhan = new HashSet<TinNhan>();// <-- Khởi tạo
        LichSuVi = new HashSet<ViGiaoDich>();
        ngay_tao = DateTime.Now;
    }
}