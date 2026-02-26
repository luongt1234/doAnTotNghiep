using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace backend.Commands.AuthCommand
{
    public class ApproveEnterpriseCommand : IRequest<bool>
    {
        public Guid request_id { get; set; }
        public bool is_approved { get; set; } // true = duyệt, false = từ chối
        public string? ly_do_tu_choi { get; set; }
    }
    public record ApproveEnterpriseCommandHandler : IRequestHandler<ApproveEnterpriseCommand, bool>
    {
        private readonly AppDbContext _context;

        public ApproveEnterpriseCommandHandler(AppDbContext context)
        {
            _context = context;
        }

        public async Task<bool> Handle(ApproveEnterpriseCommand request, CancellationToken cancellationToken)
        {
            var yeuCau = await _context.YeuCauDangKys.FirstOrDefaultAsync(x => x.id == request.request_id, cancellationToken);
            if (yeuCau == null)
                throw new Exception("Yêu cầu không tồn tại");

            if (request.is_approved)
            {
                var passwordHasher = new PasswordHasher<string>();
                var passwordHash = passwordHasher.HashPassword(null, "Aa@123456");
                // 1. Tạo User mới
                var newUser = new NguoiDung
                {
                    Id = Guid.NewGuid(),
                    Username = yeuCau.email_lien_he,
                    Email = yeuCau.email_lien_he,
                    ho_ten = yeuCau.ten_doanh_nghiep,
                    so_dien_thoai = yeuCau.so_dien_thoai,
                    dia_chi = yeuCau.dia_chi_tru_so,
                    password_hash = passwordHash,
                    vai_tro_id = Guid.Parse("e64c6c78-ae93-11f0-b24d-047c163270ca"),
                    diem_uy_tin = 100,
                    trang_thai = true,
                    ngay_tao = DateTime.UtcNow
                };

                _context.NguoiDungs.Add(newUser);
                yeuCau.trang_thai = "da_duyet";
            }
            else
            {
                yeuCau.trang_thai = "tu_choi";
            }

            yeuCau.ngay_duyet = DateTime.UtcNow;
            return await _context.SaveChangesAsync(cancellationToken) > 0;
        }
    }
}
