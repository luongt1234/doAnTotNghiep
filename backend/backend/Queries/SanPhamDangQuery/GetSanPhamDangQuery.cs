using AutoMapper;
using AutoMapper.QueryableExtensions;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Queries.SanPhamDangQuery
{
    public record GetSanPhamDangQuery : IRequest<PaginatedResult<SanPhamDangDto>>
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class GetSanPhamDangQueryHandle : IRequestHandler<GetSanPhamDangQuery, PaginatedResult<SanPhamDangDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GetSanPhamDangQueryHandle(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<SanPhamDangDto>> Handle(GetSanPhamDangQuery request, CancellationToken cancellationToken)
        {
            var queryable = _context.SanPhamDangs
                //.Where(x => x.so_luong > 0)
                .AsNoTracking()
                .OrderByDescending(x => x.ngay_dang);

            var totalCount = await queryable.CountAsync(cancellationToken);

            var items = await queryable
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .ProjectTo<SanPhamDangDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);

            return new PaginatedResult<SanPhamDangDto>(items, totalCount, request.PageNumber, request.PageSize);
        }
    }
}
