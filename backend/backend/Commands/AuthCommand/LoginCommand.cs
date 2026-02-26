using backend.DTOs;
using backend.Utils;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace backend.Commands.AuthCommand
{
    public record LoginCommand : IRequest<PaginatedResult<SignupResultDto>>
    {
        public string? Username { get; set; }
        public string Email { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class LoginCommandHandler : IRequestHandler<LoginCommand, PaginatedResult<SignupResultDto>>
    {
        private readonly AppDbContext _context;
        private readonly GenerateToken _generateToken;

        public LoginCommandHandler(AppDbContext context, GenerateToken generateToken)
        {
            _context = context;
            _generateToken = generateToken;
        }

        public async Task<PaginatedResult<SignupResultDto>> Handle(LoginCommand request, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
                throw new Exception("Email hoặc mật khẩu không được để trống");

            var user = await _context.NguoiDungs
                .Include(nd => nd.VaiTro)
                .FirstOrDefaultAsync(x => x.Email == request.Email, cancellationToken);

            if (user == null)
                throw new Exception("Tài khoản không tồn tại");

            var passwordHasher = new PasswordHasher<string>();
            var passwordResult = passwordHasher.VerifyHashedPassword(null, user.password_hash, request.Password);

            if (passwordResult != PasswordVerificationResult.Success)
                throw new Exception("Mật khẩu sai");

            var token = _generateToken.CreateToken(
                user.Id.ToString(),
                user.Username,
                user.vai_tro_id.ToString()
            );

            var dto = new SignupResultDto
            {
                UserId = user.Id,
                Username = user.Username,
                HoVaTen = user.ho_ten,
                Email = user.Email,
                SoDienThoai = user.so_dien_thoai,
                VaiTro = user.VaiTro,
                Token = token,
                Message = "Đăng nhập thành công"
            };

            var dataList = new List<SignupResultDto> { dto };
            var result = new PaginatedResult<SignupResultDto>(dataList, 1, 1, 1);

            return result;
        }
    }
}
