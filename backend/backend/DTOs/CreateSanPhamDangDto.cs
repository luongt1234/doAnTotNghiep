using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

public class CreateSanPhamDangDto
{
    [Required]
    [JsonPropertyName("spc_id")]
    public string spc_id { get; set; } // ID của sản phẩm chung

    [Required]
    [Range(0.01, double.MaxValue)]
    [JsonPropertyName("gia")]
    public decimal gia { get; set; }

    [Required]
    [Range(1, int.MaxValue)]
    [JsonPropertyName("so_luong")]
    public int so_luong { get; set; }

    [JsonPropertyName("tinh_trang")]
    public string tinh_trang { get; set; } = "con_hang";

    [JsonPropertyName("hinh_anh")]
    public string hinh_anh { get; set; }
}