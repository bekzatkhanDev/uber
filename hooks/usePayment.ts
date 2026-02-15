// hooks/usePayment.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert } from 'react-native';
import { fetchAPI } from '@/lib/fetch'; // ← must include JWT auth

// Coordinate validation helper
const validateCoordinates = (data: {
  origin_lat: number;
  origin_lng: number;
  destination_lat: number;
  destination_lng: number;
}) => {
  const { origin_lat, origin_lng, destination_lat, destination_lng } = data;
  
  // Validate latitude (-90 to 90) and longitude (-180 to 180)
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

// Trip data types for payment flow
interface PaymentTripData {
  origin_lat: number;
  origin_lng: number;
  destination_lat: number;
  destination_lng: number;
  tariff_code?: string;
}

// Создание поездки (used internally by usePaymentFlow)
const useCreateTripForPayment = () => {
  return useMutation({
    mutationFn: async (tripData: PaymentTripData) => {
      // Validate coordinates before making API call
      validateCoordinates(tripData);
      
      const response = await fetchAPI('/trips/', {
        method: 'POST',
        body: JSON.stringify(tripData),
      });
      return response; // trip.id — UUID
    },
  });
};

export { useCreateTripForPayment as useCreateTrip };

// Инициация платежа
export const useInitiatePayment = () => {
  return useMutation({
    mutationFn: async ({ tripId }: { tripId: string }) => {
      const response = await fetchAPI('/payments/', {
        method: 'POST',
        body: JSON.stringify({
          trip_id: tripId, // UUID
          method: 'card', // или 'cash' — но у тебя в UI "card"
        }),
      });
      return response; // может содержать payment.id (числовой)
    },
  });
};

// Полный процесс оплаты (создание поездки + платёж)
export const usePaymentFlow = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();

  const createTrip = useCreateTripForPayment();
  const initiatePayment = useInitiatePayment();

  const execute = async (tripData: Parameters<typeof createTrip.mutateAsync>[0]) => {
    try {
      // Шаг 1: Создать поездку
      const trip = await createTrip.mutateAsync(tripData);
      if (!trip?.id) throw new Error('Trip creation failed');

      // Шаг 2: Инициировать платёж
      const payment = await initiatePayment.mutateAsync({ tripId: trip.id });
      if (!payment) throw new Error('Payment initiation failed');

      // Успешно!
      onSuccess?.();

      // Инвалидируем связанные запросы (опционально)
      queryClient.invalidateQueries({ queryKey: ['trips'] });
      queryClient.invalidateQueries({ queryKey: ['payments'] });

      return { trip, payment };
    } catch (error: any) {
      console.error('Payment flow error:', error);
      Alert.alert('Ошибка', error.message || 'Не удалось завершить оплату');
      throw error;
    }
  };

  return {
    execute,
    isPending: createTrip.isPending || initiatePayment.isPending,
    error: createTrip.error || initiatePayment.error,
  };
};