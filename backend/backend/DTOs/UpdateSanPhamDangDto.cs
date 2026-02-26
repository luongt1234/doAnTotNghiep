using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

public class UpdateSanPhamDangDto
{
    [Required]
    [Range(0.01, double.MaxValue)]
    [JsonPropertyName("gia")]
    public decimal gia { get; set; }

    [Required]
    [Range(0, int.MaxValue)]
    [JsonPropertyName("so_luong")]
    public int so_luong { get; set; }

    [Required]
    [JsonPropertyName("tinh_trang")]
    public string tinh_trang { get; set; } // "con_hang" hoặc "het_hang"

    [JsonPropertyName("hinh_anh")]
    public string hinh_anh { get; set; }
}