using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("thanh_toan")]
public class ThanhToan
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid don_hang_id { get; set; }

    [Required]
    public string phuong_thuc { get; set; } // COD, chuyen_khoan, vi_dien_tu

    public DateTime ngay_thanh_toan { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal so_tien { get; set; }

    [Required]
    public string trang_thai { get; set; } // cho, thanh_cong, that_bai
    public string? momo_order_id { get; set; }
    public string? ma_giao_dich_momo { get; set; }

    [ForeignKey("don_hang_id")]
    public DonHang DonHang { get; set; }
}