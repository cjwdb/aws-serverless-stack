using Backend.Models;
using Backend.Repositories;

namespace Backend.Services;

public class ArticleService : IArticleService
{
    private readonly IArticleRepository _articleRepository;

    public ArticleService(IArticleRepository articleRepository)
    {
        _articleRepository = articleRepository;
    }

    public async Task<List<ArticleDto>> GetUserArticlesAsync(string userId)
    {
        var articles = await _articleRepository.GetByUserIdAsync(userId);
        return articles.Select(MapToDto).OrderByDescending(a => a.CreatedAt).ToList();
    }

    public async Task<ArticleDto> GetArticleAsync(string id, string userId)
    {
        var article = await _articleRepository.GetByIdAsync(id);
        if (article == null)
        {
            throw new KeyNotFoundException("Article not found");
        }

        if (article.UserId != userId)
        {
            throw new UnauthorizedAccessException("You don't have access to this article");
        }

        return MapToDto(article);
    }

    public async Task<ArticleDto> CreateArticleAsync(string userId, CreateArticleRequest request)
    {
        var article = new Article
        {
            UserId = userId,
            Title = request.Title,
            Summary = request.Summary,
            Content = request.Content
        };

        article = await _articleRepository.CreateAsync(article);
        return MapToDto(article);
    }

    public async Task<ArticleDto> UpdateArticleAsync(string id, string userId, UpdateArticleRequest request)
    {
        var article = await _articleRepository.GetByIdAsync(id);
        if (article == null)
        {
            throw new KeyNotFoundException("Article not found");
        }

        if (article.UserId != userId)
        {
            throw new UnauthorizedAccessException("You don't have access to this article");
        }

        if (request.Title != null) article.Title = request.Title;
        if (request.Summary != null) article.Summary = request.Summary;
        if (request.Content != null) article.Content = request.Content;

        article = await _articleRepository.UpdateAsync(article);
        return MapToDto(article);
    }

    public async Task DeleteArticleAsync(string id, string userId)
    {
        var article = await _articleRepository.GetByIdAsync(id);
        if (article == null)
        {
            throw new KeyNotFoundException("Article not found");
        }

        if (article.UserId != userId)
        {
            throw new UnauthorizedAccessException("You don't have access to this article");
        }

        await _articleRepository.DeleteAsync(id);
    }

    private ArticleDto MapToDto(Article article)
    {
        return new ArticleDto(
            article.Id,
            article.UserId,
            article.Title,
            article.Summary,
            article.Content,
            article.CreatedAt.ToString("o"),
            article.UpdatedAt.ToString("o")
        );
    }
}
