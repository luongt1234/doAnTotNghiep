namespace backend.DTOs
{
    public class ThanhToanDto
    {
        public Guid Id { get; set; }
        public decimal SoTien { get; set; }
        public string TrangThai { get; set; } // 'thanh_cong', 'that_bai'
        public string PhuongThuc { get; set; }
        public DateTime NgayTao { get; set; }
        public string? MaGiaoDichMoMo { get; set; } // Để hiển thị mã giao dịch
    }
}
