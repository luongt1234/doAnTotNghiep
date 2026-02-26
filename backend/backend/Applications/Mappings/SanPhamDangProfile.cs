using AutoMapper;
// Thêm using cho Entity và DTO của bạn
// using DoAnTotNghiep.Data;
// using backend.DTOs;

public class SanPhamDangProfile : Profile
{
    public SanPhamDangProfile()
    {
        CreateMap<CreateSanPhamDangCommand, SanPhamDang>();
        CreateMap<UpdateSanPhamDangCommand, SanPhamDang>();

        CreateMap<SanPhamDang, SanPhamDangDto>()
            .ForMember(dest => dest.id, opt => opt.MapFrom(src => src.id.ToString()))

            .ForMember(dest => dest.ten_san_pham, opt => opt.MapFrom(src =>
                src.san_pham_chung != null ? src.san_pham_chung.ten_san_pham : null))

            .ForMember(dest => dest.don_vi_id, opt => opt.MapFrom(src =>
                src.san_pham_chung != null ? src.san_pham_chung.don_vi_id : Guid.Empty))

            .ForMember(dest => dest.loai, opt => opt.MapFrom(src =>
                (src.san_pham_chung != null && src.san_pham_chung.loai_id != null)
                ? src.san_pham_chung.loai_id.ToString() : null))

            .ForMember(dest => dest.nguoi_ban_id, opt => opt.MapFrom(src =>
                src.NguoiDung != null ? src.NguoiDung.Id.ToString() : null))

            .ForMember(dest => dest.ten_nguoi_ban, opt => opt.MapFrom(src =>
                src.NguoiDung != null ? src.NguoiDung.ho_ten : null))

            .ForMember(dest => dest.ten_chat_luong, opt => opt.MapFrom(src =>
                src.ChatLuong != null ? src.ChatLuong.TenHienThi : null))

            .ForMember(dest => dest.ten_don_vi, opt => opt.MapFrom(src =>
                (src.san_pham_chung != null && src.san_pham_chung.DonVi != null)
                ? src.san_pham_chung.DonVi.TenHienThi : null))

            .ForMember(dest => dest.ten_loai, opt => opt.MapFrom(src =>
                (src.san_pham_chung != null && src.san_pham_chung.Loai != null)
                ? src.san_pham_chung.Loai.TenHienThi : null));
    }
}