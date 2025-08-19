
// import axios from 'axios';
import { getSession } from 'next-auth/react';
import toast from 'react-hot-toast';

// Create axios instance - temporarily disabled
const api = {
  get: (url: string) => fetch(url).then(res => res.json()),
  post: (url: string, data?: any) => fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),
  put: (url: string, data?: any) => fetch(url, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(res => res.json()),
  delete: (url: string) => fetch(url, { method: 'DELETE' }).then(res => res.json()),
};

export default api;

// API helper functions
export const apiGet = (url: string) => api.get(url);
export const apiPost = (url: string, data?: any) => api.post(url, data);
export const apiPut = (url: string, data?: any) => api.put(url, data);
export const apiDelete = (url: string) => api.delete(url);
