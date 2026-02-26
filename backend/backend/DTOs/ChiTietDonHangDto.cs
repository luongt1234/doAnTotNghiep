using System.ComponentModel.DataAnnotations.Schema;

/// <summary>
/// DTO cho một dòng chi tiết trong đơn hàng (để map).
/// </summary>
public class ChiTietDonHangDto
{
    public Guid Id { get; set; }
    public Guid spd_id { get; set; }
    public Guid don_hang_id { get; set; }
    public int so_luong { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal don_gia { get; set; }
    public string? hinh_anh { get; set; }
    public string ten_san_pham { get; set; }
    public Guid don_vi_id { get; set; }
}