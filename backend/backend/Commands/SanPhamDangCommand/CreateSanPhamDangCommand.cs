using AutoMapper;
using backend.Services.Interfaces;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

public class CreateSanPhamDangCommand : IRequest<Guid>
{
    [FromForm(Name = "spc_id")]
    public Guid spc_id { get; set; }

    [FromForm(Name = "gia")]
    public decimal Gia { get; set; }

    [FromForm(Name = "so_luong")]
    public int so_luong { get; set; }

    [FromForm(Name = "tinh_trang")]
    public string tinh_trang { get; set; } = "con_hang";

    [FromForm(Name = "hinh_anh")]
    public IFormFile hinh_anh { get; set; }

    [FromForm(Name = "mo_ta")]
    public string? mo_ta { get; set; }
    [FromForm(Name = "ten_san_pham")]
    public string ten_san_pham { get; set; }
    public Guid user_id { get; set; }
    public Guid chat_luong_id { get; set; }

    public DateTime ngay_dang { get; set; } = DateTime.UtcNow.AddHours(7);
    public DateTime ngay_tao { get; set; } = DateTime.UtcNow.AddHours(7);
    //public Guid? chat_luong { get; set; }
}

public class CreateSanPhamDangCommandHandler : IRequestHandler<CreateSanPhamDangCommand, Guid>
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;
    private readonly IMediator _mediator;
    private readonly IFileStorageService _fileStorageService;
    public CreateSanPhamDangCommandHandler(AppDbContext context, IMapper mapper, IMediator mediator, IFileStorageService fileStorageService)
    {
        _context = context;
        _mapper = mapper;
        _mediator = mediator;
        _fileStorageService = fileStorageService;
    }

    public async Task<Guid> Handle(CreateSanPhamDangCommand request, CancellationToken cancellationToken)
    {
        string hinhAnhPath = "";
        try
        {
            // Lưu ảnh vào thư mục 'wwwroot/uploads/products'
            hinhAnhPath = await _fileStorageService.SaveFileAsync(request.hinh_anh, "products");
        }
        catch (Exception ex)
        {
            throw new ApplicationException($"Lỗi khi lưu hình ảnh: {ex.Message}");
        }

        bool spcExists = await _context.SanPhamChungs
            .AnyAsync(x => x.Id.ToString() == request.spc_id.ToString(), cancellationToken); // So sánh Guid an toàn

        if (!spcExists)
            throw new ArgumentException("Mã chuyên mục sản phẩm không tồn tại.");

        // --- 3. Map và Lưu Sản phẩm ---
        var sanPhamDang = _mapper.Map<SanPhamDang>(request);

        sanPhamDang.id = Guid.NewGuid();
        sanPhamDang.tinh_trang = "con_hang";
        sanPhamDang.ngay_dang = DateTime.UtcNow.AddHours(7);
        sanPhamDang.ngay_tao = DateTime.UtcNow.AddHours(7);
        sanPhamDang.hinh_anh = hinhAnhPath;
        //sanPhamDang.ten_san_pham = request.

        _context.SanPhamDangs.Add(sanPhamDang);
        await _context.SaveChangesAsync(cancellationToken);

        return sanPhamDang.id;
    }
}
