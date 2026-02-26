using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("nhat_ky_san_pham")]
public class NhatKySanPham
{
    [Key]
    [Column(TypeName = "char(36)")]
    public Guid id { get; set; }

    [Required]
    [Column(TypeName = "char(36)")]
    public Guid san_pham_id { get; set; }

    [Required]
    [StringLength(100)]
    public string hanh_dong { get; set; }

    [Column(TypeName = "text")]
    public string mo_ta { get; set; }

    [StringLength(255)]
    public string hinh_anh { get; set; }

    public DateTime thoi_gian { get; set; } = DateTime.Now;

    [Required]
    [Column(TypeName = "char(36)")]
    public Guid nguoi_thuc_hien_id { get; set; }

    [StringLength(255)]
    public string tx_hash { get; set; }


    [ForeignKey(nameof(san_pham_id))]
    public SanPhamDang SanPhamDang { get; set; }

    [ForeignKey(nameof(nguoi_thuc_hien_id))]
    public NguoiDung NguoiDung { get; set; }
}