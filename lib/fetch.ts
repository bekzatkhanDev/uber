// lib/fetch.ts
import * as SecureStore from "expo-secure-store";

const AUTH_TOKEN_KEY = "access-token";

// Validate API base URL at startup
const getApiBaseUrl = (): string => {
  const baseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!baseUrl) {
    console.error("[API] EXPO_PUBLIC_API_BASE_URL is not defined!");
    throw new Error("API base URL is not configured. Please set EXPO_PUBLIC_API_BASE_URL in your environment.");
  }
  return `${baseUrl}/api/v1`;
};

const API_BASE_URL = getApiBaseUrl();

// Custom error class for API errors
export class ApiError extends Error {
  status: number;
  responseData: unknown;

  constructor(message: string, status: number, responseData?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.responseData = responseData;
  }
}

/**
 * Универсальная функция для вызова вашего Django API.
 * Автоматически добавляет токен, если он есть.
 */
export const fetchAPI = async (endpoint: string, options: RequestInit = {}) => {
  // Формируем полный URL
  const url = `${API_BASE_URL}${endpoint}`;

  // Получаем токен, если нужно
  const token = await SecureStore.getItemAsync(AUTH_TOKEN_KEY);

  // Клонируем options, чтобы не мутировать входные данные
  const config: RequestInit = {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  };

  // Добавляем токен, если есть
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }

  try {
    const response = await fetch(url, config);

    // Парсим JSON независимо от статуса
    let responseData;
    try {
      responseData = await response.json();
    } catch {
      // Если нет JSON (например, 204 No Content)
      responseData = null;
    }

    // Обработка ошибок HTTP
    if (!response.ok) {
      const error = new Error(
        responseData?.detail ||
        responseData?.message ||
        `HTTP ${response.status}: ${response.statusText}`
      );
      (error as any).status = response.status;
      (error as any).responseData = responseData;
      throw error;
    }

    return responseData; // Возвращаем прямой ответ (без .data)
  } catch (error) {
    console.error(`[API] ${endpoint} failed:`, error);
    throw error;
  }
};