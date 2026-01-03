// server.js
const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
// Serve static files (home.html, app.js, styles.css) from project root
app.use(express.static(__dirname));

let posts = [];
let nextId = 1;

app.get('/posts', (req, res) => res.json(posts));

app.get('/posts/:id', (req, res) => {
  const p = posts.find(x => x.id === Number(req.params.id));
  if (!p) return res.status(404).json({ ok: false, message: 'Post not found' });
  res.json({ ok: true, post: p });
});

app.post('/posts', (req, res) => {
  const { title, content, user_id } = req.body;
  if (!title || !content || typeof user_id !== 'number') {
    return res.status(400).json({ ok: false, message: 'Missing fields' });
  }
  const post = { id: nextId++, title, content, user_id };
  posts.push(post);
  res.status(201).json({ ok: true, message: 'Post created', post });
});

app.put('/posts/:id', (req, res) => {
  const id = Number(req.params.id);
  const idx = posts.findIndex(p => p.id === id);
  if (idx === -1) return res.status(404).json({ ok: false, message: 'Not found' });
  const { title, content, user_id } = req.body;
  posts[idx] = { ...posts[idx], title, content, user_id };
  res.json({ ok: true, message: 'Post updated', post: posts[idx] });
});

app.delete('/posts/:id', (req, res) => {
  const id = Number(req.params.id);
  const idx = posts.findIndex(p => p.id === id);
  if (idx === -1) return res.status(404).json({ ok: false, message: 'Not found' });
  posts.splice(idx, 1);
  res.json({ ok: true, message: 'Post deleted' });
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));