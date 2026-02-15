// components/Map.tsx
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { 
  DMap, 
  DMarker, 
  DPolyline,
  type DMapRef,
  type LatLngLiteral 
} from "react-native-2gis-mapgl";

import { icons } from "@/constants";
import { useNearbyDrivers } from "@/hooks/useLocation";
import {
  calculateDriverTimes,
  calculateRegion,
  generateMarkersFromData,
} from "@/lib/map";
import { useDriverStore, useLocationStore } from "@/store";
import { MarkerData } from "@/types/type";

const Map = () => {
  const mapRef = useRef<DMapRef>(null);
  
  const {
    userLongitude,
    userLatitude,
    destinationLatitude,
    destinationLongitude,
  } = useLocationStore();
  
  const { selectedDriver, setDrivers } = useDriverStore();

  // Check if we have valid coordinates
  const hasValidLocation = userLatitude !== null && userLongitude !== null;

  // Получаем водителей поблизости
  const { data: drivers, isLoading, error } = useNearbyDrivers(
    userLatitude ?? 0,
    userLongitude ?? 0
  );

  const [markers, setMarkers] = useState<MarkerData[]>([]);
  const [routeCoordinates, setRouteCoordinates] = useState<number[][]>([]);

  // Генерируем маркеры из данных водителей
  useEffect(() => {
    if (drivers && Array.isArray(drivers)) {
      if (!userLatitude || !userLongitude) return;

      const newMarkers = generateMarkersFromData({
        drivers,
        userLatitude,
        userLongitude,
      });

      setMarkers(newMarkers);
    }
  }, [drivers, userLatitude, userLongitude]);

  // Рассчитываем время для водителей
  useEffect(() => {
    if (
      markers.length > 0 &&
      destinationLatitude !== undefined &&
      destinationLongitude !== undefined
    ) {
      calculateDriverTimes({
        markers,
        userLatitude,
        userLongitude,
        destinationLatitude,
        destinationLongitude,
      }).then((drivers) => {
        setDrivers(drivers as MarkerData[]);
      });
    }
  }, [markers, destinationLatitude, destinationLongitude]);

  // Обновляем центр карты при изменении местоположения пользователя
  useEffect(() => {
    if (userLatitude && userLongitude && mapRef.current) {
      mapRef.current.setCenter([userLongitude, userLatitude], {
        animate: true,
        duration: 500,
        easing: 'easeOutCubic',
      });
    }
  }, [userLatitude, userLongitude]);

  // Получаем маршрут (пример - нужно реализовать через 2GIS API)
  useEffect(() => {
    const fetchRoute = async () => {
      if (
        userLatitude && 
        userLongitude && 
        destinationLatitude && 
        destinationLongitude
      ) {
        try {
          // Здесь нужно вызвать 2GIS API для получения маршрута
          // Пример запроса к 2GIS Directions API:
          const response = await fetch(
            `https://catalog.api.2gis.com/directions/v2/motor?points=${userLongitude},${userLatitude}|${destinationLongitude},${destinationLatitude}&key=${process.env.EXPO_PUBLIC_2GIS_API_KEY}`
          );
          
          const data = await response.json();
          
          if (data.result && data.result[0]) {
            // Преобразуем координаты маршрута в нужный формат
            const coordinates = data.result[0].geometry.map((point: number[]) => [
              point[0], // longitude
              point[1]  // latitude
            ]);
            
            setRouteCoordinates(coordinates);
          }
        } catch (err) {
          console.error("Ошибка получения маршрута:", err);
        }
      }
    };

    fetchRoute();
  }, [userLatitude, userLongitude, destinationLatitude, destinationLongitude]);

  if (isLoading || (!userLatitude && !userLongitude))
    return (
      <View className="flex justify-center items-center w-full h-full">
        <ActivityIndicator size="large" color="#0286FF" />
      </View>
    );

  if (error)
    return (
      <View className="flex justify-center items-center w-full h-full">
        <Text className="text-red-500">Ошибка: {error.message}</Text>
      </View>
    );

  return (
    <DMap
      ref={mapRef}
      style={{ flex: 1, borderRadius: 16 }}
      options={{
        key: process.env.EXPO_PUBLIC_2GIS_API_KEY || 'YOUR_2GIS_API_KEY',
        center: [userLongitude || 82.920412, userLatitude || 55.030111], // default: Novosibirsk
        zoom: 14,
        style: 'light',
        trafficControl: 'topRight',
        zoomControl: 'topRight',
      }}
      autoFitBounds={{
        top: 100,
        bottom: 100,
        left: 100,
        right: 100,
      }}
      onMove={(event) => {
        console.log('Карта перемещена:', event.center);
      }}
    >
      {/* Маркеры водителей */}
      {markers.map((marker) => (
        <DMarker
          key={marker.id}
          uniqueId={`driver-${marker.id}`}
          options={{
            coordinates: [marker.longitude, marker.latitude],
            icon: selectedDriver === +marker.id 
              ? icons.selectedMarker 
              : icons.marker,
            size: [32, 32],
            anchor: [16, 32],
            zIndex: 10,
          }}
        />
      ))}

      {/* Маркер пользователя (если нужен) */}
      {userLatitude && userLongitude && (
        <DMarker
          uniqueId="user-location"
          options={{
            coordinates: [userLongitude, userLatitude],
            icon: icons.pin, // или кастомная иконка пользователя
            size: [32, 32],
            anchor: [16, 32],
            zIndex: 15,
          }}
        />
      )}

      {/* Маркер назначения */}
      {destinationLatitude && destinationLongitude && (
        <DMarker
          uniqueId="destination"
          options={{
            coordinates: [destinationLongitude, destinationLatitude],
            icon: icons.pin,
            size: [32, 32],
            anchor: [16, 32],
            zIndex: 15,
          }}
        />
      )}

      {/* Маршрут */}
      {routeCoordinates.length > 0 && (
        <DPolyline
          uniqueId="route"
          options={{
            coordinates: routeCoordinates,
            width: 5,
            color: '#0286FF',
            zIndex: 5,
            interactive: false,
          }}
        />
      )}
    </DMap>
  );
};

export default Map;