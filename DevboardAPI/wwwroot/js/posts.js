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
let allPosts = [], filtered = [], page = 1;
const PER_PAGE = 9;

/* ── LOAD ── */
async function loadPosts() {
    const url = `${BASE}/api/Posts`;
    setLog('blog-log', 'GET', url);
    try {
        const data = await $.ajax({ url, method: 'GET' });
        setLog('blog-log', 'GET', url, 200);
        allPosts = data;
        filtered = data;
        renderPosts();
    } catch {
        document.getElementById('blog-list').innerHTML = '<p class="empty">Failed to load.</p>';
    }
}

/* ── RENDER ── */
function renderPosts() {
    const slice = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
    const list = document.getElementById('blog-list');

    list.innerHTML = slice.length === 0
        ? '<p class="empty">No posts found.</p>'
        : slice.map(p => `
        <div class="card">
          <div class="card-id">#${p.id}</div>
          <h3>${p.title}</h3>
          <p>${p.body}</p>
          <div class="card-actions">
            <button class="btn-small" onclick="viewPost(${p.id})">View</button>
            <button class="btn-small btn-danger" onclick="deletePost(${p.id})">Delete</button>
          </div>
        </div>
      `).join('');

    renderPagination();
}

function renderPagination() {
    const total = Math.ceil(filtered.length / PER_PAGE);
    const pag = document.getElementById('blog-pagination');
    let html = `<button onclick="goPage(${page - 1})" ${page === 1 ? 'disabled' : ''}>‹</button>`;
    for (let i = 1; i <= total; i++) {
        html += `<button class="${i === page ? 'active' : ''}" onclick="goPage(${i})">${i}</button>`;
    }
    html += `<button onclick="goPage(${page + 1})" ${page === total ? 'disabled' : ''}>›</button>`;
    pag.innerHTML = html;
}

function goPage(n) { page = n; renderPosts(); window.scrollTo(0, 0); }

function filterPosts() {
    const q = document.getElementById('blog-search').value.toLowerCase();
    filtered = allPosts.filter(p => p.title.includes(q) || p.body.includes(q));
    page = 1;
    renderPosts();
}

/* ── GET /api/Posts/:id ── */
async function viewPost(id) {
    const url = `${BASE}/api/Posts/${id}`;
    setLog('blog-log', 'GET', url);
    const post = await $.ajax({ url, method: 'GET' });
    setLog('blog-log', 'GET', url, 200);

    document.getElementById('detail-meta').textContent = `GET /api/Posts/${id}`;
    document.getElementById('detail-title').textContent = post.title;
    document.getElementById('detail-body').textContent = post.body;
    document.getElementById('post-detail').classList.add('show');
    window.scrollTo(0, 0);
}

function closeDetail() {
    document.getElementById('post-detail').classList.remove('show');
}

/* ── POST /api/Posts ── */
function openPostModal() { document.getElementById('post-modal').classList.add('open'); }
function closePostModal() { document.getElementById('post-modal').classList.remove('open'); }

async function createPost() {
    const title = document.getElementById('post-title').value.trim();
    const body = document.getElementById('post-body').value.trim();
    if (!title) return alert('Title is required');

    const url = `${BASE}/api/Posts`;
    setLog('blog-log', 'POST', url);
    const data = await $.ajax({
        url,
        method: 'POST',
        contentType: 'application/json',
        data: JSON.stringify({ title, body, userId: 1 })
    });
    setLog('blog-log', 'POST', url, 201);

    allPosts.unshift(data);           // real DB id from backend, no Date.now() hack
    filtered = allPosts;
    page = 1;
    renderPosts();
    closePostModal();
    showToast('Post created!');
}

/* ── DELETE /api/Posts/:id ── */
async function deletePost(id) {
    const url = `${BASE}/api/Posts/${id}`;
    setLog('blog-log', 'DELETE', url);
    await $.ajax({ url, method: 'DELETE' });
    setLog('blog-log', 'DELETE', url, 204);

    allPosts = allPosts.filter(p => p.id !== id);
    filtered = filtered.filter(p => p.id !== id);
    renderPosts();
    showToast(`Post #${id} deleted`);
}

/* ── MODAL BACKDROP ── */
document.querySelectorAll('.overlay').forEach(o => {
    o.addEventListener('click', e => { if (e.target === o) o.classList.remove('open'); });
});

/* ── INIT ── */
loadPosts();