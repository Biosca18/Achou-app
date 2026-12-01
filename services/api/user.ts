import { CreateUserResponse, CreateUserRequest } from "@/types/user";
import apiRequest from "@/services/api/client";

export async function createUser(
  data: CreateUserRequest,
): Promise<CreateUserResponse> {
  return apiRequest<CreateUserResponse>("/users", {
    method: "POST",
    body: JSON.stringify(data),
  });
}
