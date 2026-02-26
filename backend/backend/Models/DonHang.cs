using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("don_hang")]
public class DonHang
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid nguoi_mua_id { get; set; }

    [Required]
    public Guid nguoi_ban_id { get; set; }

    public DateTime ngay_tao { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal tong_tien { get; set; }
    public string? ghi_chu_mua { get; set; }
    public string phuong_thuc_nhan_hang { get; set; } = "tai_kho";

    [Required]
    public string trang_thai { get; set; } // cho_xu_ly, xac_nhan, dang_giao, hoan_tat, huy
    //public Guid? hop_dong_id { get; set; }
    public bool is_dat_hang { get; set; } = false;

    // Navigation
    [ForeignKey("nguoi_mua_id")]
    public NguoiDung? nguoi_mua { get; set; }

    [ForeignKey("nguoi_ban_id")]
    public NguoiDung? nguoi_ban { get; set; }

    public ICollection<ChiTietDonHang> ChiTietDonHangs { get; set; }
    public ICollection<ThanhToan> ThanhToans { get; set; }
    public ICollection<HoaDonDienTu> HoaDonDienTus { get; set; }
    public ICollection<DanhGia> DanhGias { get; set; }
    // [ForeignKey("hop_dong_id")]
    // public virtual HopDongBaoTieu? HopDongGoc { get; set;}
}
