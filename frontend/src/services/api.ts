import axios from 'axios';
import type { User, Article, AuthResponse, ContactFormData, RegisterData, LoginData } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('authToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    return response.data;
  },

  login: async (data: LoginData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', data);
    return response.data;
  },

  loginWithGoogle: async (token: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/google', { token });
    return response.data;
  },

  loginWithGithub: async (code: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/github', { code });
    return response.data;
  },

  getCurrentUser: async (): Promise<User> => {
    const response = await api.get<User>('/auth/me');
    return response.data;
  },

  getGoogleAuthUrl: async (): Promise<string> => {
    const response = await api.get<{ url: string }>('/auth/google/url');
    return response.data.url;
  },

  getGithubAuthUrl: async (): Promise<string> => {
    const response = await api.get<{ url: string }>('/auth/github/url');
    return response.data.url;
  },
};

export const articleService = {
  getArticles: async (): Promise<Article[]> => {
    const response = await api.get<Article[]>('/articles');
    return response.data;
  },

  getArticle: async (id: string): Promise<Article> => {
    const response = await api.get<Article>(`/articles/${id}`);
    return response.data;
  },

  createArticle: async (data: Omit<Article, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<Article> => {
    const response = await api.post<Article>('/articles', data);
    return response.data;
  },

  updateArticle: async (id: string, data: Partial<Article>): Promise<Article> => {
    const response = await api.put<Article>(`/articles/${id}`, data);
    return response.data;
  },

  deleteArticle: async (id: string): Promise<void> => {
    await api.delete(`/articles/${id}`);
  },
};

export const contactService = {
  sendContactForm: async (data: ContactFormData): Promise<{ success: boolean; message: string }> => {
    const response = await api.post<{ success: boolean; message: string }>('/contact', data);
    return response.data;
  },
};

export const paymentService = {
  createCheckoutSession: async (): Promise<{ sessionId: string }> => {
    const response = await api.post<{ sessionId: string }>('/payments/create-checkout-session');
    return response.data;
  },

  verifySubscription: async (): Promise<{ isPremium: boolean }> => {
    const response = await api.get<{ isPremium: boolean }>('/payments/verify-subscription');
    return response.data;
  },
};

export default api;
