using Backend.Repositories;
using Stripe;
using Stripe.Checkout;

namespace Backend.Services;

public class PaymentService : IPaymentService
{
    private readonly IUserRepository _userRepository;
    private readonly string _stripeSecretKey;
    private readonly string _stripeWebhookSecret;
    private readonly string _frontendUrl;

    public PaymentService(IUserRepository userRepository)
    {
        _userRepository = userRepository;
        _stripeSecretKey = Environment.GetEnvironmentVariable("STRIPE_SECRET_KEY")
            ?? throw new InvalidOperationException("STRIPE_SECRET_KEY not configured");
        _stripeWebhookSecret = Environment.GetEnvironmentVariable("STRIPE_WEBHOOK_SECRET") ?? "";
        _frontendUrl = Environment.GetEnvironmentVariable("FRONTEND_URL") ?? "http://localhost:3000";

        StripeConfiguration.ApiKey = _stripeSecretKey;
    }

    public async Task<string> CreateCheckoutSessionAsync(string userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            throw new KeyNotFoundException("User not found");
        }

        var options = new SessionCreateOptions
        {
            Customer = user.StripeCustomerId,
            CustomerEmail = string.IsNullOrEmpty(user.StripeCustomerId) ? user.Email : null,
            PaymentMethodTypes = new List<string> { "card" },
            LineItems = new List<SessionLineItemOptions>
            {
                new SessionLineItemOptions
                {
                    PriceData = new SessionLineItemPriceDataOptions
                    {
                        UnitAmount = 2900, // $29.00
                        Currency = "usd",
                        ProductData = new SessionLineItemPriceDataProductDataOptions
                        {
                            Name = "Premium Plan",
                            Description = "Access to all premium features"
                        },
                        Recurring = new SessionLineItemPriceDataRecurringOptions
                        {
                            Interval = "month"
                        }
                    },
                    Quantity = 1
                }
            },
            Mode = "subscription",
            SuccessUrl = $"{_frontendUrl}/articles?session_id={{CHECKOUT_SESSION_ID}}",
            CancelUrl = $"{_frontendUrl}/premium",
            ClientReferenceId = userId,
            Metadata = new Dictionary<string, string>
            {
                { "userId", userId }
            }
        };

        var service = new SessionService();
        var session = await service.CreateAsync(options);

        return session.Id;
    }

    public async Task<bool> VerifySubscriptionAsync(string userId)
    {
        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            return false;
        }

        if (user.IsPremium && !string.IsNullOrEmpty(user.StripeSubscriptionId))
        {
            try
            {
                var service = new SubscriptionService();
                var subscription = await service.GetAsync(user.StripeSubscriptionId);
                return subscription.Status == "active";
            }
            catch
            {
                return false;
            }
        }

        return false;
    }

    public async Task HandleWebhookAsync(string payload, string signature)
    {
        try
        {
            var stripeEvent = EventUtility.ConstructEvent(
                payload,
                signature,
                _stripeWebhookSecret
            );

            switch (stripeEvent.Type)
            {
                case Events.CheckoutSessionCompleted:
                    var session = stripeEvent.Data.Object as Session;
                    if (session != null)
                    {
                        await HandleCheckoutSessionCompletedAsync(session);
                    }
                    break;

                case Events.CustomerSubscriptionUpdated:
                case Events.CustomerSubscriptionDeleted:
                    var subscription = stripeEvent.Data.Object as Subscription;
                    if (subscription != null)
                    {
                        await HandleSubscriptionUpdatedAsync(subscription);
                    }
                    break;
            }
        }
        catch (Exception ex)
        {
            throw new InvalidOperationException($"Webhook error: {ex.Message}");
        }
    }

    private async Task HandleCheckoutSessionCompletedAsync(Session session)
    {
        var userId = session.Metadata?["userId"];
        if (string.IsNullOrEmpty(userId))
        {
            return;
        }

        var user = await _userRepository.GetByIdAsync(userId);
        if (user == null)
        {
            return;
        }

        user.StripeCustomerId = session.CustomerId;
        user.StripeSubscriptionId = session.SubscriptionId;
        user.IsPremium = true;

        await _userRepository.UpdateAsync(user);
    }

    private async Task HandleSubscriptionUpdatedAsync(Subscription subscription)
    {
        var service = new SubscriptionService();
        var fullSubscription = await service.GetAsync(subscription.Id);

        // Find user by subscription ID
        // Note: This is inefficient - in production, you'd want a GSI on StripeSubscriptionId
        // For now, we'll just update if we have the customer ID

        var customerId = fullSubscription.CustomerId;
        // You would need to implement a method to find user by stripe customer ID
        // This is a simplified version
    }
}
