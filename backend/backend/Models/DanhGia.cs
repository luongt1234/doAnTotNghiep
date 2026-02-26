using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("danh_gia")]
public class DanhGia
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid don_hang_id { get; set; }

    [Required]
    public Guid nguoi_danh_gia_id { get; set; }

    [Required]
    public Guid nguoi_bi_danh_gia_id { get; set; }

    [Range(1, 5)]
    public int so_sao { get; set; }

    public string binh_luan { get; set; }

    public DateTime ngay_danh_gia { get; set; } = DateTime.Now;

    [ForeignKey("don_hang_id")]
    public DonHang DonHang { get; set; }

    [ForeignKey("nguoi_danh_gia_id")]
    public NguoiDung NguoiDanhGia { get; set; }

    [ForeignKey("nguoi_bi_danh_gia_id")]
    public NguoiDung NguoiBiDanhGia { get; set; }
}
