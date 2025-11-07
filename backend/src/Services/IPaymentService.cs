namespace Backend.Services;

public interface IPaymentService
{
    Task<string> CreateCheckoutSessionAsync(string userId);
    Task<bool> VerifySubscriptionAsync(string userId);
    Task HandleWebhookAsync(string payload, string signature);
}
