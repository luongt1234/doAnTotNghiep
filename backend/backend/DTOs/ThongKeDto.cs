namespace backend.DTOs
{
    public class ThongKeDto
    {
        public double SanPhamDangBan { get; set; }
        public double TongDoanhThu { get; set; }
        public double DonHangHoanTat { get; set; }
        public TrangThaiDto PhanBoTrangThai { get; set; }
    }
    public class TrangThaiDto
    {
        public int HoanTat { get; set; }
        public int Huy { get; set; }
        public int DangGiao { get; set; }
        public int ChoXuLy { get; set; }
        public int XacNhan { get; set; }

    }
}
