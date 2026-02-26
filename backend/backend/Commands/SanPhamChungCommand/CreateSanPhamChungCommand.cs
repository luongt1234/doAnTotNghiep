// Features/SanPhamChungFeatures/Commands/CreateSanPhamChungCommand.cs
using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;

public class CreateSanPhamChungCommand : IRequest<Guid>
{
    public string ten_san_pham { get; set; }
    public string? loai { get; set; }
    public string? mo_ta { get; set; }
    public Guid don_vi_id { get; set; }
    public Guid? parent_id { get; set; }
}

public class CreateSanPhamChungCommandHandler : IRequestHandler<CreateSanPhamChungCommand, Guid>
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public CreateSanPhamChungCommandHandler(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<Guid> Handle(CreateSanPhamChungCommand request, CancellationToken cancellationToken)
    {
        var sanPhamChung = _mapper.Map<SanPhamChung>(request);

        sanPhamChung.Id = Guid.NewGuid();
        sanPhamChung.ngay_tao = DateTime.UtcNow;

        _context.SanPhamChungs.Add(sanPhamChung);
        await _context.SaveChangesAsync(cancellationToken);

        return sanPhamChung.Id;
    }
}