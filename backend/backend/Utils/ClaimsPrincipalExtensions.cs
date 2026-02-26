using System.Security.Claims;

namespace backend.Utils
{
    public static class ClaimsPrincipalExtensions
    {
        private const string RoleThuongLai = "thuong_lai";
        private const string RoleDoanhNghiep = "doanh_nghiep";
        private const string RoleAdmin = "Admin";
        public static Guid? GetUserId(this ClaimsPrincipal principal)
        {
            if (principal == null)
            {
                return null;
            }

            var userIdString = principal.FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userIdString))
            {
                return null;
            }

            if (Guid.TryParse(userIdString, out var userId))
            {
                return userId;
            }

            return null;
        }

        // --- PHƯƠNG THỨC MỚI ĐỂ XÁC ĐỊNH NGƯỜI MUA ---

        /// <summary>
        /// Tùy chọn: Lấy chuỗi vai trò (string) của người dùng.
        /// </summary>
        public static string? GetUserRole(this ClaimsPrincipal principal)
        {
            if (principal == null)
            {
                return null;
            }

            // Giả sử người dùng chỉ có 1 vai trò chính
            return principal.FindFirstValue(ClaimTypes.Role);
        }
    }
}
