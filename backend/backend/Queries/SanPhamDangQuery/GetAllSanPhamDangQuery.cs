using AutoMapper;
using AutoMapper.QueryableExtensions;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

// Lớp này đã bao gồm cả Handler bên trong để cho gọn
public class GetAllSanPhamDangQuery : IRequest<PaginatedResult<SanPhamDangDto>>
{
    public int pageNumber { get; set; } = 1;
    public int pageSize { get; set; } = 10;
}

public class GetAllSanPhamDangQueryHandler : IRequestHandler<GetAllSanPhamDangQuery, PaginatedResult<SanPhamDangDto>>
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public GetAllSanPhamDangQueryHandler(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<PaginatedResult<SanPhamDangDto>> Handle(GetAllSanPhamDangQuery request, CancellationToken cancellationToken)
    {
        var queryable = _context.SanPhamDangs
            .AsNoTracking()
            .OrderByDescending(x => x.ngay_dang);

        var totalCount = await queryable.CountAsync(cancellationToken);

        var items = await queryable
            .Skip((request.pageNumber - 1) * request.pageSize)
            .Take(request.pageSize)
            .ProjectTo<SanPhamDangDto>(_mapper.ConfigurationProvider)
            .ToListAsync(cancellationToken);

        return new PaginatedResult<SanPhamDangDto>(items, totalCount, request.pageNumber, request.pageSize);
    }
}