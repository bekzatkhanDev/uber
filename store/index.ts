import { create } from "zustand";
import { DriverStore, LocationStore, MarkerData } from "@/types/type";

// Объявляем store по одному, чтобы избежать проблем с порядком

export const useDriverStore = create<DriverStore>((set) => ({
  drivers: [],
  selectedDriver: null,
  setSelectedDriver: (driverId: number) => set({ selectedDriver: driverId }),
  setDrivers: (drivers: MarkerData[]) => set({ drivers }),
  clearSelectedDriver: () => set({ selectedDriver: null }),
}));

export const useLocationStore = create<LocationStore>((set) => ({
  userLatitude: null,
  userLongitude: null,
  userAddress: null,
  destinationLatitude: null,
  destinationLongitude: null,
  destinationAddress: null,

  setUserLocation: ({ latitude, longitude, address }) => {
    set({
      userLatitude: latitude,
      userLongitude: longitude,
      userAddress: address,
    });

    // Сброс выбранного водителя при изменении местоположения
    // Use getState() outside of set() to avoid potential issues
    useDriverStore.getState().clearSelectedDriver();
  },

  setDestinationLocation: ({ latitude, longitude, address }) => {
    set({
      destinationLatitude: latitude,
      destinationLongitude: longitude,
      destinationAddress: address,
    });

    // Сброс выбранного водителя при изменении пункта назначения
    // Use getState() outside of set() to avoid potential issues
    useDriverStore.getState().clearSelectedDriver();
  },
}));
