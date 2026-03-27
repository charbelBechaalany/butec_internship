using Microsoft.AspNetCore.Mvc;

namespace DevboardAPI.Controllers;

public class HomeController : Controller
{
    public IActionResult Index() => View(); // Posts
    public IActionResult Todos() => View();
    public IActionResult Users() => View();
}