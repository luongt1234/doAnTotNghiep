using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Queries.DonHang
{
    public class GetProductByUserQuery : IRequest<PaginatedResult<DonHangDto>>
    {
        public Guid Id { get; set; }
        public int? PageSize { get; set; } = 10;
        public int? PageNumber { get; set; } = 1;
    }

    public class GetProductByUserQueryHandler : IRequestHandler<GetProductByUserQuery, PaginatedResult<DonHangDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GetProductByUserQueryHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<DonHangDto>> Handle(GetProductByUserQuery request, CancellationToken cancellationToken)
        {
            var donHangDto = await _context.DonHangs
                .AsNoTracking() // Tối ưu hiệu năng (Read-only)
                .Where(x => x.nguoi_ban_id == request.Id || x.nguoi_mua_id == request.Id)
                .OrderByDescending(x => x.ngay_tao) // 1. Sắp xếp TRƯỚC khi Select
                .Select(x => new DonHangDto
                {
                    Id = x.Id,
                    tong_tien = x.tong_tien,
                    ghi_chu_mua = x.ghi_chu_mua,
                    nguoi_mua_id = x.nguoi_mua_id,
                    nguoi_ban_id = x.nguoi_ban_id,
                    phuong_thuc_nhan_hang = x.phuong_thuc_nhan_hang,

                    // EF Core tự động Join khi truy cập navigation property
                    TenNguoiBan = x.nguoi_ban.ho_ten,
                    TenNguoiMua = x.nguoi_mua.ho_ten,
                    ngay_tao = x.ngay_tao,
                    is_dat_hang = x.is_dat_hang,
                    trang_thai = x.trang_thai,

                    // 2. Bỏ .ToList() bên trong Select. 
                    // Lưu ý: Property ChiTietDonHangs trong DTO nên để kiểu IEnumerable hoặc List
                    ChiTietDonHangs = x.ChiTietDonHangs.Select(ct => new ChiTietDonHangDto
                    {
                        Id = ct.Id,
                        spd_id = ct.spd_id,
                        so_luong = ct.so_luong,
                        don_gia = ct.don_gia,
                        // Lấy trực tiếp property, không Select lồng
                        ten_san_pham = ct.SanPhamDang.ten_san_pham,
                        hinh_anh = ct.SanPhamDang.hinh_anh
                    }).ToList(), // EF Core 6+ có thể chấp nhận .ToList() ở đây, nhưng nếu lỗi hãy bỏ đi và đổi DTO sang IEnumerable

                    // 3. Đơn giản hóa logic lấy phương thức thanh toán
                    phuong_thuc = x.ThanhToans
                                   .OrderByDescending(t => t.ngay_thanh_toan)
                                   .Select(t => t.phuong_thuc)
                                   .FirstOrDefault()
                    // Bỏ đoạn '?? "Chưa thanh toán"' để xử lý sau (client side) nếu vẫn lỗi
                })
                .ToListAsync(cancellationToken);

            //var donHangDto = _mapper.Map<List<DonHangDto>>(donHang);
            //var donHang = await _context.DonHangs
            //    .Where(x => x.nguoi_ban_id == request.Id || x.nguoi_mua_id == request.Id)
            //    .Include(x => x.nguoi_mua)
            //    .Include(x => x.nguoi_ban)
            //    .Include(x => x.ChiTietDonHangs)
            //    .Include(x => x.ThanhToans)
            //    .ToListAsync(cancellationToken);

            //var donHangDto = _mapper.Map<List<DonHangDto>>(donHang);


            var size = donHangDto.Count;

            return new PaginatedResult<DonHangDto>(
                donHangDto,
                size,
                request.PageNumber ?? 1,
                request.PageSize ?? 10
            );
        }
    }
}
