using AutoMapper;
using backend.Models;
using DoAnTotNghiep.Data;
using MediatR;

namespace backend.Commands.HopDongBaoTieuCommand
{
    public class CreateContractCommand : IRequest<bool>
    {
        public Guid doanh_nghiep_id { get; set; } // Lấy từ Token
        public Guid spd_id { get; set; }
        public int san_luong { get; set; }
        public decimal gia_de_xuat { get; set; }
        public DateTime ngay_lay_hang { get; set; }
    }
    public class CreateContractCommandHandler : IRequestHandler<CreateContractCommand, bool>
    {
        private readonly AppDbContext _context;
        private readonly IMapper _mapper;
        //private readonly IHttpContextAccessor _httpContextAccessor;

        public CreateContractCommandHandler(AppDbContext context, IMapper mapper)
        {
            _context = context;
            _mapper = mapper;
        }
        public async Task<bool> Handle(CreateContractCommand request, CancellationToken token)
        {
            var sp = await _context.SanPhamDangs.FindAsync(request.spd_id);
            if (sp == null)
                throw new Exception("Sản phẩm không tồn tại");

            var hd = new HopDongBaoTieu
            {
                id = Guid.NewGuid(),
                doanh_nghiep_id = request.doanh_nghiep_id,
                nong_dan_id = sp.User_Id,
                spd_id = request.spd_id,
                san_luong_cam_ket = request.san_luong,
                gia_chot = request.gia_de_xuat,
                ngay_thu_hoach_du_kien = request.ngay_lay_hang,
                trang_thai = "de_nghi"
            };

            _context.HopDongBaoTieus.Add(hd);
            return await _context.SaveChangesAsync(token) > 0;
        }
    }
}
