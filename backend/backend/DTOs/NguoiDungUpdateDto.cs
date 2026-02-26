namespace backend.DTOs
{
    public class NguoiDungUpdateDto
    {
        public string? Username { get; set; }
        public string Email { get; set; }
        public string? Password { get; set; }
        public string? HoTen { get; set; }
        public string? SoDienThoai { get; set; }
        public Guid? VaiTro { get; set; }
    }
}
