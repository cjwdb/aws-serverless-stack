using Amazon.DynamoDBv2.DataModel;

namespace Backend.Models;

[DynamoDBTable("Users")]
public class User
{
    [DynamoDBHashKey]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [DynamoDBProperty]
    public string Email { get; set; } = string.Empty;

    [DynamoDBProperty]
    public string PasswordHash { get; set; } = string.Empty;

    [DynamoDBProperty]
    public string FirstName { get; set; } = string.Empty;

    [DynamoDBProperty]
    public string LastName { get; set; } = string.Empty;

    [DynamoDBProperty]
    public bool IsPremium { get; set; } = false;

    [DynamoDBProperty]
    public string? Provider { get; set; }

    [DynamoDBProperty]
    public string? ProviderId { get; set; }

    [DynamoDBProperty]
    public string? StripeCustomerId { get; set; }

    [DynamoDBProperty]
    public string? StripeSubscriptionId { get; set; }

    [DynamoDBProperty]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [DynamoDBProperty]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
