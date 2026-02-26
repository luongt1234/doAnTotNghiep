using System.Text.Json.Serialization;

public class SanPhamDangDto
{
    [JsonPropertyName("id")]
    public string id { get; set; }

    [JsonPropertyName("gia")]
    public decimal gia { get; set; }

    [JsonPropertyName("so_luong")]
    public int so_luong { get; set; }

    [JsonPropertyName("tinh_trang")]
    public string tinh_trang { get; set; }

    [JsonPropertyName("hinh_anh")]
    public string hinh_anh { get; set; }

    [JsonPropertyName("ngay_dang")]
    public DateTime ngay_dang { get; set; }

    // Thông tin join từ SanPhamChung
    [JsonPropertyName("ten_san_pham")]
    public string ten_san_pham { get; set; }

    [JsonPropertyName("loai")]
    public string loai { get; set; }
    [JsonPropertyName("ten_loai")] // <-- TÊN MỚI
    public string? ten_loai { get; set; }

    [JsonPropertyName("mo_ta")]
    public string mo_ta { get; set; }

    [JsonPropertyName("don_vi")]
    public Guid don_vi_id { get; set; }

    [JsonPropertyName("ten_don_vi")] // <-- TÊN MỚI
    public string? ten_don_vi { get; set; }

    [JsonPropertyName("nguoi_ban_id")]
    public string nguoi_ban_id { get; set; }

    [JsonPropertyName("ten_nguoi_ban")]
    public string? ten_nguoi_ban { get; set; }
    public Guid? chat_luong_id { get; set; }

    [JsonPropertyName("ten_chat_luong")]
    public string? ten_chat_luong { get; set; }

    public Guid spc_id { get; set; }
}