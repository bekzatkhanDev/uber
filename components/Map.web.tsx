// components/Map.web.tsx
import React, { useEffect, useMemo } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import { icons } from "@/constants";
import { useNearbyDrivers, NearbyDriver } from "@/hooks/useLocation"; 
import {
  calculateDriverTimes,
  calculateRegion,
} from "@/lib/map";
import { useDriverStore, useLocationStore } from "@/store";
import { MarkerData } from "@/types/type";

const Map = () => {
  const {
    userLongitude,
    userLatitude,
    destinationLatitude,
    destinationLongitude,
  } = useLocationStore();
  const { selectedDriver, setDrivers } = useDriverStore();

  // Получаем ближайших водителей (реальные координаты из API)
  const { data: nearbyDrivers = [], isLoading, isError } = useNearbyDrivers(
    userLatitude ?? null,
    userLongitude ?? null
  );

  // Преобразуем данные от /locations/nearby/ в MarkerData
  const markers = useMemo(() => {
    if (!nearbyDrivers.length || !userLatitude || !userLongitude) return [];

    return nearbyDrivers.map((driver: NearbyDriver) => ({
      id: driver.driver_id, // Use driver_id as the id
      latitude: driver.lat,
      longitude: driver.lng,
      title: `Driver ${driver.id}`,
      profile_image_url: "",
      car_image_url: "",
      rating: 0,
      first_name: "",
      last_name: "",
      distance_km: driver.distance_km,
    }));
  }, [nearbyDrivers, userLatitude, userLongitude]);

  // Рассчитываем время и цену
  useEffect(() => {
    if (
      markers.length > 0 &&
      userLatitude != null &&
      userLongitude != null &&
      destinationLatitude != null &&
      destinationLongitude != null
    ) {
      calculateDriverTimes({
        markers,
        userLatitude,
        userLongitude,
        destinationLatitude,
        destinationLongitude,
      }).then((updatedMarkers) => {
        if (updatedMarkers) {
          setDrivers(updatedMarkers);
        }
      });
    }
  }, [markers, destinationLatitude, destinationLongitude]);

  const region = calculateRegion({
    userLatitude,
    userLongitude,
    destinationLatitude,
    destinationLongitude,
  });

  if (isLoading || (!userLatitude && !userLongitude)) {
    return (
      <View className="flex justify-center items-center w-full h-full">
        <ActivityIndicator size="small" color="#0286FF" />
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex justify-center items-center w-full h-full">
        <Text className="text-red-500">Failed to load drivers</Text>
      </View>
    );
  }

  return (
    <View className="w-full h-full rounded-2xl bg-gray-100">
      <View className="flex-1 justify-center items-center">
        <Text className="text-lg font-JakartaBold text-gray-600 mb-4">
          2GIS Map View
        </Text>
        <Text className="text-sm text-gray-500 text-center px-4">
          2GIS MapGL for web platform
        </Text>
        <View className="mt-4 p-4 bg-white rounded-lg shadow-sm">
          <Text className="text-sm font-JakartaMedium text-gray-700">
            Current Location: {userLatitude?.toFixed(4)}, {userLongitude?.toFixed(4)}
          </Text>
          {destinationLatitude && destinationLongitude && (
            <Text className="text-sm font-JakartaMedium text-gray-700 mt-2">
              Destination: {destinationLatitude.toFixed(4)}, {destinationLongitude.toFixed(4)}
            </Text>
          )}
          <Text className="text-sm text-gray-600 mt-2">
            Nearby Drivers: {markers.length}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default Map;