using AutoMapper;
using AutoMapper.QueryableExtensions;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

public class GetSanPhamChungByIdQuery : IRequest<SanPhamChungDto>
{
    public Guid Id { get; set; }
}

public class GetSanPhamChungByIdQueryHandler : IRequestHandler<GetSanPhamChungByIdQuery, SanPhamChungDto>
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public GetSanPhamChungByIdQueryHandler(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<SanPhamChungDto> Handle(GetSanPhamChungByIdQuery request, CancellationToken cancellationToken)
    {
        var sanPhamChung = await _context.SanPhamChungs
            .AsNoTracking()
            .ProjectTo<SanPhamChungDto>(_mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(spc => spc.id == request.Id, cancellationToken);

        return sanPhamChung; // Sẽ trả về null nếu không tìm thấy
    }
}