using Backend.Models;

namespace Backend.Services;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(string email, string password, string firstName, string lastName);
    Task<AuthResponse> LoginAsync(string email, string password);
    Task<AuthResponse> LoginWithGoogleAsync(string token);
    Task<AuthResponse> LoginWithGithubAsync(string code);
    Task<User?> GetUserFromTokenAsync(string token);
    string GenerateToken(User user);
}
