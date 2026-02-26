using AutoMapper;
using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Queries.DanhMucQuery
{
    public record GetListDanhMucByLoai : IRequest<PaginatedResult<DanhMucDto>>
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
        public string? Loai;
    }

    public class GetListDanhMucByLoaiHandler : IRequestHandler<GetListDanhMucByLoai, PaginatedResult<DanhMucDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;
        public GetListDanhMucByLoaiHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<DanhMucDto>> Handle(GetListDanhMucByLoai request, CancellationToken cancellationToken)
        {
            var query = _context.danhMucs.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(request.Loai))
            {
                query = query.Where(x => x.Loai == request.Loai);
            }

            var totalCount = await query.CountAsync(cancellationToken);

            var entities = await query
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToListAsync(cancellationToken);

            var items = _mapper.Map<List<DanhMucDto>>(entities);
            return new PaginatedResult<DanhMucDto>(items, totalCount, request.PageNumber, request.PageSize);
        }
    }
}
