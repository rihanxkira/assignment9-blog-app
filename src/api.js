import axios from 'axios';

const blogsApi = axios.create({
  baseURL: 'http://localhost:3001/blogs',
});

export async function getBlogs() {
  const { data } = await blogsApi.get('/');
  return data;
}

export async function createBlog(blog) {
  const { data } = await blogsApi.post('/', blog);
  return data;
}

export async function updateBlog(id, blog) {
  const { data } = await blogsApi.put(`/${id}`, blog);
  return data;
}

export async function deleteBlog(id) {
  await blogsApi.delete(`/${id}`);
}
