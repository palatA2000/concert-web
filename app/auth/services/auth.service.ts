import { apiClient, getApiErrorMessage } from "@/app/lib/axios";

export type AuthUser = {
  email: string;
  role: string;
  name: string | null;
  createdAt: string;
  id: number;
};

export type AuthResponse = {
  accessToken: string;
  user: AuthUser;
};

type LoginPayload = {
  email: string;
  password: string;
};

type RegisterPayload = {
  email: string;
  name: string;
  password: string;
};

function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== "object") {
    return false;
  }

  const user = value as Partial<AuthUser>;

  return (
    typeof user.email === "string" &&
    typeof user.role === "string" &&
    typeof user.id === "number"
  );
}

function isAuthResponse(value: unknown): value is AuthResponse {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<AuthResponse>;

  if (typeof data.accessToken !== "string" || !data.user) {
    return false;
  }

  return isAuthUser(data.user);
}

function parseAuthResponse(data: unknown): AuthResponse {
  if (!isAuthResponse(data)) {
    throw new Error("Invalid authentication response.");
  }

  return data;
}

export async function login(payload: LoginPayload): Promise<AuthResponse> {
  try {
    const response = await apiClient.post<unknown>("/auth/login", payload);
    return parseAuthResponse(response.data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Authentication failed."));
  }
}

export async function register(
  payload: RegisterPayload,
): Promise<AuthResponse> {
  try {
    const response = await apiClient.post<unknown>("/auth/register", payload);
    return parseAuthResponse(response.data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Authentication failed."));
  }
}

export async function getMe(): Promise<AuthUser> {
  try {
    const response = await apiClient.get<unknown>("/auth/me");

    if (!isAuthUser(response.data)) {
      throw new Error("Invalid authentication response.");
    }

    return response.data;
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Authentication failed."));
  }
}
