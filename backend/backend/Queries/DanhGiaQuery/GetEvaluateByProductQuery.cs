using AutoMapper;
using AutoMapper.QueryableExtensions;
using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Queries.DanhGiaQuery
{
    public record GetEvaluateByProductQuery : IRequest<PaginatedResult<DanhGiaDto>>
    {
        public Guid ProductId { get; set; }
    }

    public class GetEvaluateByProductQueryHandler : IRequestHandler<GetEvaluateByProductQuery, PaginatedResult<DanhGiaDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GetEvaluateByProductQueryHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<DanhGiaDto>> Handle(GetEvaluateByProductQuery request, CancellationToken cancellationToken)
        {
            var query = _context.DanhGias.AsNoTracking()
                .Where(dg => dg.DonHang.ChiTietDonHangs.Any(ct => ct.spd_id == request.ProductId))
                .OrderByDescending(dg => dg.ngay_danh_gia);

            var result = await query
                .ProjectTo<DanhGiaDto>(_mapper.ConfigurationProvider)
                .ToListAsync(cancellationToken);

            return new PaginatedResult<DanhGiaDto>(result, result.Count, 1, 10);
        }
    }
}
