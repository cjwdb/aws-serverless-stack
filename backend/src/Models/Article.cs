using Amazon.DynamoDBv2.DataModel;

namespace Backend.Models;

[DynamoDBTable("Articles")]
public class Article
{
    [DynamoDBHashKey]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [DynamoDBProperty]
    public string UserId { get; set; } = string.Empty;

    [DynamoDBProperty]
    public string Title { get; set; } = string.Empty;

    [DynamoDBProperty]
    public string Summary { get; set; } = string.Empty;

    [DynamoDBProperty]
    public string Content { get; set; } = string.Empty;

    [DynamoDBProperty]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [DynamoDBProperty]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
