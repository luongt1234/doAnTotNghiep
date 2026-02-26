using AutoMapper;
using backend.DTOs;

namespace DoAnTotNghiep.Application.Mapping
{
    public class MappingProfile : Profile
    {
        public MappingProfile()
        {
            // Map từ Entity -> DTO
            CreateMap<DanhMuc, DanhMucDto>();

            CreateMap<DanhMucDto, DanhMuc>();
        }
    }
}