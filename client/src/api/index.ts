import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('gf_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('gf_token');
      localStorage.removeItem('gf_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ==================== AUTH ====================
export const authAPI = {
  register: (data: { email: string; username: string; password: string; displayName: string; birthDate?: string }) =>
    api.post('/auth/register', data),
  login: (data: { login: string; password: string }) =>
    api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

// ==================== USERS ====================
export const usersAPI = {
  getProfile: (username: string) => api.get(`/users/${username}`),
  updateProfile: (data: any) => api.put('/users/profile', data),
  uploadAvatar: (formData: FormData) =>
    api.post('/users/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  uploadCover: (formData: FormData) =>
    api.post('/users/cover', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  follow: (id: string) => api.post(`/users/${id}/follow`),
  getFollowers: (id: string) => api.get(`/users/${id}/followers`),
  getFollowing: (id: string) => api.get(`/users/${id}/following`),
  addCar: (formData: FormData) =>
    api.post('/users/cars', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getCars: (id: string) => api.get(`/users/${id}/cars`),
};

// ==================== POSTS ====================
export const postsAPI = {
  create: (formData: FormData) =>
    api.post('/posts', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getFeed: (page: number = 1, sort?: string) =>
    api.get('/posts/feed', { params: { page, sort } }),
  getExplore: (page: number = 1) =>
    api.get('/posts/explore', { params: { page } }),
  getPost: (id: string) => api.get(`/posts/${id}`),
  getUserPosts: (userId: string, page: number = 1) =>
    api.get(`/posts/user/${userId}`, { params: { page } }),
  like: (id: string) => api.post(`/posts/${id}/like`),
  save: (id: string) => api.post(`/posts/${id}/save`),
  repost: (id: string, comment?: string) => api.post(`/posts/${id}/repost`, { comment }),
  delete: (id: string) => api.delete(`/posts/${id}`),
  getSaved: () => api.get('/posts/saved/me'),
};

// ==================== COMMENTS ====================
export const commentsAPI = {
  add: (postId: string, content: string, parentId?: string) =>
    api.post(`/comments/${postId}`, { content, parentId }),
  getForPost: (postId: string) => api.get(`/comments/${postId}`),
  delete: (id: string) => api.delete(`/comments/${id}`),
};

// ==================== CHAT ====================
export const chatAPI = {
  getConversations: () => api.get('/chat/conversations'),
  createConversation: (userId: string) => api.post(`/chat/conversations/${userId}`),
  getMessages: (conversationId: string, page?: number) =>
    api.get(`/chat/messages/${conversationId}`, { params: { page } }),
  sendMessage: (conversationId: string, content: string, type?: string) =>
    api.post(`/chat/messages/${conversationId}`, { content, type }),
  getUnread: () => api.get('/chat/unread'),
};

// ==================== PROJECTS ====================
export const projectsAPI = {
  create: (formData: FormData) =>
    api.post('/projects', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll: (page?: number) => api.get('/projects', { params: { page } }),
  getOne: (id: string) => api.get(`/projects/${id}`),
  update: (id: string, data: any) => api.put(`/projects/${id}`, data),
  getUserProjects: (userId: string) => api.get(`/projects/user/${userId}`),
};

// ==================== MARKET ====================
export const marketAPI = {
  create: (formData: FormData) =>
    api.post('/market', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll: (params?: any) => api.get('/market', { params }),
  getOne: (id: string) => api.get(`/market/${id}`),
  markSold: (id: string) => api.put(`/market/${id}/sold`),
  delete: (id: string) => api.delete(`/market/${id}`),
};

// ==================== EVENTS ====================
export const eventsAPI = {
  create: (formData: FormData) =>
    api.post('/events', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll: (page?: number) => api.get('/events', { params: { page } }),
  getOne: (id: string) => api.get(`/events/${id}`),
  join: (id: string) => api.post(`/events/${id}/join`),
};

// ==================== SEARCH ====================
export const searchAPI = {
  search: (q: string, type?: string) => api.get('/search', { params: { q, type } }),
  filterPosts: (params: any) => api.get('/search/posts', { params }),
};

// ==================== ACHIEVEMENTS ====================
export const achievementsAPI = {
  getAll: () => api.get('/achievements'),
  getUserAchievements: (userId: string) => api.get(`/achievements/user/${userId}`),
  check: () => api.post('/achievements/check'),
};

// ==================== NOTIFICATIONS ====================
export const notificationsAPI = {
  getAll: () => api.get('/notifications'),
  markRead: () => api.put('/notifications/read'),
  getUnread: () => api.get('/notifications/unread'),
};

// ==================== ADMIN ====================
export const adminAPI = {
  getModels: () => api.get('/admin/models'),
  getRecords: (model: string, page?: number, limit?: number, search?: string) =>
    api.get(`/admin/${model}`, { params: { page, limit, search } }),
  getRecord: (model: string, id: string) => api.get(`/admin/${model}/${id}`),
  createRecord: (model: string, data: any) => api.post(`/admin/${model}`, data),
  updateRecord: (model: string, id: string, data: any) => api.put(`/admin/${model}/${id}`, data),
  deleteRecord: (model: string, id: string) => api.delete(`/admin/${model}/${id}`),
};

export default api;
