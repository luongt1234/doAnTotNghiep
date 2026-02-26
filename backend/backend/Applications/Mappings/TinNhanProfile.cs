using AutoMapper;
using backend.DTOs;

namespace backend.Applications.Mappings
{
    public class TinNhanProfile : Profile
    {
        public TinNhanProfile()
        {
            CreateMap<TinNhan, TinNhanDto>()
                // Giả sử navigation property trong Entity tên là "nguoi_gui" và có trường "ho_ten"
                .ForMember(dest => dest.ten_nguoi_gui, opt => opt.MapFrom(src => src.NguoiGui.ho_ten))
                .ForMember(dest => dest.ten_nguoi_nhan, opt => opt.MapFrom(src => src.NguoiNhan.ho_ten));
        }
    }
}
