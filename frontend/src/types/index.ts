export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isPremium: boolean;
  provider?: 'email' | 'google' | 'github';
  createdAt: string;
}

export interface Article {
  id: string;
  userId: string;
  title: string;
  content: string;
  summary: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface ContactFormData {
  firstName: string;
  lastName: string;
  organisation: string;
  email: string;
  message: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface LoginData {
  email: string;
  password: string;
}
