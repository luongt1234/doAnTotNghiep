using AutoMapper;
using AutoMapper.QueryableExtensions;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;
public class GetSanPhamChungByLoaiQuery : IRequest<PaginatedResult<SanPhamChungDto>>
{
    public string ma { get; set; } = "";
    public int pageNumber { get; set; } = 1;
    public int pageSize { get; set; } = 10;
}

public class GetSanPhamChungByLoaiQueryHandler : IRequestHandler<GetSanPhamChungByLoaiQuery, PaginatedResult<SanPhamChungDto>>
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public GetSanPhamChungByLoaiQueryHandler(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<PaginatedResult<SanPhamChungDto>> Handle(GetSanPhamChungByLoaiQuery request, CancellationToken cancellationToken)
    {
        var loaiSanPham = await _context.danhMucs
                                .AsNoTracking()
                                .FirstOrDefaultAsync(x => x.MaGiaTri == request.ma, cancellationToken);

        if (loaiSanPham == null)
        {
            return new PaginatedResult<SanPhamChungDto>(new List<SanPhamChungDto>(), 0, request.pageNumber, request.pageSize);
        }
        var query = _context.SanPhamChungs
            .AsNoTracking()
            .Where(spc => spc.loai_id == loaiSanPham.Id);
        var totalCount = await query.CountAsync(cancellationToken);

        var sanPhamChungList = await query
            .Skip((request.pageNumber - 1) * request.pageSize)
            .Take(request.pageSize)
            .ProjectTo<SanPhamChungDto>(_mapper.ConfigurationProvider)
            .ToListAsync(cancellationToken);

        return new PaginatedResult<SanPhamChungDto>(sanPhamChungList, totalCount, request.pageNumber, request.pageSize);
    }
}