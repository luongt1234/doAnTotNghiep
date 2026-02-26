namespace backend.DTOs
{
    public class DanhMucDto
    {
        public Guid Id { get; set; }
        public string TenHienThi { get; set; }
        public string MaGiaTri { get; set; }
        public string Loai { get; set; }
        public int? ThuTu { get; set; }
    }
}
