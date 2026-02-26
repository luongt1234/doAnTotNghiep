using DoAnTotNghiep.Data;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

public class SellerAuthService : ISellerAuthService
{
    private readonly AppDbContext _context;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public SellerAuthService(AppDbContext context, IHttpContextAccessor httpContextAccessor)
    {
        _context = context;
        _httpContextAccessor = httpContextAccessor;
    }
    public async Task ValidateCreationPermissionAsync()
    {
        var user = _httpContextAccessor.HttpContext?.User;
        if (user == null || !user.Identity.IsAuthenticated)
        {
            throw new UnauthorizedAccessException("Không có thông tin xác thực.");
        }

        var userRoleIds = user.FindAll(ClaimTypes.Role)
                              .Select(c => c.Value)
                              .ToList();

        if (!userRoleIds.Any())
        {
            throw new ForbiddenAccessException("Không tìm thấy thông tin vai trò.");
        }
        var userRoleGuids = new List<Guid>();
        foreach (var id in userRoleIds)
        {
            if (Guid.TryParse(id, out var guid))
            {
                userRoleGuids.Add(guid);
            }
        }

        if (!userRoleGuids.Any())
        {
            throw new ForbiddenAccessException("Định dạng vai trò trong token không hợp lệ.");
        }
        bool hasPermission = await _context.danhMucs
            .AnyAsync(role =>
                userRoleGuids.Contains(role.Id) &&
                (role.MaGiaTri == "nong_dan" || role.MaGiaTri == "admin")
            );

        if (hasPermission)
        {
            return;
        }

        throw new ForbiddenAccessException("Bạn không có quyền đăng sản phẩm. Cần có vai trò 'Nông dân' hoặc 'Admin'.");
    }

    public async Task ValidateSellerAsync(Guid sanPhamDangId)
    {
        var user = _httpContextAccessor.HttpContext?.User;
        if (user == null)
        {
            throw new UnauthorizedAccessException("Không có thông tin xác thực.");
        }

        var userIdString = user.FindFirstValue(ClaimTypes.NameIdentifier);
        if (!Guid.TryParse(userIdString, out var currentUserId))
        {
            throw new UnauthorizedAccessException("Thông tin người dùng không hợp lệ.");
        }

        if (user.IsInRole("Admin"))
        {
            return;
        }

        var sanPham = await _context.SanPhamDangs
            .AsNoTracking()
            .FirstOrDefaultAsync(spd => spd.id == sanPhamDangId);

        if (sanPham == null)
        {
            throw new KeyNotFoundException("Không tìm thấy sản phẩm đăng bán.");
        }

        if (sanPham.User_Id != currentUserId)
        {
            throw new ForbiddenAccessException("Bạn không có quyền thực hiện hành động này trên sản phẩm của người khác.");
        }
    }
}

// (Exception này bạn đã có từ trước)
public class ForbiddenAccessException : Exception
{
    public ForbiddenAccessException(string message) : base(message) { }
}