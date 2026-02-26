using AutoMapper;
using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore; // Bắt buộc để dùng CountAsync, SumAsync

namespace backend.Queries.DonHang
{
    public class GetStatisticalByUserQuery : IRequest<PaginatedResult<ThongKeDto>>
    {
        public Guid user_id { get; set; }
    }

    public class GetStatisticalByUserQueryHandler : IRequestHandler<GetStatisticalByUserQuery, PaginatedResult<ThongKeDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GetStatisticalByUserQueryHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<ThongKeDto>> Handle(GetStatisticalByUserQuery request, CancellationToken cancellationToken)
        {
            if (request.user_id == Guid.Empty)
                throw new ArgumentNullException(nameof(request.user_id));

            var result = new ThongKeDto();

            result.SanPhamDangBan = await _context.SanPhamDangs
                .Where(x => x.User_Id == request.user_id && x.so_luong > 0)
                .CountAsync(cancellationToken);

            var donHangQuery = _context.DonHangs.Where(x => x.nguoi_ban_id == request.user_id);

            var tongDoanhThuDecimal = await donHangQuery
                .Where(x => x.trang_thai == "hoan_tat")
                .SumAsync(x => (decimal?)x.tong_tien ?? 0m, cancellationToken);

            result.TongDoanhThu = (double)tongDoanhThuDecimal;

            var hoanTatCount = await donHangQuery.CountAsync(x => x.trang_thai == "hoan_tat", cancellationToken);
            var choXuLyCount = await donHangQuery.CountAsync(x => x.trang_thai == "cho_xu_ly", cancellationToken);
            var xacNhanCount = await donHangQuery.CountAsync(x => x.trang_thai == "xac_nhan", cancellationToken);

            var dangGiaoCount = await donHangQuery.CountAsync(x => x.trang_thai == "dang_giao", cancellationToken);

            var huyCount = await donHangQuery.CountAsync(x => x.trang_thai == "huy", cancellationToken);

            result.DonHangHoanTat = hoanTatCount;

            result.PhanBoTrangThai = new TrangThaiDto
            {
                HoanTat = hoanTatCount,
                ChoXuLy = choXuLyCount,
                XacNhan = xacNhanCount,
                DangGiao = dangGiaoCount,
                Huy = huyCount
            };

            var listThongKe = new List<ThongKeDto> { result };

            return new PaginatedResult<ThongKeDto>(listThongKe, 1, 1, 1);
        }
    }
}