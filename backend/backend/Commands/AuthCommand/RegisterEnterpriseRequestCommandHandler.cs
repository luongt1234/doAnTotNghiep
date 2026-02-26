using backend.Models;
using backend.Services.Interfaces;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.ComponentModel.DataAnnotations;

namespace backend.Commands.AuthCommand
{
    public class RegisterEnterpriseRequestCommand : IRequest<bool>
    {
        [Required]
        [FromForm(Name = "ten_doanh_nghiep")]
        public string ten_doanh_nghiep { get; set; }

        [Required]
        [FromForm(Name = "ma_so_thue")]
        public string ma_so_thue { get; set; }

        [Required]
        [FromForm(Name = "nguoi_dai_dien")]
        public string nguoi_dai_dien { get; set; }

        [Required]
        [EmailAddress]
        [FromForm(Name = "email_lien_he")]
        public string email_lien_he { get; set; }

        [Required]
        [FromForm(Name = "so_dien_thoai")]
        public string so_dien_thoai { get; set; }

        [Required]
        [FromForm(Name = "dia_chi_tru_so")]
        public string dia_chi_tru_so { get; set; }

        // Nhận file trực tiếp (Key là 'file' giống bên React append vào FormData)
        [FromForm(Name = "file")]
        public IFormFile? file { get; set; }
    }
    public class RegisterEnterpriseRequestCommandHandler : IRequestHandler<RegisterEnterpriseRequestCommand, bool>
    {
        private readonly AppDbContext _context;
        private readonly IFileStorageService _fileStorageService; // Inject service lưu file

        public RegisterEnterpriseRequestCommandHandler(AppDbContext context, IFileStorageService fileStorageService)
        {
            _context = context;
            _fileStorageService = fileStorageService;
        }

        public async Task<bool> Handle(RegisterEnterpriseRequestCommand request, CancellationToken cancellationToken)
        {
            // 1. Validate trùng lặp
            var existingRequest = await _context.YeuCauDangKys
                .FirstOrDefaultAsync(x =>
                    (x.ma_so_thue == request.ma_so_thue || x.email_lien_he == request.email_lien_he)
                    && x.trang_thai == "cho_duyet",
                    cancellationToken);

            if (existingRequest != null)
            {
                throw new Exception("Mã số thuế hoặc Email này đang có hồ sơ chờ duyệt.");
            }

            // 2. Xử lý lưu file ảnh (Giấy phép kinh doanh)
            string fileUrl = "";
            if (request.file != null)
            {
                try
                {
                    // Lưu vào thư mục 'wwwroot/uploads/licenses'
                    // Hàm SaveFileAsync sẽ trả về đường dẫn tương đối (vd: /uploads/licenses/abc.jpg)
                    fileUrl = await _fileStorageService.SaveFileAsync(request.file, "licenses");
                }
                catch (Exception ex)
                {
                    throw new ApplicationException($"Lỗi khi lưu giấy phép kinh doanh: {ex.Message}");
                }
            }

            // 3. Map sang Entity
            var yeuCauMoi = new YeuCauDangKy
            {
                id = Guid.NewGuid(),
                ten_doanh_nghiep = request.ten_doanh_nghiep,
                ma_so_thue = request.ma_so_thue,
                nguoi_dai_dien = request.nguoi_dai_dien,
                email_lien_he = request.email_lien_he,
                so_dien_thoai = request.so_dien_thoai,
                dia_chi_tru_so = request.dia_chi_tru_so,

                // Lưu đường dẫn file vừa upload được
                giay_phep_kinh_doanh_url = fileUrl,

                trang_thai = "cho_duyet",
                ngay_tao = DateTime.UtcNow // Nên dùng UTC chuẩn, FE tự convert múi giờ hiển thị
            };

            // 4. Lưu vào Database
            _context.YeuCauDangKys.Add(yeuCauMoi);
            var result = await _context.SaveChangesAsync(cancellationToken);

            return result > 0;
        }
    }
}
