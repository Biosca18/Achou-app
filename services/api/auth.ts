import apiRequest from "@/services/api/client";
import { LoginRequest, LoginResponse, PublicUser } from "@/types/user";

export async function login(data: LoginRequest): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function getMe(): Promise<PublicUser> {
  return apiRequest<PublicUser>("/auth/me", { method: "GET" });
}
