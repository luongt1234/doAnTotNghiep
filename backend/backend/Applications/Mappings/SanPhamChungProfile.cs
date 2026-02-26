using AutoMapper;

public class SanPhamChungProfile : Profile
{
    public SanPhamChungProfile()
    {
        // Tên thuộc tính đã giống hệt nhau, AutoMapper sẽ tự động ánh xạ
        CreateMap<SanPhamChung, SanPhamChungDto>().MaxDepth(1);
        CreateMap<CreateSanPhamChungCommand, SanPhamChung>();
        CreateMap<UpdateSanPhamChungCommand, SanPhamChung>();
    }
}