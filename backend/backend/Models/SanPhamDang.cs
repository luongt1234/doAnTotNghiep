using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("san_pham_dang")]
public class SanPhamDang
{
    [Key]
    public Guid id { get; set; }

    [Required]
    public Guid Spc_id { get; set; }

    [Required]
    public Guid User_Id { get; set; }

    [Column(TypeName = "decimal(18,2)")]
    public decimal gia { get; set; }

    public int so_luong { get; set; }

    //[Required]
    public string tinh_trang { get; set; } // con_hang, het_hang

    [MaxLength(255)]
    public string hinh_anh { get; set; }

    public DateTime ngay_dang { get; set; }
    public DateTime ngay_tao { get; set; }
    public string? mo_ta { get; set; }
    public string? ten_san_pham { get; set; }

    // Navigation
    [ForeignKey("Spc_id")]
    public virtual SanPhamChung san_pham_chung { get; set; }

    [ForeignKey("User_Id")]
    public virtual NguoiDung NguoiDung { get; set; }

    public Guid? chat_luong_id { get; set; }

    [ForeignKey("chat_luong_id")]
    public virtual DanhMuc ChatLuong { get; set; }

    public virtual ICollection<ChiTietDonHang> ChiTietDonHangs { get; set; }

    public SanPhamDang()
    {
        ChiTietDonHangs = new HashSet<ChiTietDonHang>();
        ngay_dang = DateTime.Now;
        tinh_trang = "con_hang";
    }
}