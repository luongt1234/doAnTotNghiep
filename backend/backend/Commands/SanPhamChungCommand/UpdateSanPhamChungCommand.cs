using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;

public class UpdateSanPhamChungCommand : IRequest<Unit>
{
    public Guid id { get; set; } // Thêm id để biết cập nhật record nào
    public string ten_san_pham { get; set; }
    public string? loai { get; set; }
    public string? mo_ta { get; set; }
    public Guid don_vi_id { get; set; }
    public Guid? parent_id { get; set; }
}

public class UpdateSanPhamChungCommandHandler : IRequestHandler<UpdateSanPhamChungCommand, Unit>
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public UpdateSanPhamChungCommandHandler(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<Unit> Handle(UpdateSanPhamChungCommand request, CancellationToken cancellationToken)
    {
        var sanPhamChung = await _context.SanPhamChungs.FindAsync(request.id);

        if (sanPhamChung == null)
        {
            throw new Exception("Không tìm thấy sản phẩm chung."); // Hoặc một NotFoundException tùy chỉnh
        }

        _mapper.Map(request, sanPhamChung);

        await _context.SaveChangesAsync(cancellationToken);
        return Unit.Value;
    }
}