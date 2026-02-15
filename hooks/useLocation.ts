// hooks/useLocation.ts
import { useMutation, useQuery } from '@tanstack/react-query';
import { fetchAPI } from '@/lib/fetch';

// Location data types
interface LocationData {
  lat: number;
  lng: number;
}

// Coordinate validation helper
const validateCoordinates = (data: LocationData) => {
  const { lat, lng } = data;
  
  const isValidLat = (latitude: number) => latitude >= -90 && latitude <= 90;
  const isValidLng = (longitude: number) => longitude >= -180 && longitude <= 180;
  
  if (!isValidLat(lat) || !isValidLng(lng)) {
    throw new Error('Invalid coordinates');
  }
  
  return true;
};

// Отправить мою позицию
export const useUpdateLocation = () => {
  return useMutation({
    mutationFn: (data: LocationData) => {
      // Validate coordinates before making API call
      validateCoordinates(data);
      
      return fetchAPI('/locations/', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
  });
};

// Моя текущая позиция
export const useMyLocation = () => {
  return useQuery({
    queryKey: ['location', 'me'],
    queryFn: () => fetchAPI('/locations/me/'),
    refetchInterval: 30_000, // каждые 30 сек
  });
};

// Ближайшие авто
export interface NearbyDriver {
  id: number;
  driver_id: number;
  car_id: number;
  lat: number;
  lng: number;
  distance_km: number;
  // ... другие поля из ответа /locations/nearby/
}

export const useNearbyDrivers = (lat: number | null, lng: number | null) => {
  const hasValidLocation = lat !== null && lng !== null && lat !== 0 && lng !== 0;
  
  return useQuery<NearbyDriver[]>({
    queryKey: ["drivers", "nearby", lat, lng],
    queryFn: () => fetchAPI(`/locations/nearby/?lat=${lat}&lng=${lng}`),
    enabled: hasValidLocation,
    staleTime: 30000, // 30 секунд кэширования
    refetchInterval: 15000, // Автообновление каждые 15 секунд
  });
};
