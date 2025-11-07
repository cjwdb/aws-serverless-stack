using System.Text.Json;
using Amazon.DynamoDBv2;
using Amazon.Lambda.APIGatewayEvents;
using Amazon.Lambda.Core;
using Amazon.SimpleEmail;
using Backend.Models;
using Backend.Repositories;
using Backend.Services;

[assembly: LambdaSerializer(typeof(Amazon.Lambda.Serialization.SystemTextJson.DefaultLambdaJsonSerializer))]

namespace Backend.Functions;

public class Function
{
    private readonly IAuthService _authService;
    private readonly IArticleService _articleService;
    private readonly IPaymentService _paymentService;
    private readonly IEmailService _emailService;

    public Function()
    {
        var dynamoDbClient = new AmazonDynamoDBClient();
        var sesClient = new AmazonSimpleEmailServiceClient();

        var userRepository = new UserRepository(dynamoDbClient);
        var articleRepository = new ArticleRepository(dynamoDbClient);

        _authService = new AuthService(userRepository);
        _articleService = new ArticleService(articleRepository);
        _paymentService = new PaymentService(userRepository);
        _emailService = new EmailService(sesClient);
    }

    public async Task<APIGatewayProxyResponse> FunctionHandler(
        APIGatewayProxyRequest request,
        ILambdaContext context)
    {
        try
        {
            context.Logger.LogInformation($"Processing request: {request.HttpMethod} {request.Path}");

            var response = await RouteRequest(request, context);

            // Add CORS headers
            response.Headers ??= new Dictionary<string, string>();
            response.Headers["Access-Control-Allow-Origin"] = "*";
            response.Headers["Access-Control-Allow-Headers"] = "Content-Type,Authorization";
            response.Headers["Access-Control-Allow-Methods"] = "GET,POST,PUT,DELETE,OPTIONS";

            return response;
        }
        catch (UnauthorizedAccessException ex)
        {
            context.Logger.LogError($"Unauthorized: {ex.Message}");
            return CreateResponse(401, new { message = ex.Message });
        }
        catch (KeyNotFoundException ex)
        {
            context.Logger.LogError($"Not found: {ex.Message}");
            return CreateResponse(404, new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            context.Logger.LogError($"Bad request: {ex.Message}");
            return CreateResponse(400, new { message = ex.Message });
        }
        catch (Exception ex)
        {
            context.Logger.LogError($"Internal error: {ex.Message}\n{ex.StackTrace}");
            return CreateResponse(500, new { message = "Internal server error" });
        }
    }

    private async Task<APIGatewayProxyResponse> RouteRequest(
        APIGatewayProxyRequest request,
        ILambdaContext context)
    {
        // OPTIONS requests for CORS
        if (request.HttpMethod == "OPTIONS")
        {
            return CreateResponse(200, new { });
        }

        var path = request.Path.ToLower();
        var method = request.HttpMethod.ToUpper();

        // Auth routes
        if (path == "/api/auth/register" && method == "POST")
        {
            return await HandleRegister(request);
        }
        if (path == "/api/auth/login" && method == "POST")
        {
            return await HandleLogin(request);
        }
        if (path == "/api/auth/me" && method == "GET")
        {
            return await HandleGetCurrentUser(request);
        }
        if (path == "/api/auth/google/url" && method == "GET")
        {
            return HandleGetGoogleAuthUrl();
        }
        if (path == "/api/auth/github/url" && method == "GET")
        {
            return HandleGetGithubAuthUrl();
        }
        if (path == "/api/auth/google" && method == "POST")
        {
            return await HandleGoogleAuth(request);
        }
        if (path == "/api/auth/github" && method == "POST")
        {
            return await HandleGithubAuth(request);
        }

        // Article routes (require auth)
        if (path == "/api/articles" && method == "GET")
        {
            return await HandleGetArticles(request);
        }
        if (path == "/api/articles" && method == "POST")
        {
            return await HandleCreateArticle(request);
        }
        if (path.StartsWith("/api/articles/") && method == "GET")
        {
            var id = path.Split('/').Last();
            return await HandleGetArticle(request, id);
        }
        if (path.StartsWith("/api/articles/") && method == "PUT")
        {
            var id = path.Split('/').Last();
            return await HandleUpdateArticle(request, id);
        }
        if (path.StartsWith("/api/articles/") && method == "DELETE")
        {
            var id = path.Split('/').Last();
            return await HandleDeleteArticle(request, id);
        }

        // Payment routes
        if (path == "/api/payments/create-checkout-session" && method == "POST")
        {
            return await HandleCreateCheckoutSession(request);
        }
        if (path == "/api/payments/verify-subscription" && method == "GET")
        {
            return await HandleVerifySubscription(request);
        }
        if (path == "/api/payments/webhook" && method == "POST")
        {
            return await HandleWebhook(request);
        }

        // Contact route
        if (path == "/api/contact" && method == "POST")
        {
            return await HandleContact(request);
        }

        return CreateResponse(404, new { message = "Route not found" });
    }

    // Auth handlers
    private async Task<APIGatewayProxyResponse> HandleRegister(APIGatewayProxyRequest request)
    {
        var data = JsonSerializer.Deserialize<RegisterRequest>(request.Body);
        if (data == null)
        {
            throw new InvalidOperationException("Invalid request body");
        }

        var response = await _authService.RegisterAsync(
            data.Email,
            data.Password,
            data.FirstName,
            data.LastName
        );

        return CreateResponse(201, response);
    }

    private async Task<APIGatewayProxyResponse> HandleLogin(APIGatewayProxyRequest request)
    {
        var data = JsonSerializer.Deserialize<LoginRequest>(request.Body);
        if (data == null)
        {
            throw new InvalidOperationException("Invalid request body");
        }

        var response = await _authService.LoginAsync(data.Email, data.Password);
        return CreateResponse(200, response);
    }

    private async Task<APIGatewayProxyResponse> HandleGetCurrentUser(APIGatewayProxyRequest request)
    {
        var user = await GetAuthenticatedUser(request);
        var userDto = new UserDto(
            user.Id,
            user.Email,
            user.FirstName,
            user.LastName,
            user.IsPremium,
            user.Provider,
            user.CreatedAt.ToString("o")
        );
        return CreateResponse(200, userDto);
    }

    private APIGatewayProxyResponse HandleGetGoogleAuthUrl()
    {
        // Implement Google OAuth URL generation
        var clientId = Environment.GetEnvironmentVariable("GOOGLE_CLIENT_ID");
        var redirectUri = Environment.GetEnvironmentVariable("GOOGLE_REDIRECT_URI");
        var url = $"https://accounts.google.com/o/oauth2/v2/auth?client_id={clientId}&redirect_uri={redirectUri}&response_type=code&scope=email%20profile";
        return CreateResponse(200, new { url });
    }

    private APIGatewayProxyResponse HandleGetGithubAuthUrl()
    {
        // Implement GitHub OAuth URL generation
        var clientId = Environment.GetEnvironmentVariable("GITHUB_CLIENT_ID");
        var redirectUri = Environment.GetEnvironmentVariable("GITHUB_REDIRECT_URI");
        var url = $"https://github.com/login/oauth/authorize?client_id={clientId}&redirect_uri={redirectUri}&scope=user:email";
        return CreateResponse(200, new { url });
    }

    private async Task<APIGatewayProxyResponse> HandleGoogleAuth(APIGatewayProxyRequest request)
    {
        var data = JsonSerializer.Deserialize<OAuthTokenRequest>(request.Body);
        if (data == null)
        {
            throw new InvalidOperationException("Invalid request body");
        }

        var response = await _authService.LoginWithGoogleAsync(data.Token);
        return CreateResponse(200, response);
    }

    private async Task<APIGatewayProxyResponse> HandleGithubAuth(APIGatewayProxyRequest request)
    {
        var data = JsonSerializer.Deserialize<OAuthCodeRequest>(request.Body);
        if (data == null)
        {
            throw new InvalidOperationException("Invalid request body");
        }

        var response = await _authService.LoginWithGithubAsync(data.Code);
        return CreateResponse(200, response);
    }

    // Article handlers
    private async Task<APIGatewayProxyResponse> HandleGetArticles(APIGatewayProxyRequest request)
    {
        var user = await GetAuthenticatedUser(request);
        var articles = await _articleService.GetUserArticlesAsync(user.Id);
        return CreateResponse(200, articles);
    }

    private async Task<APIGatewayProxyResponse> HandleGetArticle(APIGatewayProxyRequest request, string id)
    {
        var user = await GetAuthenticatedUser(request);
        var article = await _articleService.GetArticleAsync(id, user.Id);
        return CreateResponse(200, article);
    }

    private async Task<APIGatewayProxyResponse> HandleCreateArticle(APIGatewayProxyRequest request)
    {
        var user = await GetAuthenticatedUser(request);
        var data = JsonSerializer.Deserialize<CreateArticleRequest>(request.Body);
        if (data == null)
        {
            throw new InvalidOperationException("Invalid request body");
        }

        var article = await _articleService.CreateArticleAsync(user.Id, data);
        return CreateResponse(201, article);
    }

    private async Task<APIGatewayProxyResponse> HandleUpdateArticle(APIGatewayProxyRequest request, string id)
    {
        var user = await GetAuthenticatedUser(request);
        var data = JsonSerializer.Deserialize<UpdateArticleRequest>(request.Body);
        if (data == null)
        {
            throw new InvalidOperationException("Invalid request body");
        }

        var article = await _articleService.UpdateArticleAsync(id, user.Id, data);
        return CreateResponse(200, article);
    }

    private async Task<APIGatewayProxyResponse> HandleDeleteArticle(APIGatewayProxyRequest request, string id)
    {
        var user = await GetAuthenticatedUser(request);
        await _articleService.DeleteArticleAsync(id, user.Id);
        return CreateResponse(200, new { success = true });
    }

    // Payment handlers
    private async Task<APIGatewayProxyResponse> HandleCreateCheckoutSession(APIGatewayProxyRequest request)
    {
        var user = await GetAuthenticatedUser(request);
        var sessionId = await _paymentService.CreateCheckoutSessionAsync(user.Id);
        return CreateResponse(200, new { sessionId });
    }

    private async Task<APIGatewayProxyResponse> HandleVerifySubscription(APIGatewayProxyRequest request)
    {
        var user = await GetAuthenticatedUser(request);
        var isPremium = await _paymentService.VerifySubscriptionAsync(user.Id);
        return CreateResponse(200, new { isPremium });
    }

    private async Task<APIGatewayProxyResponse> HandleWebhook(APIGatewayProxyRequest request)
    {
        var signature = request.Headers.GetValueOrDefault("Stripe-Signature", "");
        await _paymentService.HandleWebhookAsync(request.Body, signature);
        return CreateResponse(200, new { success = true });
    }

    // Contact handler
    private async Task<APIGatewayProxyResponse> HandleContact(APIGatewayProxyRequest request)
    {
        var data = JsonSerializer.Deserialize<ContactRequest>(request.Body);
        if (data == null)
        {
            throw new InvalidOperationException("Invalid request body");
        }

        await _emailService.SendContactEmailAsync(data);
        return CreateResponse(200, new { success = true, message = "Message sent successfully" });
    }

    // Helper methods
    private async Task<User> GetAuthenticatedUser(APIGatewayProxyRequest request)
    {
        var authHeader = request.Headers.GetValueOrDefault("Authorization", "");
        if (string.IsNullOrEmpty(authHeader) || !authHeader.StartsWith("Bearer "))
        {
            throw new UnauthorizedAccessException("Missing or invalid authorization header");
        }

        var token = authHeader.Substring("Bearer ".Length);
        var user = await _authService.GetUserFromTokenAsync(token);

        if (user == null)
        {
            throw new UnauthorizedAccessException("Invalid token");
        }

        return user;
    }

    private APIGatewayProxyResponse CreateResponse(int statusCode, object body)
    {
        return new APIGatewayProxyResponse
        {
            StatusCode = statusCode,
            Body = JsonSerializer.Serialize(body),
            Headers = new Dictionary<string, string>
            {
                { "Content-Type", "application/json" }
            }
        };
    }
}
