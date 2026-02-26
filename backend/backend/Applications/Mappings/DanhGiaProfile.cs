using AutoMapper;
using backend.DTOs;

namespace backend.Applications.Mappings
{
    public class DanhGiaProfile : Profile
    {
        public DanhGiaProfile()
        {
            CreateMap<DanhGia, DanhGiaDto>()
                // 1. Các trường cơ bản (id, don_hang_id, so_sao...) -> AutoMapper TỰ ĐỘNG MAP vì trùng tên.
                // Không cần viết .ForMember cho chúng nữa.

                // 2. FLATTENING: Lấy thông tin chi tiết từ bảng NguoiDung

                // --- Người đánh giá ---
                .ForMember(dest => dest.ten_nguoi_danh_gia,
                           opt => opt.MapFrom(src => src.NguoiDanhGia != null ? src.NguoiDanhGia.ho_ten : null))

                //.ForMember(dest => dest.anh_dai_dien_nguoi_danh_gia,
                //           opt => opt.MapFrom(src => src.NguoiDanhGia != null ? src.NguoiDanhGia. : null))

                // --- Người bị đánh giá ---
                .ForMember(dest => dest.ten_nguoi_bi_danh_gia,
                           opt => opt.MapFrom(src => src.NguoiBiDanhGia != null ? src.NguoiBiDanhGia.ho_ten : null));
        }
    }
}
