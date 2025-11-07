namespace Backend.Models;

public record RegisterRequest(string Email, string Password, string FirstName, string LastName);

public record LoginRequest(string Email, string Password);

public record AuthResponse(UserDto User, string Token);

public record UserDto(
    string Id,
    string Email,
    string FirstName,
    string LastName,
    bool IsPremium,
    string? Provider,
    string CreatedAt
);

public record ArticleDto(
    string Id,
    string UserId,
    string Title,
    string Summary,
    string Content,
    string CreatedAt,
    string UpdatedAt
);

public record CreateArticleRequest(string Title, string Summary, string Content);

public record UpdateArticleRequest(string? Title, string? Summary, string? Content);

public record ContactRequest(
    string FirstName,
    string LastName,
    string Organisation,
    string Email,
    string Message
);

public record OAuthTokenRequest(string Token);

public record OAuthCodeRequest(string Code);

public record ApiResponse<T>(bool Success, T? Data, string? Message);
