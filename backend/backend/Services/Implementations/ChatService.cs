using backend.Hubs;
using backend.Services.Interfaces;
using Microsoft.AspNetCore.SignalR;

namespace backend.Services.Implementations
{
    public class ChatService : IChatService
    {
        private readonly IHubContext<ChatHub> _hubContext;

        public ChatService(IHubContext<ChatHub> hubContext)
        {
            _hubContext = hubContext;
        }

        public async Task GuiTinNhanRealtimeAsync(string userIdNguoiNhan, object noiDungTinNhan)
        {
            await _hubContext.Clients.User(userIdNguoiNhan)
                .SendAsync("ReceiveMessage", noiDungTinNhan);
        }
    }
}
