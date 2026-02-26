using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Queries.SanPhamDangQuery
{
    public class GetListProductByUserQuery : IRequest<PaginatedResult<SanPhamDangDto>>
    {
        public Guid id { get; set; }
        public int? pageNumber { get; set; } = 1;
        public int? pageSize { get; set; } = 10;
    }

    public class GetListProductByUserQueryHandler : IRequestHandler<GetListProductByUserQuery, PaginatedResult<SanPhamDangDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GetListProductByUserQueryHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<SanPhamDangDto>> Handle(GetListProductByUserQuery request, CancellationToken cancellationToken)
        {
            var userExists = await _context.NguoiDungs.AnyAsync(x => x.Id == request.id, cancellationToken);
            if (!userExists)
            {
                throw new Exception("Không có người dùng này");
            }

            var query = _context.SanPhamDangs
                .Where(x => x.User_Id == request.id)
                .Include(spd => spd.NguoiDung)      // Lấy NguoiDung (cấp 1)
                .Include(spd => spd.ChatLuong)     // <-- THÊM MỚI (Lấy ChatLuong, cấp 1)
                .Include(spd => spd.san_pham_chung) // Lấy san_pham_chung (cấp 1)
                    .ThenInclude(spc => spc.Loai)   // <-- THÊM MỚI (Lấy Loai từ san_pham_chung, cấp 2)
                .Include(spd => spd.san_pham_chung) // Phải gọi lại Include
                    .ThenInclude(spc => spc.DonVi)   // <-- THÊM MỚI (Lấy DonVi từ san_pham_chung, cấp 2)
                .AsNoTracking();

            int totalCount = await query.CountAsync(cancellationToken);

            int pageNumber = request.pageNumber ?? 1;
            int pageSize = request.pageSize ?? 10;

            var listSanPhamDang = await query
                .Skip((pageNumber - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync(cancellationToken);

            var resultDtoList = _mapper.Map<List<SanPhamDangDto>>(listSanPhamDang);

            return new PaginatedResult<SanPhamDangDto>(resultDtoList, totalCount, pageNumber, pageSize);
        }
    }
}