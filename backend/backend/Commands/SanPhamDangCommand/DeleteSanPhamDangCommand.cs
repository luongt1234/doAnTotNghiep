using DoAnTotNghiep.Data;
using MediatR;

public class DeleteSanPhamDangCommand : IRequest<Unit>
{
    public Guid id { get; set; }
    public Guid current_user_id { get; set; } // Lấy từ context xác thực
}

public class DeleteSanPhamDangCommandHandler : IRequestHandler<DeleteSanPhamDangCommand, Unit>
{
    private readonly AppDbContext _context;

    public DeleteSanPhamDangCommandHandler(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Unit> Handle(DeleteSanPhamDangCommand request, CancellationToken cancellationToken)
    {
        var sanPhamDang = await _context.SanPhamDangs.FindAsync(request.id);
        if (sanPhamDang == null)
        {
            throw new KeyNotFoundException("Không tìm thấy sản phẩm đăng bán.");
        }

        // Kiểm tra quyền: Chỉ chủ sở hữu mới được xóa
        if (sanPhamDang.User_Id != request.current_user_id)
        {
            throw new UnauthorizedAccessException("Bạn không có quyền xóa bài đăng này.");
        }

        _context.SanPhamDangs.Remove(sanPhamDang);
        await _context.SaveChangesAsync(cancellationToken);
        return Unit.Value;
    }
}