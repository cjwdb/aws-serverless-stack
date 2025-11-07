using Amazon.DynamoDBv2;
using Amazon.DynamoDBv2.DataModel;
using Amazon.DynamoDBv2.DocumentModel;
using Backend.Models;

namespace Backend.Repositories;

public class ArticleRepository : IArticleRepository
{
    private readonly DynamoDBContext _context;

    public ArticleRepository(IAmazonDynamoDB dynamoDbClient)
    {
        _context = new DynamoDBContext(dynamoDbClient);
    }

    public async Task<Article?> GetByIdAsync(string id)
    {
        return await _context.LoadAsync<Article>(id);
    }

    public async Task<List<Article>> GetByUserIdAsync(string userId)
    {
        var config = new DynamoDBOperationConfig
        {
            IndexName = "UserIdIndex",
            QueryFilter = new List<ScanCondition>
            {
                new ScanCondition("UserId", ScanOperator.Equal, userId)
            }
        };

        var search = _context.ScanAsync<Article>(new[] { config });
        return await search.GetRemainingAsync();
    }

    public async Task<Article> CreateAsync(Article article)
    {
        article.CreatedAt = DateTime.UtcNow;
        article.UpdatedAt = DateTime.UtcNow;
        await _context.SaveAsync(article);
        return article;
    }

    public async Task<Article> UpdateAsync(Article article)
    {
        article.UpdatedAt = DateTime.UtcNow;
        await _context.SaveAsync(article);
        return article;
    }

    public async Task DeleteAsync(string id)
    {
        await _context.DeleteAsync<Article>(id);
    }
}
