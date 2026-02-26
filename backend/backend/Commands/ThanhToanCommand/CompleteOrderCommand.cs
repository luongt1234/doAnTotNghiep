using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Commands.ThanhToanCommand
{
    public class CompleteOrderCommand : IRequest<bool>
    {
        public Guid DonHangId { get; set; }
    }
    public class CompleteOrderCommandHandler : IRequestHandler<CompleteOrderCommand, bool>
    {
        private readonly AppDbContext _context;

        public CompleteOrderCommandHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(CompleteOrderCommand request, CancellationToken cancellationToken)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                var donHang = await _context.DonHangs.FirstOrDefaultAsync(x => x.Id == request.DonHangId);
                if (donHang == null || donHang.trang_thai == "hoan_tat")
                    return false;

                // 1. Cập nhật trạng thái đơn hàng
                donHang.trang_thai = "hoan_tat";

                // 2. Tìm giao dịch ví đang "Tạm giữ" của đơn hàng này
                var viGiaoDich = await _context.ViGiaoDich
                    .FirstOrDefaultAsync(v => v.lien_ket_id == donHang.Id && v.trang_thai == "tam_giu");

                if (viGiaoDich != null)
                {
                    // 3. Cập nhật Ví Nông dân (Chuyển từ Treo -> Khả dụng)
                    var nongDan = await _context.NguoiDungs.FindAsync(donHang.nguoi_ban_id);

                    nongDan.so_du_cho_xu_ly -= viGiaoDich.so_tien;  // Trừ tiền treo
                    nongDan.so_du_kha_dung += viGiaoDich.so_tien;  // Cộng tiền thật

                    // 4. Update trạng thái log
                    viGiaoDich.trang_thai = "hoan_tat";
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                return true;
            }
            catch
            {
                await transaction.RollbackAsync();
                return false;
            }
        }
    }
}
