using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

[Table("tin_nhan")]
public class TinNhan
{
    [Key]
    public Guid Id { get; set; }

    [Required]
    public Guid nguoi_gui_id { get; set; }

    [Required]
    public Guid nguoi_nhan_id { get; set; }

    [Required]
    public string noi_dung { get; set; }

    public DateTime thoi_gian { get; set; }

    public string trang_thai { get; set; } // chua_doc, da_doc

    [ForeignKey("nguoi_gui_id")]
    public NguoiDung NguoiGui { get; set; }

    [ForeignKey("nguoi_nhan_id")]
    public NguoiDung NguoiNhan { get; set; }
}
