import { ApiError } from "@/services/api/api-error";
import { getAuthToken } from "@/services/api/auth-token";
import { ApiErrorResponse } from "@/types/client";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

let onInvalidToken: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onInvalidToken = handler;
}

export default async function apiRequest<T>(
  path: string,
  config: RequestInit = {},
): Promise<T> {
  if (!API_URL) {
    throw new ApiError(
      "ConfigurationError",
      "O aplicativo não está configurado para acessar o servidor.",
      "Defina EXPO_PUBLIC_API_URL no .env e reinicie o Expo.",
      0,
    );
  }

  const token = await getAuthToken();
  const headers: Record<string, string> = {};

  // FormData precisa que o próprio fetch monte o Content-Type com o boundary
  if (config.body && !(config.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      ...config,
      headers: { ...headers, ...config.headers },
    });
  } catch {
    throw new ApiError(
      "NetworkError",
      "Não foi possível conectar ao servidor.",
      "Verifique sua conexão e tente novamente.",
      0,
    );
  }

  const responseBody = await response.json().catch(() => null);

  if (response.ok) {
    return responseBody as T;
  }

  if (!responseBody) {
    throw new ApiError(
      "UnexpectedError",
      "Não foi possível concluir a operação agora.",
      "Tente novamente em alguns instantes.",
      response.status,
    );
  }

  const errorBody = responseBody as ApiErrorResponse;

  if (token && errorBody.name === "AuthenticationError") {
    onInvalidToken?.();
  }

  throw new ApiError(
    errorBody.name,
    errorBody.message,
    errorBody.action,
    errorBody.status_code,
  );
}
