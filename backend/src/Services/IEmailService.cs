using Backend.Models;

namespace Backend.Services;

public interface IEmailService
{
    Task SendContactEmailAsync(ContactRequest request);
}
