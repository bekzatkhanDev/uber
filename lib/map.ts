import { Driver , MarkerData } from "@/types/type";

// 2GIS API Key
const DGIS_API_KEY = process.env.EXPO_PUBLIC_2GIS_API_KEY || '';

/** */
export const generateMarkersFromData = ({
  data,
  userLatitude,
  userLongitude,
}: {
  data: Driver[];
  userLatitude: number;
  userLongitude: number;
}): MarkerData[] => {
  return data.map((driver) => {
    // Только для демо: случайное смещение
    const latOffset = (Math.random() - 0.5) * 0.01;
    const lngOffset = (Math.random() - 0.5) * 0.01;

    return {
      latitude: userLatitude + latOffset,
      longitude: userLongitude + lngOffset,
      title: `${driver.first_name} ${driver.last_name}`,
      ...driver,
    };
  });
};

/**
 * Рассчитывает регион карты между пользователем и пунктом назначения.
 * 2GIS использует [longitude, latitude] формат
 */
export const calculateRegion = ({
  userLatitude,
  userLongitude,
  destinationLatitude,
  destinationLongitude,
}: {
  userLatitude: number | null;
  userLongitude: number | null;
  destinationLatitude?: number | null;
  destinationLongitude?: number | null;
}) => {
  // Default to Almaty, Kazakhstan for 2GIS
  const fallback = {
    center: [76.9455, 43.2220] as [number, number],
    zoom: 14,
  };

  if (userLatitude == null || userLongitude == null) {
    return fallback;
  }

  if (destinationLatitude == null || destinationLongitude == null) {
    return {
      center: [userLongitude, userLatitude] as [number, number],
      zoom: 14,
    };
  }

  // Calculate bounds for both points
  const minLat = Math.min(userLatitude, destinationLatitude);
  const maxLat = Math.max(userLatitude, destinationLatitude);
  const minLng = Math.min(userLongitude, destinationLongitude);
  const maxLng = Math.max(userLongitude, destinationLongitude);

  const centerLng = (minLng + maxLng) / 2;
  const centerLat = (minLat + maxLat) / 2;

  return {
    center: [centerLng, centerLat] as [number, number],
    zoom: 12,
  };
};

/**
 * Рассчитывает время и цену для каждого водителя с использованием 2GIS API.
 */
export const calculateDriverTimes = async ({
  markers,
  userLatitude,
  userLongitude,
  destinationLatitude,
  destinationLongitude,
}: {
  markers: MarkerData[];
  userLatitude: number | null;
  userLongitude: number | null;
  destinationLatitude: number | null;
  destinationLongitude: number | null;
}) => {
  if (
    userLatitude == null ||
    userLongitude == null ||
    destinationLatitude == null ||
    destinationLongitude == null ||
    !DGIS_API_KEY
  ) {
    console.warn("Missing coordinates or 2GIS API key for driver time calculation");
    // Return markers with default times if no API key
    return markers.map(marker => ({
      ...marker,
      time: 5,
      price: '$5.00',
    }));
  }

  try {
    const timesPromises = markers.map(async (marker) => {
      // 2GIS Directions API format: points=lon1,lat1|lon2,lat2
      const fromDriverToUser = `${marker.longitude},${marker.latitude}|${userLongitude},${userLatitude}`;
      const fromUserToDest = `${userLongitude},${userLatitude}|${destinationLongitude},${destinationLatitude}`;

      const toUserUrl = `https://catalog.api.2gis.com/directions/v2/motor?points=${fromDriverToUser}&key=${DGIS_API_KEY}`;
      const toDestUrl = `https://catalog.api.2gis.com/directions/v2/motor?points=${fromUserToDest}&key=${DGIS_API_KEY}`;

      const [resToUser, resToDest] = await Promise.all([
        fetch(toUserUrl),
        fetch(toDestUrl),
      ]);

      const [dataToUser, dataToDest] = await Promise.all([
        resToUser.json(),
        resToDest.json(),
      ]);

      // Проверка наличия маршрутов (2GIS format)
      const routeToUser = dataToUser?.result?.[0];
      const routeToDest = dataToDest?.result?.[0];

      if (!routeToUser?.duration) {
        console.warn("No route from driver to user");
        return {
          ...marker,
          time: 5,
          price: '$5.00',
        };
      }

      if (!routeToDest?.duration) {
        console.warn("No route from user to destination");
        return {
          ...marker,
          time: 5,
          price: '$5.00',
        };
      }

      // 2GIS returns duration in seconds
      const timeToUser = routeToUser.duration; 
      const timeToDestination = routeToDest.duration;

      const totalTimeInMinutes = (timeToUser + timeToDestination) / 60;
      
      // Estimate price (in real app, use tariff from backend)
      const price = (totalTimeInMinutes * 0.5).toFixed(2);

      return {
        ...marker,
        time: totalTimeInMinutes,
        price: `$${price}`,
      };
    });

    const results = await Promise.allSettled(timesPromises);
    const validResults: MarkerData[] = [];

    results.forEach((result) => {
      if (result.status === "fulfilled" && result.value) {
        validResults.push(result.value);
      }
    });

    return validResults;
  } catch (error) {
    console.error("Error calculating driver times:", error);
    // Return markers with default values on error
    return markers.map(marker => ({
      ...marker,
      time: 5,
      price: '$5.00',
    }));
  }
};

/**
 * Fetches route geometry between two points using 2GIS API
 */
export const getRouteGeometry = async (
  fromLng: number,
  fromLat: number,
  toLng: number,
  toLat: number
): Promise<number[][] | null> => {
  if (!DGIS_API_KEY) {
    console.warn("2GIS API key is not configured");
    return null;
  }

  try {
    const points = `${fromLng},${fromLat}|${toLng},${toLat}`;
    const url = `https://catalog.api.2gis.com/directions/v2/motor?points=${points}&key=${DGIS_API_KEY}`;
    
    const response = await fetch(url);
    const data = await response.json();

    if (data?.result?.[0]?.geometry) {
      // 2GIS returns [lon, lat] format
      return data.result[0].geometry;
    }

    return null;
  } catch (error) {
    console.error("Error fetching route:", error);
    return null;
  }
};
