using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DevboardAPI.Data;
using DevboardAPI.Models;

namespace DevboardAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TodosController : ControllerBase
{
    private readonly AppDbContext _db;
    public TodosController(AppDbContext db) => _db = db;

    // GET api/todos
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? _limit)
    {
        var query = _db.Todos.AsQueryable();
        if (_limit.HasValue) query = query.Take(_limit.Value);
        return Ok(await query.ToListAsync());
    }

    // GET api/todos/5
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var todo = await _db.Todos.FindAsync(id);
        if (todo is null) return NotFound();
        return Ok(todo);
    }

    // POST api/todos
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Todo todo)
    {
        _db.Todos.Add(todo);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = todo.Id }, todo);
    }

    // PUT api/todos/5
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] Todo todo)
    {
        if (id != todo.Id) return BadRequest();
        _db.Entry(todo).State = EntityState.Modified;
        await _db.SaveChangesAsync();
        return Ok(todo);
    }

    // PATCH api/todos/5
    [HttpPatch("{id}")]
    public async Task<IActionResult> Patch(int id, [FromBody] Todo patch)
    {
        var todo = await _db.Todos.FindAsync(id);
        if (todo is null) return NotFound();

        if (!string.IsNullOrEmpty(patch.Title)) todo.Title = patch.Title;
        todo.Completed = patch.Completed;

        await _db.SaveChangesAsync();
        return Ok(todo);
    }

    // DELETE api/todos/5
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var todo = await _db.Todos.FindAsync(id);
        if (todo is null) return NotFound();
        _db.Todos.Remove(todo);
        await _db.SaveChangesAsync();
        return Ok();
    }
}