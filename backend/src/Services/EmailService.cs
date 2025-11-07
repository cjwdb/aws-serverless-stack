using Amazon.SimpleEmail;
using Amazon.SimpleEmail.Model;
using Backend.Models;

namespace Backend.Services;

public class EmailService : IEmailService
{
    private readonly IAmazonSimpleEmailService _sesClient;
    private readonly string _fromEmail;
    private readonly string _toEmail;

    public EmailService(IAmazonSimpleEmailService sesClient)
    {
        _sesClient = sesClient;
        _fromEmail = Environment.GetEnvironmentVariable("FROM_EMAIL") ?? "noreply@example.com";
        _toEmail = Environment.GetEnvironmentVariable("CONTACT_EMAIL") ?? "contact@example.com";
    }

    public async Task SendContactEmailAsync(ContactRequest request)
    {
        var subject = $"New Contact Form Submission from {request.FirstName} {request.LastName}";
        var body = $@"
New contact form submission:

Name: {request.FirstName} {request.LastName}
Organisation: {request.Organisation}
Email: {request.Email}

Message:
{request.Message}
";

        var sendRequest = new SendEmailRequest
        {
            Source = _fromEmail,
            Destination = new Destination
            {
                ToAddresses = new List<string> { _toEmail }
            },
            Message = new Message
            {
                Subject = new Content(subject),
                Body = new Body
                {
                    Text = new Content(body)
                }
            },
            ReplyToAddresses = new List<string> { request.Email }
        };

        await _sesClient.SendEmailAsync(sendRequest);
    }
}
