using AutoMapper;

namespace backend.Applications.Mappings
{
    public class DonHangProfile : Profile
    {
        public DonHangProfile()
        {
            CreateMap<DonHang, DonHangDto>()
                .ForMember(dest => dest.TenNguoiMua, opt => opt.MapFrom(src => src.nguoi_mua.ho_ten))
                .ForMember(dest => dest.TenNguoiBan, opt => opt.MapFrom(src => src.nguoi_ban.ho_ten))
                .ForMember(dest => dest.TenTrangThai, opt => opt.Ignore())
                .ForMember(dest => dest.TenPhuongThucNhanHang, opt => opt.Ignore())
                .ForMember(dest => dest.ThanhToan, opt => opt.MapFrom(src => src.ThanhToans ?? new List<ThanhToan>()))
                .ForMember(dest => dest.phuong_thuc, opt => opt.MapFrom(src =>
                        src.ThanhToans != null && src.ThanhToans.Any()
                        ? src.ThanhToans.OrderByDescending(t => t.ngay_thanh_toan).First().phuong_thuc
                        : "Chưa thanh toán"))
                .ForMember(dest => dest.is_dat_hang, opt => opt.MapFrom(src => src.is_dat_hang))
                .ForMember(dest => dest.ChiTietDonHangs,
                           opt => opt.MapFrom(src => src.ChiTietDonHangs ?? new List<ChiTietDonHang>()));
        }
    }
}
