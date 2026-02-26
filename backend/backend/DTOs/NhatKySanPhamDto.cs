namespace backend.DTOs
{
    public class NhatKySanPhamDto
    {
        public Guid id { get; set; }
        public Guid san_pham_id { get; set; }
        public string hanh_dong { get; set; }
        public string mo_ta { get; set; }
        public string hinh_anh { get; set; }
        public DateTime thoi_gian { get; set; }
        public string tx_hash { get; set; }
        public string nguoi_thuc_hien_ho_ten { get; set; }
    }
}
