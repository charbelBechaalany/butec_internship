using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DevboardAPI.Data;
using DevboardAPI.Models;

namespace DevboardAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PostsController : ControllerBase
{
    private readonly AppDbContext _db;
    public PostsController(AppDbContext db) => _db = db;

    // GET api/posts
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var posts = await _db.Posts.ToListAsync();
        return Ok(posts);
    }

    // GET api/posts/5
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var post = await _db.Posts.FindAsync(id);
        if (post is null) return NotFound();
        return Ok(post);
    }

    // POST api/posts
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Post post)
    {
        _db.Posts.Add(post);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = post.Id }, post);
    }

    // PUT api/posts/5
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] Post post)
    {
        if (id != post.Id) return BadRequest();
        _db.Entry(post).State = EntityState.Modified;
        await _db.SaveChangesAsync();
        return Ok(post);
    }

    // PATCH api/posts/5
    [HttpPatch("{id}")]
    public async Task<IActionResult> Patch(int id, [FromBody] Post patch)
    {
        var post = await _db.Posts.FindAsync(id);
        if (post is null) return NotFound();

        if (!string.IsNullOrEmpty(patch.Title)) post.Title = patch.Title;
        if (!string.IsNullOrEmpty(patch.Body)) post.Body = patch.Body;

        await _db.SaveChangesAsync();
        return Ok(post);
    }

    // DELETE api/posts/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var post = await _db.Posts.FindAsync(id);
        if (post is null) return NotFound();
        _db.Posts.Remove(post);
        await _db.SaveChangesAsync();
        return Ok();
    }
}