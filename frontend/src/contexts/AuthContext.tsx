import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react"
import { useQueryClient } from "@tanstack/react-query"

import * as authApi from "../api/auth"
import { tokenStore } from "../api/client"
import type { LoginRequest, RegisterRequest, User } from "../types/api"

interface AuthContextValue {
    user: User | null
    setUser: (user: User | null) => void
    isLoading: boolean
    login: (payload: LoginRequest) => Promise<User>
    register: (payload: RegisterRequest) => Promise<User>
    logout: () => void
    refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const USER_CACHE_KEY = "nursify.user_cache"

function readCachedUser(): User | null {
    try {
        if (!tokenStore.access && !tokenStore.refresh) return null
        const raw = localStorage.getItem(USER_CACHE_KEY)
        return raw ? (JSON.parse(raw) as User) : null
    } catch {
        return null
    }
}

function writeCachedUser(u: User | null) {
    try {
        if (u) localStorage.setItem(USER_CACHE_KEY, JSON.stringify(u))
        else localStorage.removeItem(USER_CACHE_KEY)
    } catch {}
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUserState] = useState<User | null>(() => readCachedUser())
    const [isLoading, setIsLoading] = useState<boolean>(() => !readCachedUser())
    const queryClient = useQueryClient()

    const setUser = useCallback((u: User | null) => {
        setUserState(u)
        writeCachedUser(u)
    }, [])

    const refreshUser = useCallback(async () => {
        if (!tokenStore.access && !tokenStore.refresh) {
            setUser(null)
            return
        }
        try {
            const me = await authApi.getCurrentUser()
            setUser(me)
        } catch (err: any) {
            const st = err?.response?.status
            if (st === 401 || st === 403 || (!tokenStore.access && !tokenStore.refresh)) {
                tokenStore.clear()
                setUser(null)
            }
        }
    }, [setUser])

    // On mount: if we have a token, try to fetch the user
    useEffect(() => {
        let cancelled = false
        async function bootstrap() {
            if (!tokenStore.access && !tokenStore.refresh) {
                setIsLoading(false)
                return
            }
            try {
                const me = await authApi.getCurrentUser()
                if (!cancelled) setUser(me)
            } catch (err: any) {
                const st = err?.response?.status
                if (st === 401 || st === 403 || (!tokenStore.access && !tokenStore.refresh)) {
                    tokenStore.clear()
                    if (!cancelled) setUser(null)
                }
            } finally {
                if (!cancelled) setIsLoading(false)
            }
        }
        bootstrap()
        return () => {
            cancelled = true
        }
    }, [setUser])

    // Re-fetch user data every 5 minutes so that trial expirations and
    // subscription changes take effect without needing a manual reload.
    useEffect(() => {
        if (!user) return
        let lastSync = Date.now()
        const syncNow = () => {
            if (Date.now() - lastSync < 15_000) return
            lastSync = Date.now()
            refreshUser()
        }
        const onVisible = () => {
            if (document.visibilityState === "visible") syncNow()
        }
        const interval = setInterval(syncNow, 60 * 1000)
        window.addEventListener("focus", syncNow)
        document.addEventListener("visibilitychange", onVisible)
        return () => {
            clearInterval(interval)
            window.removeEventListener("focus", syncNow)
            document.removeEventListener("visibilitychange", onVisible)
        }
    }, [user, refreshUser])

    const login = useCallback(
        async (payload: LoginRequest) => {
            const me = await authApi.login(payload)
            queryClient.clear()
            setUser(me)
            return me
        },
        [queryClient],
    )

    const register = useCallback(
        async (payload: RegisterRequest) => {
            const me = await authApi.register(payload)
            queryClient.clear()
            setUser(me)
            return me
        },
        [queryClient],
    )

    const logout = useCallback(() => {
        authApi.logout()
        setUser(null)
        queryClient.clear()
    }, [queryClient])

    const value = useMemo<AuthContextValue>(
        () => ({ user, setUser, isLoading, login, register, logout, refreshUser }),
        [user, isLoading, login, register, logout, refreshUser],
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
    const ctx = useContext(AuthContext)
    if (!ctx) {
        throw new Error("useAuth must be used inside <AuthProvider>")
    }
    return ctx
}