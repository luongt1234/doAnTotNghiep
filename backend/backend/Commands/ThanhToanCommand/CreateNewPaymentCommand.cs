using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;

namespace backend.Commands.ThanhToanCommand
{
    public class CreateNewPaymentCommand : IRequest<Guid>
    {
        public Guid DonHangId { get; set; }
        public string PhuongThuc { get; set; } // "COD", "chuyen_khoan" 
        public decimal SoTien { get; set; }
    }

    public class CreateNewPaymentCommandHandler : IRequestHandler<CreateNewPaymentCommand, Guid>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public CreateNewPaymentCommandHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<Guid> Handle(CreateNewPaymentCommand request, CancellationToken cancellationToken)
        {
            var donHang = await _context.DonHangs.FindAsync(request.DonHangId);
            if (donHang == null)
            {
                throw new Exception("Đơn hàng không tồn tại.");
            }

            var entity = new ThanhToan
            {
                Id = Guid.NewGuid(),
                don_hang_id = request.DonHangId,
                phuong_thuc = request.PhuongThuc,
                so_tien = request.SoTien,
                ngay_thanh_toan = DateTime.UtcNow,
                trang_thai = "cho"
            };

            _context.ThanhToans.Add(entity);
            await _context.SaveChangesAsync(cancellationToken);

            return entity.Id;
        }
    }
}