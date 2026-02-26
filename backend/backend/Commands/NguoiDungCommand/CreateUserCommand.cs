using backend.DTOs;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

public class CreateUserCommand : NguoiDungUpdateDto, IRequest<NguoiDungViewDto?>
{

}

public class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, NguoiDungViewDto?>
{
    private readonly AppDbContext _context;
    public CreateUserCommandHandler(AppDbContext context) => _context = context;

    public async Task<NguoiDungViewDto?> Handle(CreateUserCommand request, CancellationToken cancellationToken)
    {
        //var dto = request.Dto;

        var exists = await _context.NguoiDungs.AnyAsync(u => u.Username == request.Username || u.Email == request.Email, cancellationToken);
        if (exists)
            return null;

        var passwordHasher = new PasswordHasher<string>();
        var hashedPassword = passwordHasher.HashPassword(null, request.Password);

        var user = new NguoiDung
        {
            Id = Guid.NewGuid(),
            Username = request.Username,
            password_hash = hashedPassword,
            ho_ten = request.HoTen,
            Email = request.Email,
            so_dien_thoai = request.SoDienThoai,
            vai_tro_id = request.VaiTro,
            diem_uy_tin = 0,
            ngay_tao = DateTime.UtcNow
        };

        _context.NguoiDungs.Add(user);
        await _context.SaveChangesAsync(cancellationToken);

        return new NguoiDungViewDto
        {
            Id = user.Id,
            Username = user.Username,
            HoTen = user.ho_ten,
            Email = user.Email,
            SoDienThoai = user.so_dien_thoai,
            VaiTro = user.vai_tro_id,
            DiemUyTin = user.diem_uy_tin,
            NgayTao = user.ngay_tao
        };
    }
}
