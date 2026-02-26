using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("chi_tiet_don_hang")]
public class ChiTietDonHang
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid don_hang_id { get; set; }

    [Required]
    public Guid spd_id { get; set; }

    public int so_luong { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal don_gia { get; set; }

    [ForeignKey("don_hang_id")]
    public DonHang DonHang { get; set; }

    [ForeignKey("spd_id")]
    public SanPhamDang SanPhamDang { get; set; }
}
