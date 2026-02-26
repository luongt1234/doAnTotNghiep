public class NguoiDungViewDto
{
    public Guid Id { get; set; }
    public string Username { get; set; }
    public string HoTen { get; set; }
    public string Email { get; set; }
    public string? SoDienThoai { get; set; }
    public Guid? VaiTro { get; set; }
    public int DiemUyTin { get; set; }
    public DateTime NgayTao { get; set; }
}