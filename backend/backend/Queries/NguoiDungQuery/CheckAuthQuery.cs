using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace backend.Queries.NguoiDungQuery
{
    /// <summary>
    /// Query để lấy thông tin DTO của người dùng hiện tại
    /// (người đang gửi request với token hợp lệ).
    /// </summary>
    public record CheckAuthQuery : IRequest<NguoiDungViewDto>;

    public class CheckAuthQueryHandler : IRequestHandler<CheckAuthQuery, NguoiDungViewDto>
    {
        private readonly IHttpContextAccessor _httpContextAccessor;
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public CheckAuthQueryHandler(
            IHttpContextAccessor httpContextAccessor,
            AppDbContext context,
            IMapper mapper)
        {
            _httpContextAccessor = httpContextAccessor;
            _context = context;
            _mapper = mapper;
        }

        public async Task<NguoiDungViewDto> Handle(CheckAuthQuery request, CancellationToken cancellationToken)
        {
            // 1. Lấy UserId từ Claims
            // ASP.NET Core middleware sẽ tự động xác thực token và
            // điền thông tin vào HttpContext.User
            var userId = _httpContextAccessor.HttpContext?.User?
                .FindFirstValue(ClaimTypes.NameIdentifier);

            if (string.IsNullOrEmpty(userId))
            {
                // Điều này xảy ra nếu request không có token hợp lệ
                // (hoặc middleware Auth chưa chạy)
                // Trả về null để Controller biết là chưa đăng nhập
                return null;
            }

            // 2. Truy vấn CSDL
            // Dựa theo file SQL, bảng 'nguoi_dung' có id kiểu char(36) (string/Guid)
            var nguoiDung = await _context.NguoiDungs
                .AsNoTracking()
                .FirstOrDefaultAsync(nd => nd.Id.ToString() == userId, cancellationToken);

            if (nguoiDung == null)
            {
                return null;
            }

            // 3. Map Entity 'NguoiDung' sang 'NguoiDungViewDto'
            var dto = _mapper.Map<NguoiDungViewDto>(nguoiDung);

            // 4. Trả về DTO cho client
            return dto;
        }
    }
}