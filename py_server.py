from flask import Flask, request, jsonify, send_from_directory
import os

app = Flask(__name__, static_folder='.')

posts = []
next_id = 1

@app.route('/posts', methods=['GET'])
def list_posts():
    return jsonify(posts)

@app.route('/posts/<int:id>', methods=['GET'])
def get_post(id):
    p = next((x for x in posts if x['id'] == id), None)
    if not p:
        return jsonify({'ok': False, 'message': 'Not found'}), 404
    return jsonify({'post': p})

@app.route('/posts', methods=['POST'])
def create_post():
    global next_id
    data = request.get_json() or {}
    title = data.get('title')
    content = data.get('content')
    user_id = data.get('user_id')
    if not title or not content or not isinstance(user_id, int):
        return jsonify({'ok': False, 'message': 'Missing fields'}), 400
    post = {'id': next_id, 'title': title, 'content': content, 'user_id': user_id}
    next_id += 1
    posts.append(post)
    return jsonify({'ok': True, 'message': 'Post created', 'post': post}), 201

@app.route('/posts/<int:id>', methods=['PUT'])
def update_post(id):
    data = request.get_json() or {}
    p = next((x for x in posts if x['id'] == id), None)
    if not p:
        return jsonify({'ok': False, 'message': 'Not found'}), 404
    for k in ('title', 'content', 'user_id'):
        if k in data:
            p[k] = data[k]
    return jsonify({'ok': True, 'message': 'Post updated', 'post': p})

@app.route('/posts/<int:id>', methods=['DELETE'])
def delete_post(id):
    global posts
    if not any(x['id'] == id for x in posts):
        return jsonify({'ok': False, 'message': 'Not found'}), 404
    posts = [x for x in posts if x['id'] != id]
    return jsonify({'ok': True, 'message': 'Post deleted'})

# Serve static files (home.html, app.js, styles.css, java.js)
@app.route('/<path:filename>')
def static_files(filename):
    if os.path.exists(filename):
        return send_from_directory('.', filename)
    return send_from_directory('.', 'home.html')

@app.route('/')
def index():
    return send_from_directory('.', 'home.html')

if __name__ == '__main__':
    # Run without the debug reloader to keep the server process stable
    app.run(host='127.0.0.1', port=8080, debug=False)
