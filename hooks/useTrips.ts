// hooks/useTrips.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { fetchAPI } from '@/lib/fetch';

// Trip data types
interface TripData {
  origin_lat: number;
  origin_lng: number;
  destination_lat: number;
  destination_lng: number;
  tariff_code: string;
}

// Coordinate validation helper
const validateCoordinates = (data: {
  origin_lat: number;
  origin_lng: number;
  destination_lat: number;
  destination_lng: number;
}) => {
  const { origin_lat, origin_lng, destination_lat, destination_lng } = data;
  
  const isValidLat = (lat: number) => lat >= -90 && lat <= 90;
  const isValidLng = (lng: number) => lng >= -180 && lng <= 180;
  
  if (!isValidLat(origin_lat) || !isValidLng(origin_lng)) {
    throw new Error('Invalid origin coordinates');
  }
  if (!isValidLat(destination_lat) || !isValidLng(destination_lng)) {
    throw new Error('Invalid destination coordinates');
  }
  
  return true;
};

// Создать поездку
export const useCreateTrip = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (tripData: TripData) => {
      // Validate coordinates before making API call
      validateCoordinates(tripData);
      
      return fetchAPI('/trips/', {
        method: 'POST',
        body: JSON.stringify(tripData),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trips', 'active'] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    },
  });
};

// Активная поездка
export const useActiveTrip = () => {
  return useQuery({
    queryKey: ['trips', 'active'],
    queryFn: () => fetchAPI('/trips/active/'),
    retry: false,
  });
};

// Детали поездки (по UUID)
export const useTripDetails = (tripId: string) => {
  return useQuery({
    queryKey: ['trip', tripId],
    queryFn: () => fetchAPI(`/trips/${tripId}/`),
    enabled: !!tripId,
  });
};

// Обновить статус поездки
export const useUpdateTripStatus = (tripId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: string) =>
      fetchAPI(`/trips/${tripId}/`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] });
      queryClient.invalidateQueries({ queryKey: ['trips', 'active'] });
      queryClient.invalidateQueries({ queryKey: ['trips'] });
    },
  });
};

// История поездок
export const useTripHistory = ({ limit = 10 } = {}) =>
  useQuery({
    queryKey: ['trips', 'history', limit],
    queryFn: () => fetchAPI(`/trips/?limit=${limit}`),
  });

// Отмена поездки
export const useCancelTrip = (tripId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => fetchAPI(`/trips/${tripId}/cancel/`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] });
      queryClient.invalidateQueries({ queryKey: ['trips', 'active'] });
    },
  });
};

// Оставить отзыв
export const useCreateReview = (tripId: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (reviewData: { rating: number; comment?: string }) =>
      fetchAPI(`/trips/${tripId}/review/`, {
        method: 'POST',
        body: JSON.stringify(reviewData),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['trip', tripId] });
    },
  });
};