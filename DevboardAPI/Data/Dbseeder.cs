using System.Text.Json;
using System.Text.Json.Serialization;
using DevboardAPI.Data;
using DevboardAPI.Models;

namespace DevboardAPI.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        using var http = new HttpClient();
        var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };

        // ── POSTS ──────────────────────────────────────────
        if (!db.Posts.Any())
        {
            Console.WriteLine("Seeding Posts...");
            var json = await http.GetStringAsync("https://jsonplaceholder.typicode.com/posts");
            var posts = JsonSerializer.Deserialize<List<Post>>(json, options);
            if (posts != null)
            {
                db.Posts.AddRange(posts);
                await db.SaveChangesAsync();
                Console.WriteLine($"  ✓ {posts.Count} posts inserted.");
            }
        }
        else
        {
            Console.WriteLine("Posts already seeded, skipping.");
        }

        // ── TODOS ──────────────────────────────────────────
        if (!db.Todos.Any())
        {
            Console.WriteLine("Seeding Todos...");
            var json = await http.GetStringAsync("https://jsonplaceholder.typicode.com/todos");
            var todos = JsonSerializer.Deserialize<List<Todo>>(json, options);
            if (todos != null)
            {
                db.Todos.AddRange(todos);
                await db.SaveChangesAsync();
                Console.WriteLine($"  ✓ {todos.Count} todos inserted.");
            }
        }
        else
        {
            Console.WriteLine("Todos already seeded, skipping.");
        }

        // ── USERS ──────────────────────────────────────────
        if (!db.Users.Any())
        {
            Console.WriteLine("Seeding Users...");
            var json = await http.GetStringAsync("https://jsonplaceholder.typicode.com/users");

            // JSONPlaceholder users have nested objects (address, company)
            // we deserialize into a helper class then map to our flat User model
            var rawUsers = JsonSerializer.Deserialize<List<JsonPlaceholderUser>>(json, options);
            if (rawUsers != null)
            {
                var users = rawUsers.Select(r => new User
                {
                    Id = r.Id,
                    Name = r.Name,
                    Username = r.Username,
                    Email = r.Email,
                    Phone = r.Phone,
                    Website = r.Website,
                    CompanyName = r.Company?.Name,
                    Street = r.Address?.Street,
                    Suite = r.Address?.Suite,
                    City = r.Address?.City,
                    Zipcode = r.Address?.Zipcode
                }).ToList();

                db.Users.AddRange(users);
                await db.SaveChangesAsync();
                Console.WriteLine($"  ✓ {users.Count} users inserted.");
            }
        }
        else
        {
            Console.WriteLine("Users already seeded, skipping.");
        }

        Console.WriteLine("Seeding complete.");
    }
}

// ── HELPER CLASSES ─────────────────────────────────────
// These match the nested JSON structure from JSONPlaceholder
// and are only used during seeding, not stored in the DB.

public class JsonPlaceholderUser
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Website { get; set; }
    public JsonPlaceholderAddress? Address { get; set; }
    public JsonPlaceholderCompany? Company { get; set; }
}

public class JsonPlaceholderAddress
{
    public string? Street { get; set; }
    public string? Suite { get; set; }
    public string? City { get; set; }
    public string? Zipcode { get; set; }
}

public class JsonPlaceholderCompany
{
    public string? Name { get; set; }
}