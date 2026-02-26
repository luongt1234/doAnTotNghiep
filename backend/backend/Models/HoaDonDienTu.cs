using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("hoa_don_dien_tu")]
public class HoaDonDienTu
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid don_hang_id { get; set; }

    public DateTime ngay_xuat { get; set; }

    [MaxLength(50)]
    public string ma_so_thue { get; set; }

    [MaxLength(255)]
    public string duong_dan_pdf { get; set; }

    [ForeignKey("don_hang_id")]
    public DonHang DonHang { get; set; }
}