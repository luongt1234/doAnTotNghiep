using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;

public class UpdateSanPhamDangCommand : IRequest<Unit>
{
    public Guid id { get; set; } // Lấy từ URL
    public decimal gia { get; set; }
    public int so_luong { get; set; }
    public string tinh_trang { get; set; }
    public string? hinh_anh { get; set; }
    public Guid current_user_id { get; set; } // Lấy từ context xác thực
}

public class UpdateSanPhamDangCommandHandler : IRequestHandler<UpdateSanPhamDangCommand, Unit>
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public UpdateSanPhamDangCommandHandler(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<Unit> Handle(UpdateSanPhamDangCommand request, CancellationToken cancellationToken)
    {
        var sanPhamDang = await _context.SanPhamDangs.FindAsync(request.id);

        if (sanPhamDang == null)
        {
            throw new KeyNotFoundException("Không tìm thấy sản phẩm đăng bán.");
        }

        // Kiểm tra quyền: Chỉ chủ sở hữu mới được sửa
        if (sanPhamDang.User_Id != request.current_user_id)
        {
            throw new UnauthorizedAccessException("Bạn không có quyền chỉnh sửa bài đăng này.");
        }

        sanPhamDang.so_luong -= request.so_luong;
        _mapper.Map(request, sanPhamDang);

        await _context.SaveChangesAsync(cancellationToken);
        return Unit.Value;
    }
}