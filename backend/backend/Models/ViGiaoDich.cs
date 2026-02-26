using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models
{
    [Table("vi_giao_dich")]
    public class ViGiaoDich
    {
        [Key]
        public Guid id { get; set; }

        public Guid user_id { get; set; }  // ID người nhận tiền (Nông dân)

        public decimal so_tien { get; set; }

        public string loai_giao_dich { get; set; } // 'nhan_tien_ban_hang', 'rut_tien'...

        public string trang_thai { get; set; } // 'tam_giu', 'hoan_tat', 'huy'

        public string mo_ta { get; set; }

        public Guid? lien_ket_id { get; set; }

        public DateTime ngay_tao { get; set; } = DateTime.UtcNow.AddHours(7);

        [ForeignKey("user_id")]
        public virtual NguoiDung nguoi_dung { get; set; }
    }

}
