const BASE = `http://localhost:5013`;

/* ── UTILS ── */
function setLog(id, method, url, status = null) {
    const el = document.getElementById(id);
    const statusHtml = status
        ? `<span class="log-status ${status >= 200 && status < 300 ? 'ok' : 'err'}">${status}</span>`
        : `<span class="log-status">loading...</span>`;
    el.innerHTML = `
    <span class="method-badge ${method}">${method}</span>
    <span class="log-url">${url}</span>
    ${statusHtml}
  `;
}

function showToast(msg) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.style.display = 'block';
    setTimeout(() => el.style.display = 'none', 2500);
}

/* ── STATE ── */
let todos = [], todoFilter = 'all';

/* ── LOAD ── */
function loadTodos() {
    const url = `${BASE}/api/Todos`;           // removed ?_limit=20
    setLog('todos-log', 'GET', url);
    $.ajax({ url, method: 'GET' }).then(
        function success(data) {
            console.log(data);
            setLog('todos-log', 'GET', url, 200);
            todos = data;                           // .NET returns a plain array
            renderTodos();
        },
        function error(e) {
            setLog('todos-log', 'GET', url, e.status);
            console.error(e);
        }
    );
}

/* ── RENDER ── */
function renderTodos() {
    const list = document.getElementById('todo-list');
    const visible = todos.filter(t => {
        if (todoFilter === 'pending') return !t.completed;
        if (todoFilter === 'done') return t.completed;
        return true;
    });

    list.innerHTML = visible.length === 0
        ? '<p class="empty">Nothing here.</p>'
        : visible.map(t => `
        <div class="todo-row ${t.completed ? 'done' : ''}">
          <input type="checkbox" ${t.completed ? 'checked' : ''} onchange="toggleTodo(${t.id})" />
          <span class="todo-title">${t.title}</span>
          <span class="todo-id">#${t.id}</span>
          <button class="btn-small btn-danger" onclick="deleteTodo(${t.id})">✕</button>
        </div>
      `).join('');
}

function setFilter(f, btn) {
    todoFilter = f;
    document.querySelectorAll('.filters button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderTodos();
}

/* ── POST /api/Todos ── */
async function addTodo() {
    const input = document.getElementById('new-todo');
    const title = input.value.trim();
    if (!title) return;

    const url = `${BASE}/api/Todos`;
    setLog('todos-log', 'POST', url);
    const data = await $.ajax({
        url,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ title, completed: false, userId: 1 })
    });
    setLog('todos-log', 'POST', url, 201);

    todos.unshift(data);                        // backend returns the created entity with its real DB id
    input.value = '';
    renderTodos();
    showToast('Todo added!');
}

/* ── PATCH /api/Todos/:id ── */
async function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    const url = `${BASE}/api/Todos/${id}`;
    setLog('todos-log', 'PATCH', url);
    await $.ajax({
        url,
        method: 'PATCH',
        contentType: 'application/json',
        data: JSON.stringify({ completed: !todo.completed })
    });
    setLog('todos-log', 'PATCH', url, 200);
    todo.completed = !todo.completed;           // optimistic update — backend likely returns 204
    renderTodos();
}

/* ── DELETE /api/Todos/:id ── */
async function deleteTodo(id) {
    const url = `${BASE}/api/Todos/${id}`;
    setLog('todos-log', 'DELETE', url);
    await $.ajax({ url, method: 'DELETE' });
    setLog('todos-log', 'DELETE', url, 204);   // .NET default is 204 No Content
    todos = todos.filter(t => t.id !== id);
    renderTodos();
    showToast('Todo deleted!');
}

document.getElementById('new-todo').addEventListener('keydown', e => {
    if (e.key === 'Enter') addTodo();
});

/* ── INIT ── */
loadTodos();