namespace backend.DTOs
{
    public class TinNhanDto
    {
        public Guid id { get; set; }
        public Guid nguoi_gui_id { get; set; }
        public string ten_nguoi_gui { get; set; }
        public Guid nguoi_nhan_id { get; set; }
        public string ten_nguoi_nhan { get; set; }
        public string noi_dung { get; set; }
        public DateTime thoi_gian { get; set; }
        public string trang_thai { get; set; }
    }
}
