import apiClient from './client';
import type { AuthResponse } from '../types';

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>('/auth/login', { email, password });
  return data;
};

export const register = async (
  token: string,
  email: string,
  password: string,
  firstName: string,
  lastName: string
): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>('/auth/register', {
    token,
    email,
    password,
    firstName,
    lastName,
  });
  return data;
};

export const googleLogin = async (credential: string): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>('/auth/google', { credential });
  return data;
};

export const microsoftLogin = async (code: string): Promise<AuthResponse> => {
  const { data } = await apiClient.post<AuthResponse>('/auth/microsoft', { code });
  return data;
};

export const forgotPassword = async (email: string): Promise<void> => {
  await apiClient.post('/auth/forgot-password', { email });
};
