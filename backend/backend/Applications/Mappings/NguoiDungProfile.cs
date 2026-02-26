using AutoMapper;
using backend.DTOs; // <-- Namespace cho NguoiDungDto

namespace backend.Mappings
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            CreateMap<NguoiDung, NguoiDungViewDto>()
                .ForMember(
                    dest => dest.HoTen,
                    opt => opt.MapFrom(src => src.ho_ten)
                )
                .ForMember(
                    dest => dest.SoDienThoai,
                    opt => opt.MapFrom(src => src.so_dien_thoai)
                )
                .ForMember(
                    dest => dest.DiemUyTin,
                    opt => opt.MapFrom(src => src.diem_uy_tin)
                )
                .ForMember(
                    dest => dest.NgayTao,
                    opt => opt.MapFrom(src => src.ngay_tao)
                )
                .ForMember(
                    dest => dest.VaiTro,
                    opt => opt.MapFrom(src => src.vai_tro_id)
                );

            // === MAP 2: TỪ DTO -> ENTITY (Để tạo mới) ===
            CreateMap<NguoiDungDto, NguoiDung>()
                .ForMember(
                    dest => dest.ho_ten,
                    opt => opt.MapFrom(src => src.HoTen)
                )
                .ForMember(
                    dest => dest.so_dien_thoai,
                    opt => opt.MapFrom(src => src.SoDienThoai)
                )
                .ForMember(
                    dest => dest.vai_tro_id, // Map từ VaiTro (Guid) sang vai_tro_id
                    opt => opt.MapFrom(src => src.VaiTroID)
                )
                .ForMember(
                    dest => dest.password_hash, // Bỏ qua mật khẩu
                    opt => opt.Ignore()
                )
                .ForMember(
                    dest => dest.Id, // Bỏ qua Id, để CSDL tự tạo
                    opt => opt.Ignore()
                )
                .ForMember(
                    dest => dest.diem_uy_tin, // Bỏ qua, gán giá trị default
                    opt => opt.Ignore()
                )
                .ForMember(
                    dest => dest.ngay_tao, // Bỏ qua, gán giá trị default
                    opt => opt.Ignore()
                )
                .ForMember(
                    dest => dest.trang_thai, // Bỏ qua, gán giá trị default
                    opt => opt.Ignore()
                );

            // (Thêm các mapping khác của bạn ở đây)
        }
    }
}