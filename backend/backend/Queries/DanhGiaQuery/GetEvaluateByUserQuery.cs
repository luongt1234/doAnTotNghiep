using AutoMapper;
using AutoMapper.QueryableExtensions;
using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Queries.DanhGiaQuery
{
    public record GetEvaluateByUserQuery : IRequest<PaginatedResult<DanhGiaDto>>
    {
        public Guid UserId { get; set; }
        public bool IsSentByMe { get; set; } = false;
    }

    // --- 2. Định nghĩa Handler ---
    public class GetEvaluateByUserQueryHandler : IRequestHandler<GetEvaluateByUserQuery, PaginatedResult<DanhGiaDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GetEvaluateByUserQueryHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<DanhGiaDto>> Handle(GetEvaluateByUserQuery request, CancellationToken cancellationToken)
        {
            var query = _context.DanhGias.AsNoTracking();

            if (request.IsSentByMe)
            {
                query = query.Where(x => x.nguoi_danh_gia_id == request.UserId);
            }
            else
            {
                query = query.Where(x => x.nguoi_bi_danh_gia_id == request.UserId);
            }
            query = query.OrderByDescending(x => x.ngay_danh_gia);

            var result = await query
                .ProjectTo<DanhGiaDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);

            return new PaginatedResult<DanhGiaDto>(result, result.Count, 1, 10);
        }
    }
}
