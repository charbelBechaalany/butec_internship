const BASE = 'http://localhost:5013';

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
let allUsers = [], editingId = null;

/* ── LOAD ── */
async function loadUsers() {
    const url = `${BASE}/api/Users`;
    setLog('users-log', 'GET', url);
    const data = await $.ajax({ url, method: 'GET' });
    setLog('users-log', 'GET', url, 200);
    allUsers = data;
    renderUsers(allUsers);
}

/* ── RENDER ── */
function renderUsers(list) {
    document.getElementById('users-grid').innerHTML = list.length === 0
        ? '<p class="empty">No users found.</p>'
        : list.map(u => `
        <div class="user-card">
          <div class="user-name">${u.name}</div>
          <div class="user-username">@${u.username}</div>
          <div class="user-info">
            ${u.email}<br>
            ${u.phone}<br>
            ${u.companyName ?? '—'}
          </div>
          <div class="user-actions">
            <button class="btn-small" onclick="openEditUser(${u.id})">Edit (PUT)</button>
            <button class="btn-small btn-danger" onclick="deleteUser(${u.id})">Delete</button>
          </div>
        </div>
      `).join('');
}

function filterUsers() {
    const q = document.getElementById('user-search').value.toLowerCase();
    renderUsers(allUsers.filter(u =>
        u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    ));
}

/* ── PUT /api/Users/:id ── */
function openEditUser(id) {
    const u = allUsers.find(u => u.id === id);
    editingId = id;
    document.getElementById('edit-name').value = u.name;
    document.getElementById('edit-email').value = u.email;
    document.getElementById('edit-phone').value = u.phone;
    document.getElementById('user-modal').classList.add('open');
}

function closeUserModal() {
    document.getElementById('user-modal').classList.remove('open');
}

async function saveUser() {
    const u = allUsers.find(u => u.id === editingId);
    const url = `${BASE}/api/Users/${editingId}`;
    setLog('users-log', 'PUT', url);
    const updated = {
        ...u,
        name: document.getElementById('edit-name').value,
        email: document.getElementById('edit-email').value,
        phone: document.getElementById('edit-phone').value,
    };
    await $.ajax({
        url,
        method: 'PUT',
        contentType: 'application/json',
        data: JSON.stringify(updated)
    });
    setLog('users-log', 'PUT', url, 200);
    Object.assign(u, updated);
    closeUserModal();
    renderUsers(allUsers);
    showToast('User updated!');
}

/* ── DELETE /api/Users/:id ── */
async function deleteUser(id) {
    const url = `${BASE}/api/Users/${id}`;
    setLog('users-log', 'DELETE', url);
    await $.ajax({ url, method: 'DELETE' });
    setLog('users-log', 'DELETE', url, 204);
    allUsers = allUsers.filter(u => u.id !== id);
    renderUsers(allUsers);
    showToast('User deleted!');
}

/* ── MODAL BACKDROP ── */
document.querySelectorAll('.overlay').forEach(o => {
    o.addEventListener('click', e => { if (e.target === o) o.classList.remove('open'); });
});

/* ── INIT ── */
loadUsers();