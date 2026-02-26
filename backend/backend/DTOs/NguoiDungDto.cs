using System.Text.Json.Serialization;

namespace backend.DTOs
{
    public class NguoiDungDto
    {
        [JsonPropertyName("id")]
        public Guid Id { get; set; }

        [JsonPropertyName("ho_ten")]
        public string HoTen { get; set; }

        [JsonPropertyName("email")]
        public string Email { get; set; }

        [JsonPropertyName("username")]
        public string Username { get; set; }

        [JsonPropertyName("so_dien_thoai")]
        public string? SoDienThoai { get; set; }

        [JsonPropertyName("dia_chi")]
        public string? DiaChi { get; set; }

        [JsonPropertyName("anh_dai_dien_url")]
        public string? AnhDaiDienUrl { get; set; }

        [JsonPropertyName("thong_tin_ngan_hang")]
        public string? ThongTinNganHang { get; set; }

        [JsonPropertyName("vai_tro_id")]
        public Guid VaiTroID { get; set; }

        [JsonPropertyName("diem_uy_tin")]
        public int DiemUyTin { get; set; }

        [JsonPropertyName("ngay_tham_gia")] // Tên này nhất quán với 'ngay_tao' trong DB
        public DateTime NgayThamGia { get; set; }
    }
}
