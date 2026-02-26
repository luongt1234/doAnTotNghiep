using AutoMapper;

namespace backend.DTOs
{
    public class SignupResultDto
    {
        public Guid? UserId { get; set; }
        public string? Username { get; set; }
        public string? HoVaTen { get; set; }
        public string Email { get; set; }
        public string? SoDienThoai { get; set; }
        public DanhMuc VaiTro { get; set; }
        public string? Token { get; set; }
        public string? Message { get; set; }
        public DanhMuc danhMuc { get; set; }

    }

    public class SignUpProfile : Profile
    {
        public SignUpProfile()
        {
            CreateMap<DanhMuc, SignupResultDto>()
                .ForMember(x => x.danhMuc, otp => otp.MapFrom(z => z.NguoiDungs.Where(x => x.vai_tro_id == z.Id)));
        }
    }
}
