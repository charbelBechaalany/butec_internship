using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DevboardAPI.Data;
using DevboardAPI.Models;

namespace DevboardAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;
    public UsersController(AppDbContext db) => _db = db;

    // GET api/users
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var users = await _db.Users.ToListAsync();
        return Ok(users);
    }

    // GET api/users/5
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user is null) return NotFound();
        return Ok(user);
    }

    // POST api/users
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] User user)
    {
        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = user.Id }, user);
    }

    // PUT api/users/5
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] User user)
    {
        if (id != user.Id) return BadRequest();
        _db.Entry(user).State = EntityState.Modified;
        await _db.SaveChangesAsync();
        return Ok(user);
    }

    // PATCH api/users/5
    [HttpPatch("{id}")]
    public async Task<IActionResult> Patch(int id, [FromBody] User patch)
    {
        var user = await _db.Users.FindAsync(id);
        if (user is null) return NotFound();

        if (!string.IsNullOrEmpty(patch.Name)) user.Name = patch.Name;
        if (!string.IsNullOrEmpty(patch.Email)) user.Email = patch.Email;
        if (!string.IsNullOrEmpty(patch.Phone)) user.Phone = patch.Phone;
        if (!string.IsNullOrEmpty(patch.Username)) user.Username = patch.Username;
        if (!string.IsNullOrEmpty(patch.Website)) user.Website = patch.Website;
        if (!string.IsNullOrEmpty(patch.CompanyName)) user.CompanyName = patch.CompanyName;
        if (!string.IsNullOrEmpty(patch.Street)) user.Street = patch.Street;
        if (!string.IsNullOrEmpty(patch.Suite)) user.Suite = patch.Suite;
        if (!string.IsNullOrEmpty(patch.City)) user.City = patch.City;
        if (!string.IsNullOrEmpty(patch.Zipcode)) user.Zipcode = patch.Zipcode;

        await _db.SaveChangesAsync();
        return Ok(user);
    }

    // DELETE api/users/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user is null) return NotFound();
        _db.Users.Remove(user);
        await _db.SaveChangesAsync();
        return Ok();
    }
}