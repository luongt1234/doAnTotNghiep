namespace backend.Services.Interfaces
{
    public interface IRoleAuthorizationService
    {
        /// <summary>
        /// Tải (load) các GUID vai trò từ CSDL vào cache.
        /// Sẽ được gọi MỘT LẦN duy nhất khi ứng dụng khởi động.
        /// </summary>
        Task InitializeAsync(IServiceProvider provider);

        /// <summary>
        /// Kiểm tra người dùng hiện tại có phải là Người Mua không (Thương lái hoặc Doanh nghiệp).
        /// </summary>
        bool IsBuyer();

        /// <summary>
        /// Kiểm tra người dùng hiện tại có phải là Người Bán không (Nông dân).
        /// </summary>
        bool IsSeller();

        /// <summary>
        /// Kiểm tra người dùng hiện tại có phải là Admin không.
        /// </summary>
        bool IsAdmin();

        /// <summary>
        /// Lấy UserId (GUID) của người dùng hiện tại từ Claims.
        /// </summary>
        string? GetCurrentUserId();

        /// <summary>
        /// Lấy RoleId (GUID) của người dùng hiện tại từ Claims.
        /// </summary>
        string? GetCurrentRoleGuid();
    }
}
