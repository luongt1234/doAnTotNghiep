using backend.DTOs;
using backend.Services.Interfaces;
using DoAnTotNghiep.Data;
using Microsoft.EntityFrameworkCore;

namespace backend.Services.Implementations
{
    public class UserService : IUserService
    {
        private readonly AppDbContext _context;

        public UserService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<SignupResultDto> GetUserByIdentifierAsync(string identifier)
        {
            var user = await _context.NguoiDungs
                .FirstOrDefaultAsync(x => x.Id.ToString() == identifier);

            if (user == null)
                return null;

            return new SignupResultDto
            {
                UserId = user.Id,
                Username = user.Username,
                VaiTro = user.VaiTro
            };
        }
    }
}
