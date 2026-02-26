using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

public record GetAllUsersQuery() : IRequest<List<NguoiDungViewDto>>;

public class GetAllUsersQueryHandler : IRequestHandler<GetAllUsersQuery, List<NguoiDungViewDto>>
{
    private readonly AppDbContext _context;
    public GetAllUsersQueryHandler(AppDbContext context) => _context = context;

    public async Task<List<NguoiDungViewDto>> Handle(GetAllUsersQuery request, CancellationToken cancellationToken)
    {
        return await _context.NguoiDungs
            .Select(u => new NguoiDungViewDto
            {
                Id = u.Id,
                Username = u.Username,
                HoTen = u.ho_ten,
                Email = u.Email,
                SoDienThoai = u.so_dien_thoai,
                VaiTro = u.vai_tro_id,
                DiemUyTin = u.diem_uy_tin,
                NgayTao = u.ngay_tao
            }).ToListAsync(cancellationToken);
    }
}
