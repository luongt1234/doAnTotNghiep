using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Commands.SanPhamDangCommand
{
    public class SendRequestCommand : IRequest<PaginatedResult<DonHangDto>>
    {
        public Guid spd_id { get; set; }
        public int so_luong { get; set; }
        public decimal gia { get; set; }
        public string phuong_thuc_nhan_hang { get; set; }
        public string? ghi_chu_mua { get; set; }
        public Guid user_id { get; set; }
    }

    public class SendRequestCommandHandler : IRequestHandler<SendRequestCommand, PaginatedResult<DonHangDto>>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public SendRequestCommandHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<PaginatedResult<DonHangDto>> Handle(SendRequestCommand request, CancellationToken cancellationToken)
        {
            var sanPhamDang = await _context.SanPhamDangs.FirstOrDefaultAsync(x => x.id == request.spd_id, cancellationToken);

            if (sanPhamDang == null)
            {
                throw new Exception("Không tìm thấy sản phẩm này hoặc sản phẩm này đã bị xóa");
            }
            if (request.so_luong <= 0)
            {
                throw new Exception("Số lượng phải lớn hơn 0");
            }
            if (request.so_luong > sanPhamDang.so_luong)
            {
                throw new Exception($"Số lượng yêu cầu ({request.so_luong}) vượt quá số lượng còn lại ({sanPhamDang.so_luong})");
            }

            var donGia = request.gia > 0 ? request.gia : sanPhamDang.gia;

            var yeuCauMua = new DonHang
            {
                Id = Guid.NewGuid(),
                nguoi_mua_id = request.user_id,
                nguoi_ban_id = sanPhamDang.User_Id,
                ngay_tao = DateTime.UtcNow.AddHours(7),
                trang_thai = "cho_xu_ly",
                ghi_chu_mua = request.ghi_chu_mua,
                phuong_thuc_nhan_hang = request.phuong_thuc_nhan_hang,
                tong_tien = request.so_luong * donGia
            };
            await _context.DonHangs.AddAsync(yeuCauMua);

            var chiTietDonHang = new ChiTietDonHang
            {
                Id = Guid.NewGuid(),
                spd_id = sanPhamDang.id,
                don_hang_id = yeuCauMua.Id,
                so_luong = request.so_luong,
                don_gia = donGia
            };
            await _context.ChiTietDonHangs.AddAsync(chiTietDonHang);

            await _context.SaveChangesAsync(cancellationToken);

            // --- Tải lại DTO để trả về (để map tên, v.v.) ---
            var newOrderEntity = await _context.DonHangs
                .Include(dh => dh.nguoi_mua)       // Để lấy TenNguoiMua
                .Include(dh => dh.nguoi_ban)       // Để lấy TenNguoiBan
                .Include(dh => dh.ChiTietDonHangs) // Để lấy chi tiết
                    .ThenInclude(ct => ct.SanPhamDang) // Nếu cần tên sản phẩm
                .Include(dh => dh.ThanhToans)      // Để lấy thông tin thanh toán (quan trọng)
                .FirstOrDefaultAsync(dh => dh.Id == yeuCauMua.Id, cancellationToken);

            if (newOrderEntity == null)
            {
                throw new Exception("Lỗi không xác định: Không tìm thấy đơn hàng vừa tạo.");
            }

            // 2. Map sang DTO bằng bộ nhớ (Memory)
            // Cách này cho phép AutoMapper chạy mọi logic C# phức tạp (như convert trạng thái, tên...)
            var donHangDto = _mapper.Map<DonHangDto>(newOrderEntity);

            // --- Trả về PaginatedResult theo yêu cầu ---
            var items = new List<DonHangDto> { donHangDto };
            int totalCount = 1;
            // Giả định pageNumber và pageSize là 1 vì đây là Command tạo mới
            return new PaginatedResult<DonHangDto>(items, totalCount, 1, 1);
        }
    }
}