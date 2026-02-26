using backend.Services.Interfaces;
using DoAnTotNghiep.Data;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace backend.Services.Implementations
{
    public class RoleAuthorizationService : IRoleAuthorizationService
    {
        private string _thuongLaiId;
        private string _doanhNghiepId;
        private string _nongDanId;
        private string _adminId;

        private readonly IHttpContextAccessor _httpContextAccessor;

        public RoleAuthorizationService(IHttpContextAccessor httpContextAccessor)
        {
            _httpContextAccessor = httpContextAccessor;
        }

        /// <summary>
        /// Hàm này được gọi từ Program.cs để tải vai trò từ CSDL
        /// </summary>
        public async Task InitializeAsync(IServiceProvider provider)
        {
            using (var scope = provider.CreateScope())
            {
                var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();

                var vaiTros = await dbContext.danhMucs
                    .Where(dm => dm.Loai == "VAI_TRO")
                    .ToListAsync();

                _thuongLaiId = vaiTros.FirstOrDefault(v => v.MaGiaTri == "thuong_lai")?.Id.ToString();
                _doanhNghiepId = vaiTros.FirstOrDefault(v => v.MaGiaTri == "doanh_nghiep")?.Id.ToString();
                _nongDanId = vaiTros.FirstOrDefault(v => v.MaGiaTri == "nong_dan")?.Id.ToString();
                _adminId = vaiTros.FirstOrDefault(v => v.MaGiaTri == "admin")?.Id.ToString();
            }
        }

        private ClaimsPrincipal? GetPrincipal() => _httpContextAccessor.HttpContext?.User;

        public string? GetCurrentRoleGuid()
        {
            return GetPrincipal()?.FindFirst(ClaimTypes.Role)?.Value;
        }

        public string? GetCurrentUserId()
        {
            return GetPrincipal()?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        }

        public bool IsBuyer()
        {
            string? userRoleGuid = GetCurrentRoleGuid();
            if (string.IsNullOrEmpty(userRoleGuid))
                return false;

            var check = userRoleGuid.Equals(_thuongLaiId, StringComparison.OrdinalIgnoreCase) ||
                   userRoleGuid.Equals(_doanhNghiepId, StringComparison.OrdinalIgnoreCase);
            return check;
        }

        public bool IsSeller()
        {
            string? userRoleGuid = GetCurrentRoleGuid();
            return !string.IsNullOrEmpty(userRoleGuid) &&
                   userRoleGuid.Equals(_nongDanId, StringComparison.OrdinalIgnoreCase);
        }

        public bool IsAdmin()
        {
            string? userRoleGuid = GetCurrentRoleGuid();
            return !string.IsNullOrEmpty(userRoleGuid) &&
                   userRoleGuid.Equals(_adminId, StringComparison.OrdinalIgnoreCase);
        }
    }
}
