using Backend.Models;

namespace Backend.Services;

public interface IArticleService
{
    Task<List<ArticleDto>> GetUserArticlesAsync(string userId);
    Task<ArticleDto> GetArticleAsync(string id, string userId);
    Task<ArticleDto> CreateArticleAsync(string userId, CreateArticleRequest request);
    Task<ArticleDto> UpdateArticleAsync(string id, string userId, UpdateArticleRequest request);
    Task DeleteArticleAsync(string id, string userId);
}
