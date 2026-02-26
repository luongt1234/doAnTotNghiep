using AutoMapper;
using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;

namespace backend.Queries.NhatKiSanPhamQuery
{
    public record GetTrackingProducyByUserQuery : IRequest<PaginatedResult<NhatKySanPhamDto>>
    {
        public Guid user_id { get; set; }
        public Guid sanPhamId { get; set; }
    }

    public class GetTrackingProducyByUserQueryHandler : IRequestHandler<GetTrackingProducyByUserQuery, PaginatedResult<NhatKySanPhamDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public GetTrackingProducyByUserQueryHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<NhatKySanPhamDto>> Handle(GetTrackingProducyByUserQuery request, CancellationToken cancellationToken)
        {
            if (request == null)
            {
                throw new ArgumentNullException(nameof(request));
            }

            if (request.user_id == Guid.Empty)
                throw new ArgumentNullException(nameof(request.user_id));

            if (request.sanPhamId == Guid.Empty)
                throw new ArgumentNullException(nameof(request.sanPhamId));

            var nhatKiSanPham = _context.NhatKySanPhams.Where(x => x.san_pham_id == request.sanPhamId)
                .OrderByDescending(x => x.thoi_gian)
                .ToList();

            var nhatKiSanPhamDto = _mapper.Map<List<NhatKySanPhamDto>>(nhatKiSanPham);

            var totalCount = nhatKiSanPhamDto.Count;

            return new PaginatedResult<NhatKySanPhamDto>(nhatKiSanPhamDto, totalCount, 1, totalCount);
        }
    }
}
