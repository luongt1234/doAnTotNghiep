using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("san_pham_chung")]
public class SanPhamChung
{
    [Key]
    public Guid Id { get; set; }

    [Required, MaxLength(200)]
    public string ten_san_pham { get; set; }

    public Guid? loai_id { get; set; }

    public string? mo_ta { get; set; } // Thêm '?' nếu mô tả có thể null

    [Required]
    public Guid don_vi_id { get; set; }

    public DateTime ngay_tao { get; set; }

    public Guid? parent_id { get; set; }

    [ForeignKey("parent_id")]
    public virtual SanPhamChung? san_pham_chung_cha { get; set; }

    // Navigation
    public virtual ICollection<SanPhamDang> SanPhamDangs { get; set; } // Sửa: 'virtual'

    [ForeignKey("loai_id")]
    public virtual DanhMuc? Loai { get; set; } // Đúng: '?' khớp với Guid? loai_id

    [ForeignKey("don_vi_id")]
    public virtual DanhMuc DonVi { get; set; } // Sửa: Bỏ '?' để khớp với [Required] don_vi_id

    // Cải tiến: Khởi tạo ICollection
    public SanPhamChung()
    {
        SanPhamDangs = new HashSet<SanPhamDang>();
        ngay_tao = DateTime.Now; // Bạn cũng có thể đặt giá trị mặc định ở đây
    }
}