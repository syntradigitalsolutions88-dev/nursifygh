import { useEffect, useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { AxiosError } from "axios"
import AuthLayout from "../components/shell/AuthLayout"
import Alert from "../components/ui/Alert"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import { useAuth } from "../contexts/AuthContext"

const LOCK_KEY = "nursify_login_lock_until"
const FAIL_KEY = "nursify_login_fail_count"

export default function LoginPage() {
    const { login } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const rawFrom = (location.state as { from?: string } | null)?.from || sessionStorage.getItem("nursify_post_auth_redirect") || ""
    const from = rawFrom || "/dashboard"

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [submitting, setSubmitting] = useState(false)
    const [lockSeconds, setLockSeconds] = useState<number>(() => {
        const until = Number(sessionStorage.getItem(LOCK_KEY) || "0")
        return until > Date.now() ? Math.ceil((until - Date.now()) / 1000) : 0
    })

    useEffect(() => {
        if (lockSeconds <= 0) return
        const t = window.setInterval(() => {
            const until = Number(sessionStorage.getItem(LOCK_KEY) || "0")
            const rem = until > Date.now() ? Math.ceil((until - Date.now()) / 1000) : 0
            setLockSeconds(rem)
            if (rem <= 0) sessionStorage.removeItem(LOCK_KEY)
        }, 1000)
        return () => window.clearInterval(t)
    }, [lockSeconds])

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        if (lockSeconds > 0) return
        setError(null)
        setSubmitting(true)
        try {
            const loggedInUser = await login({ email: email.trim(), password })
            sessionStorage.removeItem(FAIL_KEY)
            sessionStorage.removeItem(LOCK_KEY)
            sessionStorage.removeItem("nursify_post_auth_redirect")
            const isStaff = Boolean(loggedInUser?.is_staff || loggedInUser?.is_superuser)
            const isDefaultTarget = !rawFrom || rawFrom === "/" || rawFrom === "/dashboard"
            if (isStaff && isDefaultTarget) {
                navigate("/admin-control", { replace: true })
            } else {
                navigate(from, { replace: true })
            }
        } catch (err) {
            const fails = Number(sessionStorage.getItem(FAIL_KEY) || "0") + 1
            sessionStorage.setItem(FAIL_KEY, String(fails))
            if (fails >= 4) {
                const until = Date.now() + 30_000
                sessionStorage.setItem(LOCK_KEY, String(until))
                sessionStorage.setItem(FAIL_KEY, "0")
                setLockSeconds(30)
                setError("Too many unsuccessful sign-in attempts. Please wait 30 seconds before trying again.")
            } else if (err instanceof AxiosError) {
                const st = err.response?.status
                if (st === 401 || st === 403) setError("Incorrect email or password.")
                else if (st === 429) setError("Too many requests. Please wait a minute and try again.")
                else if (st === 502 || st === 503 || st === 504) setError("Server is waking up. Please wait 5 seconds and try again.")
                else if (err?.status === 503 || err?.status === 502) setError("Server is starting up or temporarily busy. Wait 30 seconds and try again.")
                else if (err?.status === 429) setError("Too many requests or security check triggered. Wait a moment and retry.")
                else setError(err?.message || "Sign-in failed. Please try again.")
            } else {
                setError("Network error. Please check your internet connection.")
            }
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <AuthLayout>
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-on-surface tracking-tight">Welcome back</h1>
                <p className="mt-2 text-sm text-on-surface-muted">Log in to your account to continue studying.</p>
            </div>
            <form onSubmit={onSubmit} className="space-y-5">
                <Input label="Email address" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                <div>
                    <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-sm font-medium text-on-surface">Password</label>
                        <Link to="/forgot-password" className="text-xs font-semibold text-brand-700 hover:text-brand-800 hover:underline">Forgot password?</Link>
                    </div>
                    <div className="relative">
                        <Input type={showPassword ? "text" : "password"} required autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pr-10" />
                        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none">
                            {showPassword ? "Hide" : "Show"}
                        </button>
                    </div>
                </div>
                {error && <Alert variant="danger">{error}</Alert>}
                <Button type="submit" fullWidth loading={submitting} disabled={lockSeconds > 0} size="lg" className="mt-2">
                    {lockSeconds > 0 ? `Locked (${lockSeconds}s)` : submitting ? "Logging in…" : "Log in to dashboard"}
                </Button>
            </form>
            <div className="mt-8 text-center text-sm text-on-surface-muted">
                Don&apos;t have an account? <Link to="/register" state={{ from: rawFrom }} className="font-semibold text-brand-700 hover:text-brand-800 hover:underline">Create one for free</Link>
            </div>
        </AuthLayout>
    )
}
