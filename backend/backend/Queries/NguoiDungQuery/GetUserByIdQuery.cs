using DoAnTotNghiep.Data;
using MediatR;

public record GetUserByIdQuery(Guid Id) : IRequest<NguoiDungViewDto?>;

public class GetUserByIdQueryHandler : IRequestHandler<GetUserByIdQuery, NguoiDungViewDto?>
{
    private readonly AppDbContext _context;
    public GetUserByIdQueryHandler(AppDbContext context) => _context = context;

    public async Task<NguoiDungViewDto?> Handle(GetUserByIdQuery request, CancellationToken cancellationToken)
    {
        var u = await _context.NguoiDungs.FindAsync(request.Id);
        if (u == null)
            return null;

        return new NguoiDungViewDto
        {
            Id = u.Id,
            Username = u.Username,
            HoTen = u.ho_ten,
            Email = u.Email,
            SoDienThoai = u.so_dien_thoai,
            VaiTro = u.vai_tro_id,
            DiemUyTin = u.diem_uy_tin,
            NgayTao = u.ngay_tao
        };
    }
}
