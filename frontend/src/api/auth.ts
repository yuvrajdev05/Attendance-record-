import { apiClient, tokenStore } from "./client";
import type { AuthResponse, LoginPayload, RegisterPayload, User } from "@/types";

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
  tokenStore.setTokens(data);
  return data;
}

export async function register(payload: RegisterPayload): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/register", payload);
  tokenStore.setTokens(data);
  return data;
}

export async function logout(): Promise<void> {
  try {
    await apiClient.post("/auth/logout");
  } finally {
    tokenStore.clear();
  }
}

export async function getMe(): Promise<User> {
  const { data } = await apiClient.get<User>("/users/me");
  return data;
}

export async function updateMe(payload: Partial<Pick<User, "full_name">>): Promise<User> {
  const { data } = await apiClient.patch<User>("/users/me", payload);
  return data;
}

