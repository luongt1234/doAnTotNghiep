namespace backend.Services.Interfaces
{
    public interface IChatService
    {
        Task GuiTinNhanRealtimeAsync(string userIdNguoiNhan, object noiDungTinNhan);
    }
}
