using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace backend.Models
{
    [Table("yeu_cau_dang_ky")]
    public class YeuCauDangKy
    {
        [Key]
        public Guid id { get; set; }

        [Required]
        [MaxLength(255)]
        public string ten_doanh_nghiep { get; set; }

        [Required]
        [MaxLength(50)]
        public string ma_so_thue { get; set; }

        [Required]
        [MaxLength(100)]
        public string nguoi_dai_dien { get; set; }

        [Required]
        [MaxLength(100)]
        public string email_lien_he { get; set; }

        [Required]
        [MaxLength(20)]
        public string so_dien_thoai { get; set; }

        [Required]
        public string dia_chi_tru_so { get; set; }

        // Có thể null nếu chưa upload kịp hoặc upload thất bại
        public string? giay_phep_kinh_doanh_url { get; set; }

        // Giá trị mặc định là 'cho_duyet'
        [MaxLength(50)]
        public string trang_thai { get; set; } = "cho_duyet";

        public DateTime ngay_tao { get; set; } = DateTime.UtcNow;

        public DateTime? ngay_duyet { get; set; }
    }
}
