using System.Text.Json.Serialization;

namespace backend.DTOs
{
    public class AntDesignFileDto
    {
        [JsonPropertyName("uid")]
        public string Uid { get; set; }

        [JsonPropertyName("name")]
        public string Name { get; set; }

        [JsonPropertyName("status")]
        public string Status { get; set; }

        // Đây là trường chúng ta cần lấy
        [JsonPropertyName("url")]
        public string Url { get; set; }
    }
}
