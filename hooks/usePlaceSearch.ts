// hooks/usePlaceSearch.ts
import { useQuery } from '@tanstack/react-query';

const dgisApiKey = process.env.EXPO_PUBLIC_2GIS_API_KEY;

// Default center (Novosibirsk)
const DEFAULT_LONGITUDE = 82.920412;
const DEFAULT_LATITUDE = 55.030111;

export interface PlaceSearchResult {
  id: string;
  name: string;
  address: string;
  point: {
    lat: number;
    lon: number;
  };
}

interface SearchParams {
  query: string;
  latitude?: number;
  longitude?: number;
  radius?: number;
}

const searchPlaces = async ({ query, latitude, longitude, radius = 50000 }: SearchParams): Promise<PlaceSearchResult[]> => {
  if (query.length < 3) {
    return [];
  }

  const point = longitude && latitude 
    ? `${longitude},${latitude}` 
    : `${DEFAULT_LONGITUDE},${DEFAULT_LATITUDE}`;

  const url = `https://catalog.api.2gis.com/4.0/search?q=${encodeURIComponent(
    query
  )}&point=${point}&radius=${radius}&key=${dgisApiKey}`;

  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error('Failed to search places');
  }

  const data = await response.json();

  if (data.result && Array.isArray(data.result.items)) {
    const items = data.result.items
      .filter((item: any) => item.type === 'geo' || item.type === 'building')
      .map((item: any) => ({
        id: item.id,
        name: item.name,
        address: item.address_name || '',
        point: {
          lat: item.point.lat,
          lon: item.point.lon,
        },
      }));
    return items;
  }

  return [];
};

export const usePlaceSearch = (query: string, userLatitude?: number, userLongitude?: number) => {
  return useQuery({
    queryKey: ['place-search', query, userLatitude, userLongitude],
    queryFn: () => searchPlaces({ 
      query, 
      latitude: userLatitude, 
      longitude: userLongitude 
    }),
    enabled: query.length >= 3,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });
};
