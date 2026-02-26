using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("lich_su_giao_dich")]
public class LichSuGiaoDich
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid don_hang_id { get; set; }

    public Guid? thanh_toan_id { get; set; }

    [Required, MaxLength(100)]
    public string hanh_dong { get; set; }

    public string mo_ta { get; set; }

    public DateTime thoi_gian { get; set; }

    public Guid? thuc_hien_boi { get; set; }

    [ForeignKey("don_hang_id")]
    public DonHang DonHang { get; set; }

    [ForeignKey("thanh_toan_id")]
    public ThanhToan ThanhToan { get; set; }

    [ForeignKey("thuc_hien_boi")]
    public NguoiDung UserThucHien { get; set; }
}