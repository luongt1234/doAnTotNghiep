public interface ISellerAuthService
{
    /// <summary>
    /// (Mới) Xác thực người dùng hiện tại có quyền đăng sản phẩm (là Nông dân hoặc Admin).
    /// Sẽ ném ra Exception nếu không có quyền.
    /// </summary>
    /// <exception cref="ForbiddenAccessException">Ném ra khi người dùng không có vai trò hợp lệ.</exception>
    /// <exception cref="UnauthorizedAccessException">Ném ra khi không thể xác định người dùng.</exception>
    Task ValidateCreationPermissionAsync();

    /// <summary>
    /// Xác thực người dùng hiện tại có phải là người bán của SanPhamDang không.
    /// Sẽ ném ra Exception nếu không có quyền.
    /// </summary>
    Task ValidateSellerAsync(Guid sanPhamDangId);
}