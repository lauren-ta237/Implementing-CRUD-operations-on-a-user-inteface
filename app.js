// app.js

// Base URL for the blog API — use relative path so same-origin works
const API_URL = "/posts";

/**
 * CREATE
 * Create a new blog post
 * @param {Object} postData - The blog post data
 * @param {string} postData.title - Post title
 * @param {string} postData.content - Post content
 * @param {number} postData.user_id - ID of the user creating the post
 */
async function createPost(postData) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(postData)
  });

  let data;
  try {
    data = await response.json();
  } catch (err) {
    // non-JSON response
    if (!response.ok) throw new Error(response.statusText || 'Create failed');
    return null;
  }

  if (!response.ok) {
    const msg = data && data.message ? data.message : response.statusText;
    throw new Error(msg || 'Failed to create post');
  }

  // Prefer server `post` or return full JSON
  return data.post || data;
}

/**
 * READ (ALL)
 * Fetch all blog posts
 */
async function getAllPosts() {
  const response = await fetch(API_URL);
  let data;
  try {
    data = await response.json();
  } catch (err) {
    if (!response.ok) throw new Error(response.statusText || 'Fetch failed');
    return [];
  }

  if (!response.ok) {
    const msg = data && data.message ? data.message : response.statusText;
    throw new Error(msg || 'Failed to fetch posts');
  }

  // Accept both raw array or wrapped object { posts: [...] }
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.posts)) return data.posts;
  return [];
}

/**
 * READ (ONE)
 * Fetch a single post by ID
 * @param {number} id - Post ID
 */
async function getPostById(id) {
  const response = await fetch(`${API_URL}/${id}`);
  let data;
  try {
    data = await response.json();
  } catch (err) {
    if (!response.ok) throw new Error(response.statusText || 'Fetch failed');
    return null;
  }

  if (!response.ok) {
    const msg = data && data.message ? data.message : response.statusText;
    throw new Error(msg || 'Post not found');
  }

  return data.post || data;
}

/**
 * UPDATE
 * Update an existing blog post
 * @param {number} id - Post ID
 * @param {Object} updatedData - Updated post data
 */
async function updatePost(id, updatedData) {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updatedData)
  });

  let data;
  try {
    data = await response.json();
  } catch (err) {
    if (!response.ok) throw new Error(response.statusText || 'Update failed');
    return null;
  }

  if (!response.ok) {
    const msg = data && data.message ? data.message : response.statusText;
    throw new Error(msg || 'Failed to update post');
  }

  return data.post || data;
}

/**
 * DELETE
 * Delete a blog post by ID
 * @param {number} id - Post ID
 */
async function deletePost(id) {
  const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
  let data = null;
  try {
    data = await response.json();
  } catch (err) {
    // allow non-JSON empty responses
  }

  if (!response.ok) {
    const msg = data && data.message ? data.message : response.statusText;
    throw new Error(msg || 'Failed to delete post');
  }

  return data || { ok: true };
}

// Render and page wiring
async function loadPosts() {
  const posts = await getAllPosts();
  const container = document.getElementById("postsContainer");
  if (!container) return;
  setLoading(true);
  container.innerHTML = "";
  try {
    renderPosts(posts || []);
  } catch (err) {
    showMessage('error', 'Failed to render posts');
    console.error(err);
  } finally {
    setLoading(false);
  }
}

function renderPosts(posts) {
  const container = document.getElementById("postsContainer");
  if (!container) return;

  posts.forEach(post => {
    const div = document.createElement("div");
    div.className = "post";
    div.innerHTML = `
      <h3>${escapeHtml(post.title)}</h3>
      <p>${escapeHtml(post.content)}</p>
      <small>User ID: ${post.user_id}</small>
      <div class="post-actions">
        <button class="edit-btn" data-id="${post.id}">Edit</button>
        <button class="delete-btn" data-id="${post.id}">Delete</button>
      </div>
    `;
    container.appendChild(div);
  });
}

function escapeHtml(str) {
  if (typeof str !== 'string') return '';
  return str.replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function handleCreateOrUpdate(event) {
  event.preventDefault();
  const id = document.getElementById("postId").value;
  const title = document.getElementById("title").value.trim();
  const content = document.getElementById("content").value.trim();
  const user_id = parseInt(document.getElementById("userId").value, 10);

  if (!title || !content || Number.isNaN(user_id)) {
    showMessage('error', 'Please fill in title, content and user ID');
    return;
  }

  setLoading(true);
  try {
    let result;
    if (id) {
      result = await updatePost(parseInt(id, 10), { title, content, user_id });
      if (result) showMessage('success', 'Post updated');
    } else {
      result = await createPost({ title, content, user_id });
      if (result) showMessage('success', 'Post created');
    }
    document.getElementById("postForm").reset();
    document.getElementById("postId").value = "";
    await loadPosts();
  } catch (err) {
    console.error(err);
    showMessage('error', 'Operation failed');
  } finally {
    setLoading(false);
  }
}

// Event delegation for edit/delete buttons
document.addEventListener('click', async (e) => {
  const editBtn = e.target.closest('.edit-btn');
  if (editBtn) {
    const id = editBtn.dataset.id;
    try {
      const post = await getPostById(id);
      if (post) {
        document.getElementById('postId').value = post.id;
        document.getElementById('title').value = post.title;
        document.getElementById('content').value = post.content;
        document.getElementById('userId').value = post.user_id;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      console.error(err);
      showMessage('error', 'Failed to load post for editing');
    }
    return;
  }

  const delBtn = e.target.closest('.delete-btn');
  if (delBtn) {
    const id = delBtn.dataset.id;
    if (confirm('Delete this post?')) {
      setLoading(true);
      try {
        const ok = await deletePost(id);
        if (ok) showMessage('success', 'Post deleted');
        await loadPosts();
      } catch (err) {
        console.error(err);
        showMessage('error', 'Failed to delete post');
      } finally {
        setLoading(false);
      }
    }
  }
});

// Wire form submit and initial load
document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('postForm');
  if (form) form.addEventListener('submit', handleCreateOrUpdate);
  loadPosts();
});

function showMessage(type, text, timeout = 3500) {
  const box = document.getElementById('message');
  if (!box) return;
  box.className = '';
  box.textContent = text;
  box.classList.add(type === 'error' ? 'error' : 'success');
  box.style.display = 'block';
  if (timeout > 0) {
    setTimeout(() => {
      box.style.display = 'none';
    }, timeout);
  }
}

function setLoading(on) {
  const el = document.getElementById('loading');
  if (!el) return;
  el.style.display = on ? 'block' : 'none';
}