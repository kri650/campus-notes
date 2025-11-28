import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

const api = {
  register: (userData) => apiClient.post('/auth/register', userData),
  login: (userData) => apiClient.post('/auth/login', userData),
  fetchNotes: () => apiClient.get('/notes'),         // ✅ matches Notes.js
  createNote: (noteData) => apiClient.post('/notes', noteData),
  updateNote: (noteId, noteData) => apiClient.put(`/notes/${noteId}`, noteData),
  deleteNote: (noteId) => apiClient.delete(`/notes/${noteId}`),
};

export default api; // default export
