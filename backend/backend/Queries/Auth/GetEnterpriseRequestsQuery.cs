using AutoMapper;
using AutoMapper.QueryableExtensions;
using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Queries.Auth
{
    public class GetEnterpriseRequestsQuery : IRequest<PaginatedResult<YeuCauDangKiDto>>
    {
        public int pageIndex { get; set; } = 1;
        public int pageSize { get; set; } = 10;
        public string? status { get; set; } // Lọc theo trạng thái
    }

    public record GetEnterpriseRequestsQueryHandler : IRequestHandler<GetEnterpriseRequestsQuery, PaginatedResult<YeuCauDangKiDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GetEnterpriseRequestsQueryHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<YeuCauDangKiDto>> Handle(GetEnterpriseRequestsQuery request, CancellationToken cancellationToken)
        {
            var query = _context.YeuCauDangKys.AsNoTracking();

            if (!string.IsNullOrEmpty(request.status))
            {
                query = query.Where(x => x.trang_thai == request.status);
            }

            query = query.OrderByDescending(x => x.ngay_tao);

            var totalCount = await query.CountAsync(cancellationToken);

            var items = await query
                .Skip((request.pageIndex - 1) * request.pageSize)
                .Take(request.pageSize)
                .ProjectTo<YeuCauDangKiDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);

            return new PaginatedResult<YeuCauDangKiDto>(
                items,
                totalCount,
                request.pageIndex,
                request.pageSize
            );
        }
    }
}
