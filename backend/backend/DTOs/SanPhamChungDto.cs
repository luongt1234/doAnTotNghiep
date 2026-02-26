public class SanPhamChungDto
{
    public Guid id { get; set; }
    public string ten_san_pham { get; set; }
    public Guid? loai_id { get; set; }
    public string? mo_ta { get; set; }
    public Guid don_vi_id { get; set; }
    public DateTime ngay_tao { get; set; } = DateTime.Now;
    public Guid? parent_id { get; set; }
    public List<SanPhamChungDto>? sanPhamCons { get; set; }
}