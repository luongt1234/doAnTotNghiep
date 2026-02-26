using System.ComponentModel.DataAnnotations;

public class CreateOrUpdateSanPhamChungDto
{
    [Required]
    [MaxLength(200)]
    public string ten_san_pham { get; set; }

    [MaxLength(100)]
    public string? loai { get; set; }

    public string? mo_ta { get; set; }

    [Required]
    public Guid don_vi_id { get; set; }
    public Guid? parent_id { get; set; }
}