using Amazon.DynamoDBv2;
using Amazon.DynamoDBv2.DataModel;
using Amazon.DynamoDBv2.DocumentModel;
using Backend.Models;

namespace Backend.Repositories;

public class UserRepository : IUserRepository
{
    private readonly DynamoDBContext _context;

    public UserRepository(IAmazonDynamoDB dynamoDbClient)
    {
        _context = new DynamoDBContext(dynamoDbClient);
    }

    public async Task<User?> GetByIdAsync(string id)
    {
        return await _context.LoadAsync<User>(id);
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        var config = new DynamoDBOperationConfig
        {
            IndexName = "EmailIndex",
            QueryFilter = new List<ScanCondition>
            {
                new ScanCondition("Email", ScanOperator.Equal, email)
            }
        };

        var search = _context.ScanAsync<User>(new[] { config });
        var users = await search.GetRemainingAsync();
        return users.FirstOrDefault();
    }

    public async Task<User?> GetByProviderIdAsync(string provider, string providerId)
    {
        var config = new DynamoDBOperationConfig
        {
            QueryFilter = new List<ScanCondition>
            {
                new ScanCondition("Provider", ScanOperator.Equal, provider),
                new ScanCondition("ProviderId", ScanOperator.Equal, providerId)
            }
        };

        var search = _context.ScanAsync<User>(new[] { config });
        var users = await search.GetRemainingAsync();
        return users.FirstOrDefault();
    }

    public async Task<User> CreateAsync(User user)
    {
        user.CreatedAt = DateTime.UtcNow;
        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveAsync(user);
        return user;
    }

    public async Task<User> UpdateAsync(User user)
    {
        user.UpdatedAt = DateTime.UtcNow;
        await _context.SaveAsync(user);
        return user;
    }

    public async Task DeleteAsync(string id)
    {
        await _context.DeleteAsync<User>(id);
    }
}
