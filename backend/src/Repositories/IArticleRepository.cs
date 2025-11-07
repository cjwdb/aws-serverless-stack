using Backend.Models;

namespace Backend.Repositories;

public interface IArticleRepository
{
    Task<Article?> GetByIdAsync(string id);
    Task<List<Article>> GetByUserIdAsync(string userId);
    Task<Article> CreateAsync(Article article);
    Task<Article> UpdateAsync(Article article);
    Task DeleteAsync(string id);
}
