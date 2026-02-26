namespace backend.Services.Interfaces
{
    public interface IJwtTokenService
    {
        string GenerateToken(string userId, string role);
        bool ValidateToken(string token);
    }
}
