using Microsoft.AspNetCore.SignalR;
using System.Security.Claims;

namespace backend.Services.Implementations
{
    public class CustomUserIdProvider : IUserIdProvider
    {
        public string? GetUserId(HubConnectionContext connection)
        {
            var id = connection.User?.FindFirst("id")?.Value;
            if (string.IsNullOrEmpty(id))
            {
                id = connection.User?.FindFirst("Id")?.Value;
            }
            if (string.IsNullOrEmpty(id))
            {
                id = connection.User?.FindFirst("sub")?.Value; // JWT chuẩn thường dùng sub
            }

            if (string.IsNullOrEmpty(id))
            {
                id = connection.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            }

            return id;
        }
    }
}
