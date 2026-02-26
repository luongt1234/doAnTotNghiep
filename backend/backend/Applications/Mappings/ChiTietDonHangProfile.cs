using AutoMapper;

namespace backend.Applications.Mappings
{
    public class ChiTietDonHangProfile : Profile
    {
        public ChiTietDonHangProfile()
        {
            CreateMap<ChiTietDonHang, ChiTietDonHangDto>()
            .ForMember(dest => dest.hinh_anh,
                       opt => opt.MapFrom(src => src.SanPhamDang.hinh_anh))
            .ForMember(dest => dest.ten_san_pham,
                       opt => opt.MapFrom(src => src.SanPhamDang.san_pham_chung.ten_san_pham))
            .ForMember(dest => dest.don_vi_id,
                       opt => opt.MapFrom(src => src.SanPhamDang.san_pham_chung.don_vi_id));
        }
    }
}
