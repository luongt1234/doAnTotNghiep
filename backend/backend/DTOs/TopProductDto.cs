namespace backend.DTOs
{
    public class TopProductDto
    {
        public int Rank { get; set; } // Xếp hạng (1, 2, 3...)
        public string ProductName { get; set; } // Tên sản phẩm (từ bảng san_pham_chung)
        public string Type { get; set; } // Loại sản phẩm (từ bảng danh_muc)
        public int SoldQuantity { get; set; } // Số lượng đã bán
        public double TotalRevenue { get; set; } // Tổng doanh thu từ sản phẩm này
    }
}
