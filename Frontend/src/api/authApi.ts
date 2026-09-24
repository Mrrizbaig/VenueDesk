import api from "./axios";

export interface RegisterRequest {
    fullName: string;
    mobileNumber: string;
    password: string;
    confirmPassword: string;
}

export interface LoginRequest {
    mobileNumber: string;
    password: string;
}

export interface AuthResponse {
    message: string;
    token: string;
    userId: number;
    fullName: string;
    mobileNumber: string;
    role: "CUSTOMER" | "OWNER";
}

export async function registerUser(
    data: RegisterRequest
): Promise<string> {
    const response = await api.post<string>("/api/auth/register", data);

    return response.data;
}

export async function loginUser(
    data: LoginRequest
): Promise<AuthResponse> {
    const response = await api.post<AuthResponse>(
        "/api/auth/login",
        data
    );

    return response.data;
}