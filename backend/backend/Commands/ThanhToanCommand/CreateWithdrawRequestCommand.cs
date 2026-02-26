using backend.Models;
using DoAnTotNghiep.Data;
using MediatR;

namespace backend.Commands.ThanhToanCommand
{
    public class CreateWithdrawRequestCommand : IRequest<bool>
    {
        public Guid UserId { get; set; } // ID người rút
        public decimal SoTien { get; set; }
    }

    public class CreateWithdrawRequestCommandHandler : IRequestHandler<CreateWithdrawRequestCommand, bool>
    {
        private readonly AppDbContext _context;

        public CreateWithdrawRequestCommandHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(CreateWithdrawRequestCommand request, CancellationToken cancellationToken)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                // 1. Lấy thông tin user (Nông dân)
                var user = await _context.NguoiDungs.FindAsync(request.UserId);
                if (user == null)
                    return false;

                // 2. Kiểm tra số dư khả dụng
                if (user.so_du_kha_dung < request.SoTien)
                {
                    // Không đủ tiền -> Báo lỗi
                    return false;
                }

                // 3. THỰC HIỆN RÚT TIỀN (Simulation)

                // a. Trừ tiền trong ví
                user.so_du_kha_dung -= request.SoTien;

                // b. Ghi lịch sử giao dịch là HOÀN TẤT luôn (Bỏ qua bước duyệt)
                var giaoDich = new ViGiaoDich
                {
                    id = Guid.NewGuid(),
                    user_id = user.Id,
                    so_tien = request.SoTien,
                    loai_giao_dich = "rut_tien",
                    trang_thai = "hoan_tat", // <--- Mấu chốt là ở đây: Set luôn là hoàn tất
                    mo_ta = $"Rút tiền về NH {user.ten_ngan_hang} - STK {user.so_tai_khoan}",
                    ngay_tao = DateTime.Now
                };

                _context.ViGiaoDich.Add(giaoDich);

                // 4. Lưu DB
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return true; // Rút thành công
            }
            catch
            {
                await transaction.RollbackAsync();
                return false;
            }
        }
    }
}
