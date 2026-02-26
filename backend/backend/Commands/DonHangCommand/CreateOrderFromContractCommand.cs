using AutoMapper;
using backend.Models;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore;

namespace backend.Commands.DonHangCommand
{
    public class CreateOrderFromContractCommand : IRequest<Guid> // Trả về OrderID mới
    {
        public Guid order_id { get; set; }
        public Guid nong_dan_id { get; set; } // Để verify quyền
        public Guid doanh_nghiep_id { get; set; }
        public DateTime ngay_nhan_hang { get; set; }
    }
    public class CreateOrderFromContractCommandHandler : IRequestHandler<CreateOrderFromContractCommand, Guid>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;
        public CreateOrderFromContractCommandHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }
        public async Task<Guid> Handle(CreateOrderFromContractCommand request, CancellationToken cancellationToken)
        {
            // 1. Lấy hợp đồng
            var donHang = await _context.DonHangs.Include(x => x.ChiTietDonHangs).FirstOrDefaultAsync(x => x.Id == request.order_id, cancellationToken);
            if (donHang == null)
                throw new Exception("Đơn hàng không tồn tại");

            donHang.trang_thai = "hoan_tat";

            var hopDong = new HopDongBaoTieu
            {
                id = Guid.NewGuid(),
                nong_dan_id = request.nong_dan_id,
                doanh_nghiep_id = request.doanh_nghiep_id,
                spd_id = donHang.ChiTietDonHangs
                    .Select(x => x.spd_id)
                    .FirstOrDefault(),
                san_luong_cam_ket = donHang.ChiTietDonHangs
                    .Select(x => x.so_luong)
                    .FirstOrDefault(),
                gia_chot = donHang.tong_tien,
                ngay_thu_hoach_du_kien = donHang.ngay_tao,
                trang_thai = "hoan_thanh",
                ngay_tao = DateTime.UtcNow
            };

            using var transaction = _context.Database.BeginTransaction();
            try
            {
                _context.DonHangs.Update(donHang);
                await _context.HopDongBaoTieus.AddAsync(hopDong);

                await _context.SaveChangesAsync(cancellationToken);
                await transaction.CommitAsync(cancellationToken);

                return donHang.Id;
            }
            catch
            {
                await transaction.RollbackAsync(cancellationToken);
                throw;
            }
        }
    }
}