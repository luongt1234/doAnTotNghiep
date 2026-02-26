using AutoMapper;
using AutoMapper.QueryableExtensions;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

public class GetSanPhamDangByIdQuery : IRequest<PaginatedResult<SanPhamDangDto>>
{
    public Guid id { get; set; }
}
public class GetSanPhamDangByIdQueryHandler : IRequestHandler<GetSanPhamDangByIdQuery, PaginatedResult<SanPhamDangDto>>
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public GetSanPhamDangByIdQueryHandler(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<PaginatedResult<SanPhamDangDto>> Handle(GetSanPhamDangByIdQuery request, CancellationToken cancellationToken)
    {
        var sanPhamDang = await _context.SanPhamDangs
            .AsNoTracking()
            .Where(x => x.id == request.id)
            .ProjectTo<SanPhamDangDto>(_mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(cancellationToken);

        if (sanPhamDang == null)
        {
            return new PaginatedResult<SanPhamDangDto>(new List<SanPhamDangDto>(), 0, 1, 1);
        }
        else
        {
            var items = new List<SanPhamDangDto> { sanPhamDang };

            return new PaginatedResult<SanPhamDangDto>(items, 1, 1, 1);
        }
    }
}
