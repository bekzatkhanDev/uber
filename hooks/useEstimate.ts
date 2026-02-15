// hooks/useEstimate.ts
import { useMutation } from '@tanstack/react-query';
import { fetchAPI } from '@/lib/fetch';

// Estimate request/response types
interface EstimateRequest {
  origin_lat: number;
  origin_lng: number;
  destination_lat: number;
  destination_lng: number;
  tariff_code: string;
}

interface EstimateResponse {
  estimated_price: number;
  estimated_time: number;
  distance_km: number;
  // ... other fields from API
}

// Coordinate validation helper (reusable)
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

export const useEstimateTrip = () => {
  return useMutation<EstimateResponse, Error, EstimateRequest>({
    mutationFn: async (data: EstimateRequest) => {
      // Validate coordinates before making API call
      validateCoordinates(data);
      
      return fetchAPI('/trips/estimate/', {
        method: 'POST',
        body: JSON.stringify(data),
      });
    },
  });
};
