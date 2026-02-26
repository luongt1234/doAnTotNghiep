using backend.DTOs;
using backend.Utils;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace backend.Commands.AuthCommand
{
    public class CreateUserCommand : IRequest<SignupResultDto>
    {
        public string Username { get; set; }
        public string Password { get; set; }
        public string Email { get; set; }
        public Guid VaiTro { get; set; }
        public string? HoTen { get; set; }
        public string? SoDienThoai { get; set; }
    }

    public class CreateUserCommandHandler : IRequestHandler<CreateUserCommand, SignupResultDto?>
    {
        private readonly AppDbContext _context;
        private readonly GenerateToken _generateToken;

        public CreateUserCommandHandler(AppDbContext context, GenerateToken generateToken)
        {
            _context = context;
            _generateToken = generateToken;
        }

        public async Task<SignupResultDto?> Handle(CreateUserCommand request, CancellationToken cancellationToken)
        {
            var result = new SignupResultDto();

            try
            {
                if (string.IsNullOrEmpty(request.Username) || string.IsNullOrEmpty(request.Password))
                {
                    result.Message = "Điền đầy đủ thông tin";
                    return result;
                }

                // Kiểm tra username hoặc email đã tồn tại
                var existingUser = await _context.NguoiDungs
                    .FirstOrDefaultAsync(x => x.Username == request.Username || x.Email == request.Email, cancellationToken);

                if (existingUser != null)
                {
                    result.Message = "Tài khoản hoặc email đã tồn tại";
                    return result;
                }

                var passwordHasher = new PasswordHasher<string>();
                var passwordHash = passwordHasher.HashPassword(null, request.Password);

                var user = new NguoiDung
                {
                    Id = Guid.NewGuid(),
                    Username = request.Username,
                    password_hash = passwordHash,
                    ho_ten = request.HoTen,
                    Email = request.Email,
                    so_dien_thoai = request.SoDienThoai,
                    vai_tro_id = request.VaiTro,
                    diem_uy_tin = 100,
                    ngay_tao = DateTime.UtcNow
                };

                _context.NguoiDungs.Add(user);

                try
                {
                    await _context.SaveChangesAsync(cancellationToken);
                }
                catch (DbUpdateException ex) when (ex.InnerException != null && ex.InnerException.Message.Contains("Duplicate entry"))
                {
                    result.Message = "Email hoặc Username đã tồn tại trong cơ sở dữ liệu";
                    return result;
                }

                var token = _generateToken.CreateToken(user.Id.ToString(), user.Username, user.vai_tro_id.ToString());

                result.UserId = user.Id;
                result.Username = user.Username;
                result.VaiTro = user.VaiTro;
                result.Token = token;
                result.Message = "Đăng ký thành công";
            }
            catch (Exception ex)
            {
                // Bắt tất cả các lỗi khác
                result.Message = $"Có lỗi xảy ra: {ex.Message}";
            }

            return result;
        }
    }
}
