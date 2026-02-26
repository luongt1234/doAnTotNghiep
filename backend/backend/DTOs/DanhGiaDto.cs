namespace backend.DTOs
{
    public class DanhGiaDto
    {
        public Guid id { get; set; }
        public Guid don_hang_id { get; set; }
        public Guid nguoi_danh_gia_id { get; set; }
        public string ten_nguoi_danh_gia { get; set; }
        //public string? anh_dai_dien_nguoi_danh_gia { get; set; }
        public Guid nguoi_bi_danh_gia_id { get; set; }
        public string ten_nguoi_bi_danh_gia { get; set; }
        public int so_sao { get; set; }
        public string? binh_luan { get; set; }
        public DateTime ngay_danh_gia { get; set; }
    }
}
