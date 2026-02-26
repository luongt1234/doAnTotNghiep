using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace backend.Commands.DonHangCommand
{
    public class CreateDonHangCommand : IRequest<Guid>
    {
        [Required]
        public Guid nguoi_mua_id { get; set; }

        [Required]
        public Guid spd_id { get; set; }

        [Required]
        [Range(1, 1000000, ErrorMessage = "Số lượng phải lớn hơn 0.")]
        public int so_luong { get; set; }

        [Required]
        // Phải là 'tai_kho' hoặc 'giao_hang'
        [MaxLength(20)]
        public string phuong_thuc_nhan_hang { get; set; }

        public string? ghi_chu_mua { get; set; }

        public DateTime ngay_nhan_hang { get; set; }
    }
    public class CreateDonHangCommandHandler : IRequestHandler<CreateDonHangCommand, Guid>
    {
        private readonly AppDbContext _context;

        public CreateDonHangCommandHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<Guid> Handle(CreateDonHangCommand request, CancellationToken cancellationToken)
        {
            var sanPham = await _context.SanPhamDangs
                .FirstOrDefaultAsync(s => s.id == request.spd_id, cancellationToken);

            if (sanPham == null)
                throw new ArgumentException("Sản phẩm không tồn tại.");

            //if (sanPham.so_luong < request.so_luong)
            //    throw new InvalidOperationException($"Số lượng yêu cầu ({request.so_luong}) vượt quá tồn kho hiện tại ({sanPham.so_luong}).");

            decimal donGia = sanPham.gia;
            decimal tongTien = donGia * request.so_luong;

            await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);

            try
            {
                var newDonHangId = Guid.NewGuid();
                var donHang = new DonHang
                {
                    Id = newDonHangId,
                    nguoi_mua_id = request.nguoi_mua_id,
                    nguoi_ban_id = sanPham.User_Id,
                    ngay_tao = request.ngay_nhan_hang,
                    tong_tien = tongTien,
                    trang_thai = "cho_xu_ly",
                    phuong_thuc_nhan_hang = request.phuong_thuc_nhan_hang,
                    ghi_chu_mua = request.ghi_chu_mua,
                    is_dat_hang = true
                };

                var chiTiet = new ChiTietDonHang
                {
                    Id = Guid.NewGuid(),
                    don_hang_id = newDonHangId,
                    spd_id = request.spd_id,
                    so_luong = request.so_luong,
                    don_gia = donGia
                };

                //sanPham.so_luong -= request.so_luong;
                //_context.SanPhamDangs.Update(sanPham);


                // 8. Lưu tất cả thay đổi
                _context.DonHangs.Add(donHang);
                _context.ChiTietDonHangs.Add(chiTiet);
                await _context.SaveChangesAsync(cancellationToken);

                await transaction.CommitAsync(cancellationToken);

                return newDonHangId;
            }
            catch (Exception)
            {
                await transaction.RollbackAsync(cancellationToken);
                throw;
            }
        }
    }
}
