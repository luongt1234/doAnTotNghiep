using AutoMapper;
using backend.DTOs;

namespace backend.Applications.Mappings
{
    public class NhatKySanPhamProfile : Profile
    {
        public NhatKySanPhamProfile()
        {
            CreateMap<NhatKySanPham, NhatKySanPhamDto>()
                .ForMember(
                    dest => dest.nguoi_thuc_hien_ho_ten,
                    opt => opt.MapFrom(src => src.NguoiDung.ho_ten)
                )

                .ForMember(
                    dest => dest.hinh_anh,
                    opt => opt.MapFrom(src => src.hinh_anh)
                );
        }
    }
}
