// hooks/useUser.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAPI } from '@/lib/fetch';

// Текущий пользователь
export const useCurrentUser = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: () => fetchAPI('/users/me/'),
    staleTime: 5 * 60 * 1000, // 5 минут
  });
};

// Обновить профиль
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<{ first_name: string; last_name: string }>) =>
      fetchAPI('/users/me/', {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

// Получить пользователя по ID (только админ)
export const useUserById = (id: number) => {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => fetchAPI(`/users/${id}/`),
    enabled: !!id,
  });
};

// Назначить роли (админ)
export const useAssignRoles = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, roles }: { userId: number; roles: string[] }) =>
      fetchAPI(`/users/${userId}/roles/`, {
        method: 'PATCH',
        body: JSON.stringify({ roles }),
      }),
    onSuccess: (_, { userId }) => {
      queryClient.invalidateQueries({ queryKey: ['user', userId] });
    },
  });
};