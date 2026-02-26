using AutoMapper;
using AutoMapper.QueryableExtensions;
using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Queries.DanhMucQuery
{
    public record GetAllDanhMucQuery : IRequest<PaginatedResult<DanhMucDto>>
    {
        public int PageNumber { get; set; } = 1;
        public int PageSize { get; set; } = 10;
    }

    public class GetAllDanhMucQueryHandler : IRequestHandler<GetAllDanhMucQuery, PaginatedResult<DanhMucDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;
        public GetAllDanhMucQueryHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<DanhMucDto>> Handle(GetAllDanhMucQuery request, CancellationToken cancellationToken)
        {
            // FIX 2: Tối ưu, chạy Count trên DbSet gốc, nhanh hơn
            var totalCount = await _context.danhMucs
                .AsNoTracking()
                .CountAsync(cancellationToken);

            // FIX 1: BẮT BUỘC phải có OrderBy để phân trang
            var items = await _context.danhMucs
                .AsNoTracking()
                .OrderBy(dm => dm.Id) // <-- Hoặc .OrderBy(dm => dm.TenDanhMuc)
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .ProjectTo<DanhMucDto>(_mapper.ConfigurationProvider) // Chuyển ProjectTo xuống sau Skip/Take
                .ToListAsync(cancellationToken);

            return new PaginatedResult<DanhMucDto>(items, totalCount, request.PageNumber, request.PageSize);
        }
    }
}