using backend.DTOs;
using System.ComponentModel.DataAnnotations.Schema;

/// <summary>
/// DTO chi tiết của một Đơn hàng (để map).
/// </summary>
public class DonHangDto
{
    public Guid Id { get; set; }
    public Guid nguoi_mua_id { get; set; }
    public Guid nguoi_ban_id { get; set; }
    public DateTime ngay_tao { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal tong_tien { get; set; }

    public string? ghi_chu_mua { get; set; }
    public string phuong_thuc_nhan_hang { get; set; } // 'tai_kho', 'giao_hang'
    public string trang_thai { get; set; } // 'cho_xu_ly', 'xac_nhan', v.v.
    public string phuong_thuc { get; set; }
    public Guid spd_id { get; set; }
    public bool is_dat_hang { get; set; }
    public string? TenNguoiMua { get; set; }
    public string? TenNguoiBan { get; set; }
    public string? TenTrangThai { get; set; }
    public string? TenPhuongThucNhanHang { get; set; }
    public string? hinh_anh { get; set; }
    public ICollection<ChiTietDonHangDto> ChiTietDonHangs { get; set; } = new List<ChiTietDonHangDto>();
    public ICollection<ThanhToanDto>? ThanhToan { get; set; } = new List<ThanhToanDto>();
}