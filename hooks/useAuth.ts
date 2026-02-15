// hooks/useAuth.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as SecureStore from 'expo-secure-store';
  import { fetchAPI } from '@/lib/fetch';

const AUTH_TOKEN_KEY = 'access-token';

// Получить токен (вспомогательная функция)
export const getAuthToken = () => SecureStore.getItemAsync(AUTH_TOKEN_KEY);
export const setAuthToken = (token: string) => SecureStore.setItemAsync(AUTH_TOKEN_KEY, token);
export const removeAuthToken = () => SecureStore.deleteItemAsync(AUTH_TOKEN_KEY);

// Регистрация
export const useRegister = () => {
  return useMutation({
    mutationFn: ({ phone, password }: { phone: string; password: string }) =>
      fetchAPI('/auth/register/', {
        method: 'POST',
        body: JSON.stringify({ phone, password }),
      }),
  });
};

// Вход
export const useLogin = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ phone, password }: { phone: string; password: string }) =>
      fetchAPI('/auth/login/', {
        method: 'POST',
        body: JSON.stringify({ phone, password }),
      }),
    onSuccess: async (data) => {
      await setAuthToken(data.access);
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

// Обновление токена
export const useRefreshToken = () => {
  return useMutation({
    mutationFn: () =>
      fetchAPI('/auth/refresh/', {
        method: 'POST',
      }),
    onSuccess: async (data) => {
      await setAuthToken(data.access);
    },
  });
};

// Выход
export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () =>
      fetchAPI('/auth/logout/', {
        method: 'POST',
      }),
    onSuccess: async () => {
      await removeAuthToken();
      queryClient.clear();
    },
  });
};