using backend.DTOs;

namespace backend.Services.Interfaces
{
    public interface IUserService
    {
        Task<SignupResultDto> GetUserByIdentifierAsync(string identifier);
    }
}
