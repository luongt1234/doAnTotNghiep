using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

public class DeleteSanPhamChungCommand : IRequest<Unit>
{
    public Guid Id { get; set; }
}

public class DeleteSanPhamChungCommandHandler : IRequestHandler<DeleteSanPhamChungCommand, Unit>
{
    private readonly AppDbContext _context;

    public DeleteSanPhamChungCommandHandler(AppDbContext context)
    {
        _context = context;
    }

    public async Task<Unit> Handle(DeleteSanPhamChungCommand request, CancellationToken cancellationToken)
    {
        var sanPhamChung = await _context.SanPhamChungs.FindAsync(request.Id);

        if (sanPhamChung == null)
        {
            throw new Exception("Không tìm thấy sản phẩm chung.");
        }

        // Cân nhắc: Kiểm tra xem sản phẩm này có đang được sử dụng trong `san_pham_dang` không trước khi xóa
        var isUsed = await _context.SanPhamDangs.AnyAsync(spd => spd.san_pham_chung.Id == request.Id, cancellationToken);
        if (isUsed)
        {
            throw new InvalidOperationException("Không thể xóa sản phẩm chung vì đang có sản phẩm được đăng bán.");
        }

        _context.SanPhamChungs.Remove(sanPhamChung);
        await _context.SaveChangesAsync(cancellationToken);
        return Unit.Value;
    }
}