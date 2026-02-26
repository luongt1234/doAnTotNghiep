using AutoMapper;
using backend.DTOs;
using backend.Models;

namespace backend.Applications.Mappings
{
    public class YeuCauDangKiProfile : Profile
    {
        public YeuCauDangKiProfile()
        {
            CreateMap<YeuCauDangKy, YeuCauDangKiDto>();
        }
    }
}
