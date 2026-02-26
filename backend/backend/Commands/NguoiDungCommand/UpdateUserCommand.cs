using AutoMapper;
using DoAnTotNghiep.Data;
using MediatR;
using Microsoft.AspNetCore.Identity;

public class UpdateUserCommand : IRequest<NguoiDungViewDto>
{
    public Guid id { get; set; }
    public string ho_ten { get; set; }
    public string? so_dien_thoai { get; set; }
    public string? dia_chi { get; set; }
    public string? anh_dai_dien_url { get; set; }
    public string? thong_tin_ngan_hang { get; set; }
    public string? password { get; set; }
}

public class UpdateProfileCommandHandler : IRequestHandler<UpdateUserCommand, NguoiDungViewDto>
{
    private readonly AppDbContext _context;
    private readonly IMapper _mapper;

    public UpdateProfileCommandHandler(AppDbContext context, IMapper mapper)
    {
        _context = context;
        _mapper = mapper;
    }

    public async Task<NguoiDungViewDto> Handle(UpdateUserCommand request, CancellationToken cancellationToken)
    {
        var user = await _context.NguoiDungs.FindAsync(new object[] { request.id }, cancellationToken);
        if (user == null)
            throw new Exception("Không tìm thấy người dùng.");

        // Map dữ liệu từ request sang entity (trừ password)
        _mapper.Map(request, user);

        // Nếu có thay đổi mật khẩu thì hash lại
        if (!string.IsNullOrEmpty(request.password))
        {
            var passwordHasher = new PasswordHasher<string>();
            user.password_hash = passwordHasher.HashPassword(null, request.password);
        }

        _context.NguoiDungs.Update(user);
        await _context.SaveChangesAsync(cancellationToken);

        return _mapper.Map<NguoiDungViewDto>(user);
    }
}
