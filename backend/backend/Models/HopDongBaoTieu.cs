using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models
{
    [Table("hop_dong_bao_tieu")]
    public class HopDongBaoTieu
    {
        [Key]
        public Guid id { get; set; }
        public Guid nong_dan_id { get; set; }
        public Guid doanh_nghiep_id { get; set; }
        public Guid spd_id { get; set; } // Sản phẩm gốc

        public int san_luong_cam_ket { get; set; }
        public decimal gia_chot { get; set; }
        public DateTime ngay_thu_hoach_du_kien { get; set; }

        public string trang_thai { get; set; } = "de_nghi";
        public DateTime ngay_tao { get; set; } = DateTime.UtcNow;

        // Navigation properties
        [ForeignKey(nameof(nong_dan_id))]
        public virtual NguoiDung NongDan { get; set; }

        [ForeignKey(nameof(doanh_nghiep_id))]
        public virtual NguoiDung DoanhNghiep { get; set; }

        [ForeignKey(nameof(spd_id))]
        public virtual SanPhamDang SanPham { get; set; }
    }
}
