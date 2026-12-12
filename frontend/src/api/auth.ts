import api, { tokenStore } from "./client"
import type {
    LoginRequest,
    LoginResponse,
    RegisterRequest,
    User,
} from "../types/api"

export async function login(payload: LoginRequest): Promise<User> {
    const { data } = await api.post<LoginResponse>("/accounts/login/", payload)
    tokenStore.set(data.access, data.refresh)
    return getCurrentUser()
}

export async function register(payload: RegisterRequest): Promise<User> {
    await api.post("/accounts/register/", payload)
    // After registering, automatically log the user in
    return login({ email: payload.email, password: payload.password })
}

export async function getCurrentUser(): Promise<User> {
    const { data } = await api.get<User>("/accounts/me/")
    return data
}

export function logout(): void {
    tokenStore.clear()
    try {
        for (const k of ["nursify_user", "nursify_auth_user", "user", "current_user"]) {
            localStorage.removeItem(k)
            sessionStorage.removeItem(k)
        }
    } catch {
        // ignore storage cleanup errors
    }
}

export async function requestPasswordReset(email: string): Promise<void> {
    await api.post("/accounts/password/reset/request/", { email })
}

export async function confirmPasswordReset(payload: {
    uid: string
    token: string
    new_password: string
}): Promise<void> {
    await api.post("/accounts/password/reset/confirm/", payload)
}