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
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(postData)
    });

    if (!response.ok) {
      throw new Error("Failed to create post");
    }

    const newPost = await response.json();
    return newPost;
  } catch (error) {
    console.error("Error creating post:", error);
  }
}

/**
 * READ (ALL)
 * Fetch all blog posts
 */
async function getAllPosts() {
  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Failed to fetch posts");
    }

    const posts = await response.json();
    return posts;
  } catch (error) {
    console.error("Error fetching posts:", error);
  }
}

/**
 * READ (ONE)
 * Fetch a single post by ID
 * @param {number} id - Post ID
 */
async function getPostById(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);

    if (!response.ok) {
      throw new Error("Post not found");
    }

    const post = await response.json();
    return post;
  } catch (error) {
    console.error("Error fetching post:", error);
  }
}

/**
 * UPDATE
 * Update an existing blog post
 * @param {number} id - Post ID
 * @param {Object} updatedData - Updated post data
 */
async function updatePost(id, updatedData) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "PUT", // or "PATCH" if partially updating
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(updatedData)
    });

    if (!response.ok) {
      throw new Error("Failed to update post");
    }

    const updatedPost = await response.json();
    return updatedPost;
  } catch (error) {
    console.error("Error updating post:", error);
  }
}

/**
 * DELETE
 * Delete a blog post by ID
 * @param {number} id - Post ID
 */
async function deletePost(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: "DELETE"
    });

    if (!response.ok) {
      throw new Error("Failed to delete post");
    }

    return true; // deletion successful
  } catch (error) {
    console.error("Error deleting post:", error);
  }
}