using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Queries.DonHang
{
    public class GetTopSellingProductsQuery : IRequest<PaginatedResult<TopProductDto>>
    {
        public Guid UserId { get; set; }
        public int TopN { get; set; } = 5;
    }

    // Handler: Xử lý logic
    public class GetTopSellingProductsQueryHandler : IRequestHandler<GetTopSellingProductsQuery, PaginatedResult<TopProductDto>>
    {
        private readonly AppDbContext _context;

        public GetTopSellingProductsQueryHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PaginatedResult<TopProductDto>> Handle(GetTopSellingProductsQuery request, CancellationToken cancellationToken)
        {
            if (request.UserId == Guid.Empty)
                throw new ArgumentNullException(nameof(request.UserId));

            // Bắt đầu truy vấn
            var query = from ctdh in _context.ChiTietDonHangs
                        join dh in _context.DonHangs on ctdh.don_hang_id equals dh.Id
                        join spd in _context.SanPhamDangs on ctdh.spd_id equals spd.id
                        join spc in _context.SanPhamChungs on spd.san_pham_chung.Id equals spc.Id
                        join dm in _context.danhMucs on spc.loai_id equals dm.Id into dmGroup
                        from subDm in dmGroup.DefaultIfEmpty()

                            // Điều kiện lọc: 
                            // 1. Đơn hàng của người bán này
                            // 2. Trạng thái phải là 'hoan_tat'
                        where dh.nguoi_ban_id == request.UserId
                              && dh.trang_thai == "hoan_tat"

                        // Gom nhóm theo Sản Phẩm Chung (để gộp các bài đăng bán lẻ tẻ của cùng 1 loại)
                        group new { ctdh, spc, subDm } by new
                        {
                            spc.Id,
                            spc.ten_san_pham,
                            TenLoai = subDm != null ? subDm.TenHienThi : "Khác"
                        } into g

                        select new
                        {
                            ProductName = g.Key.ten_san_pham,
                            Type = g.Key.TenLoai,
                            // Tổng số lượng bán
                            SoldQuantity = g.Sum(x => x.ctdh.so_luong),
                            // Tổng doanh thu (số lượng * đơn giá tại thời điểm bán)
                            TotalRevenue = g.Sum(x => x.ctdh.so_luong * x.ctdh.don_gia)
                        };

            // Lấy dữ liệu, sắp xếp và chọn Top N
            var topProducts = await query
                .OrderByDescending(x => x.SoldQuantity) // Ưu tiên xếp theo số lượng bán
                .ThenByDescending(x => x.TotalRevenue)  // Sau đó đến doanh thu
                .Take(request.TopN)
                .ToListAsync(cancellationToken);

            // Map sang DTO và gán số thứ tự (Rank)
            // Việc gán Rank nên làm ở Client hoặc trong Memory sau khi lấy Top xong
            var result = topProducts.Select((p, index) => new TopProductDto
            {
                Rank = index + 1,
                ProductName = p.ProductName,
                Type = p.Type,
                SoldQuantity = p.SoldQuantity,
                TotalRevenue = (double)p.TotalRevenue
            }).ToList();

            return new PaginatedResult<TopProductDto>(result, 5, 1, 5);
        }
    }
}