using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

[Table("danh_muc")]
public class DanhMuc
{
    [Key]
    [Column("id")]
    public Guid Id { get; set; }

    [Required]
    [Column("loai")]
    [StringLength(50)]
    public string Loai { get; set; } // Vd: VAI_TRO, LOAI_SP

    [Required]
    [Column("ma_gia_tri")]
    [StringLength(100)]
    public string MaGiaTri { get; set; } // Vd: admin, nong_dan

    [Required]
    [Column("ten_hien_thi")]
    [StringLength(100)]
    public string TenHienThi { get; set; } // Vd: Admin, Nông dân

    [Column("thu_tu")]
    public int ThuTu { get; set; }
    //public virtual DanhMuc ChatLuong { get; set; }
    [JsonIgnore]
    public virtual ICollection<NguoiDung> NguoiDungs { get; set; } = new HashSet<NguoiDung>();
    [NotMapped]
    public virtual ICollection<SanPhamChung> SanPhamChungs { get; set; } = new HashSet<SanPhamChung>();

    public virtual ICollection<SanPhamDang> SanPhamDangs { get; set; }
}