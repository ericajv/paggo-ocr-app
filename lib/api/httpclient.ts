import axios from 'axios';
import { TOKEN_STORAGE_KEY } from './auth';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3333',
});

api.interceptors.request.use(config => {
  let token: string | null = null;

  if (typeof window !== 'undefined') {
    token = localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});
