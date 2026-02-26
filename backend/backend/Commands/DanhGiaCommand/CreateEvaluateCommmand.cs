using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.EntityFrameworkCore; // Cần thêm cái này để dùng await, AnyAsync...

namespace backend.Commands.DanhGiaCommand
{
    public record CreateEvaluateCommmand : IRequest<bool>
    {
        public Guid donHangId { get; set; }
        public Guid nguoiDanhGiaID { get; set; }
        //public Guid nguoiBiDanhGiaID { get; set; }
        public int soSao { get; set; }
        public string? binhLuan { get; set; }
    }



    public record CreateEvaluateCommmandHandler : IRequestHandler<CreateEvaluateCommmand, bool>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;

        public CreateEvaluateCommmandHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }

        public async Task<bool> Handle(CreateEvaluateCommmand request, CancellationToken cancellationToken)
        {
            if (request == null)
                throw new ArgumentNullException(nameof(request));

            if (request.soSao < 1 || request.soSao > 5)
            {
                throw new Exception("Số sao phải từ 1 đến 5.");
            }

            //if (request.nguoiDanhGiaID == request.nguoiBiDanhGiaID)
            //{
            //    throw new Exception("Không thể tự đánh giá chính mình.");
            //}

            var donHang = await _context.DonHangs
                .FirstOrDefaultAsync(x => x.Id == request.donHangId, cancellationToken);

            if (donHang == null)
            {
                throw new Exception("Đơn hàng không tồn tại.");
            }

            if (donHang.trang_thai != "hoan_tat")
            {
                throw new Exception("Chỉ có thể đánh giá khi đơn hàng đã hoàn tất.");
            }

            bool isBuyer = donHang.nguoi_mua_id == request.nguoiDanhGiaID;
            bool isSeller = donHang.nguoi_ban_id == request.nguoiDanhGiaID;

            if (!isBuyer && !isSeller)
            {
                throw new Exception("Bạn không có quyền đánh giá đơn hàng này.");
            }

            //if (isBuyer && donHang.nguoi_ban_id != request.nguoiBiDanhGiaID)
            //{
            //    throw new Exception("Người bị đánh giá không khớp với đơn hàng.");
            //}
            //if (isSeller && donHang.nguoi_mua_id != request.nguoiBiDanhGiaID)
            //{
            //    throw new Exception("Người bị đánh giá không khớp với đơn hàng.");
            //}

            bool daDanhGia = await _context.DanhGias.AnyAsync(x =>
                x.don_hang_id == request.donHangId &&
                x.nguoi_danh_gia_id == request.nguoiDanhGiaID,
                cancellationToken);

            if (daDanhGia)
            {
                throw new Exception("Bạn đã đánh giá đơn hàng này rồi.");
            }

            var danhGia = new DanhGia
            {
                Id = Guid.NewGuid(),
                don_hang_id = request.donHangId,
                nguoi_danh_gia_id = request.nguoiDanhGiaID,
                nguoi_bi_danh_gia_id = donHang.nguoi_ban_id,
                so_sao = request.soSao,
                binh_luan = request.binhLuan ?? "",
                ngay_danh_gia = DateTime.UtcNow
            };

            _context.DanhGias.Add(danhGia);

            var result = await _context.SaveChangesAsync(cancellationToken);

            return result > 0;
        }
    }
}