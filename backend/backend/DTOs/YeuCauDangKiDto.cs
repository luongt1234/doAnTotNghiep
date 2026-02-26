namespace backend.DTOs
{
    public class YeuCauDangKiDto
    {
        public Guid id { get; set; }
        public string ten_doanh_nghiep { get; set; }
        public string ma_so_thue { get; set; }
        public string nguoi_dai_dien { get; set; }
        public string email_lien_he { get; set; }
        public string so_dien_thoai { get; set; }
        public string dia_chi_tru_so { get; set; }
        public string? giay_phep_kinh_doanh_url { get; set; }
        public string trang_thai { get; set; }
        public DateTime ngay_tao { get; set; }
        public DateTime? ngay_duyet { get; set; }
    }
}
