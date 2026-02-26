using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

public class GetAllSanPhamChungQuery : IRequest<PaginatedResult<SanPhamChungDto>>
{
    public int PageNumber { get; set; } = 1;
    public int PageSize { get; set; } = 10;
}

public class GetAllSanPhamChungQueryHandler : IRequestHandler<GetAllSanPhamChungQuery, PaginatedResult<SanPhamChungDto>>
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public GetAllSanPhamChungQueryHandler(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<PaginatedResult<SanPhamChungDto>> Handle(GetAllSanPhamChungQuery request, CancellationToken cancellationToken)
    {
        try
        {
            var sanPhamCha = await _context.SanPhamChungs
                .Where(x => x.parent_id == null)
                .AsNoTracking()
                .ToListAsync(cancellationToken);

            var sanPhamChaDtos = _mapper.Map<List<SanPhamChungDto>>(sanPhamCha);

            foreach (var spc in sanPhamChaDtos)
            {
                var dsCon = await _context.SanPhamChungs
                    .Where(x => x.parent_id == spc.id)
                    .AsNoTracking()
                    .ToListAsync(cancellationToken);

                spc.sanPhamCons = _mapper.Map<List<SanPhamChungDto>>(dsCon);
            }

            var totalCount = sanPhamChaDtos.Count;

            var items = sanPhamChaDtos
                .Skip((request.PageNumber - 1) * request.PageSize)
                .Take(request.PageSize)
                .ToList();

            return new PaginatedResult<SanPhamChungDto>(items, totalCount, request.PageNumber, request.PageSize);
        }
        catch (Exception ex)
        {
            return new PaginatedResult<SanPhamChungDto>([], 0, request.PageNumber, request.PageSize);
        }
    }
}
