using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Commands.DonHangCommand
{
    public class UpdateDonHangStatusCommand : IRequest<bool>
    {
        public Guid DonHangId { get; set; }
        public string NewTrangThai { get; set; }
        public Guid user_id { get; set; }
    }

    public class UpdateDonHangStatusCommandHandler : IRequestHandler<UpdateDonHangStatusCommand, bool>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;
        private readonly IHttpContextAccessor _httpContextAccessor;

        public UpdateDonHangStatusCommandHandler(AppDbContext context, IMapper mapper, IHttpContextAccessor httpContextAccessor)
        {
            _context = context;
            _mapper = mapper;
            _httpContextAccessor = httpContextAccessor;
        }

        public async Task<bool> Handle(UpdateDonHangStatusCommand request, CancellationToken cancellationToken)
        {
            var donHang = await _context.DonHangs
                .FirstOrDefaultAsync(dh => dh.Id == request.DonHangId, cancellationToken);

            if (donHang == null)
            {
                throw new KeyNotFoundException("Không tìm thấy đơn hàng.");
            }

            bool isNguoiBan = donHang.nguoi_ban_id == request.user_id;
            bool isNguoiMua = donHang.nguoi_mua_id == request.user_id;

            if (!isNguoiBan && !isNguoiMua)
            {
                throw new UnauthorizedAccessException("Bạn không có quyền thao tác trên đơn hàng này.");
            }

            //if (donHang.trang_thai == "xac_nhan")
            //{
            //    throw new InvalidOperationException("Đơn hàng đã được xử lý, không thể thay đổi.");
            //}

            if (request.NewTrangThai == "xac_nhan")
            {
                if (!isNguoiBan)
                    throw new UnauthorizedAccessException("Chỉ người bán mới có quyền chấp nhận.");

                donHang.trang_thai = "xac_nhan";
                var chiTietDonHang = await _context.ChiTietDonHangs.FirstOrDefaultAsync(x => x.don_hang_id == donHang.Id, cancellationToken);
                var sanPhamRieng = await _context.SanPhamDangs.FirstOrDefaultAsync(x => x.id == chiTietDonHang.spd_id, cancellationToken);
                if (sanPhamRieng == null)
                {
                    throw new KeyNotFoundException($"Sản phẩm (ID: {chiTietDonHang.spd_id}) không còn tồn tại.");
                }

                if (sanPhamRieng.so_luong < chiTietDonHang.so_luong)
                {
                    throw new InvalidOperationException($"Không đủ hàng cho sản phẩm (ID: {chiTietDonHang.spd_id}). Tồn kho: {sanPhamRieng.so_luong}, Yêu cầu: {chiTietDonHang.so_luong}");
                }
                sanPhamRieng.so_luong -= chiTietDonHang.so_luong;
                _context.SanPhamDangs.Update(sanPhamRieng);
            }
            else if (request.NewTrangThai == "huy")
            {
                donHang.trang_thai = "huy";
            }
            else if (request.NewTrangThai == "dang_giao")
            {
                donHang.trang_thai = "dang_giao";
            }
            else if (request.NewTrangThai == "hoan_tat")
            {
                var thanhToan = new ThanhToan
                {
                    Id = Guid.NewGuid(),
                    don_hang_id = request.DonHangId,
                    phuong_thuc = "COD",
                    ngay_thanh_toan = DateTime.UtcNow.AddHours(7),
                    so_tien = donHang.tong_tien,
                    trang_thai = "thanh_cong",
                };
                _context.ThanhToans.Add(thanhToan);
                donHang.trang_thai = "hoan_tat";
            }
            else
            {
                throw new ArgumentException("Trạng thái mới không hợp lệ.");
            }

            await _context.SaveChangesAsync(cancellationToken);

            return true;
        }
    }
}