import { useEffect, useState, type FormEvent } from "react"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { AxiosError } from "axios"

import AuthLayout from "../components/shell/AuthLayout"
import Alert from "../components/ui/Alert"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import { useAuth } from "../contexts/AuthContext"
import type { NursingProgram, StudentLevel } from "../types/api"

type FieldErrors = Record<string, string[]>

export default function RegisterPage() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()

    const [form, setForm] = useState({
        email: "",
        full_name: "",
        phone_number: "",
        level: "100" as "100" | "200" | "300",
        program: "GENERAL" as NursingProgram,
        institution: "",
        password: "",
        password_confirm: "",
        referred_by: "",
    })
    const [referralSource, setReferralSource] = useState<"url" | "saved" | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
    const [submitting, setSubmitting] = useState(false)

    useEffect(() => {
        const paramCode = (searchParams.get("ref") || searchParams.get("code") || "").trim().toUpperCase()
        if (paramCode) {
            try {
                localStorage.setItem("nursify_ref", paramCode)
            } catch {
                // ignore storage errors
            }
            setForm((prev) => ({ ...prev, referred_by: paramCode }))
            setReferralSource("url")
            return
        }

        try {
            const savedCode = (localStorage.getItem("nursify_ref") || "").trim().toUpperCase()
            if (savedCode) {
                setForm((prev) => ({ ...prev, referred_by: prev.referred_by || savedCode }))
                setReferralSource("saved")
            }
        } catch {
            // ignore storage errors
        }
    }, [searchParams])

    function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
        setForm((f) => {
            const updated = { ...f, [key]: value }
            if (key === "program" && (value === "NAC" || value === "NAP") && f.level === "300") {
                updated.level = "100"
            }
            return updated
        })
    }

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        if (submitting) return

        setError(null)
        setFieldErrors({})
        setSubmitting(true)
        try {
            const cleanRef = form.referred_by.trim().toUpperCase()
            await register({
                email: form.email,
                full_name: form.full_name,
                phone_number: form.phone_number,
                level: Number(form.level) as StudentLevel,
                program: form.program,
                institution: form.institution,
                password: form.password,
                password_confirm: form.password_confirm,
                referred_by: cleanRef || undefined,
            })
            try {
                localStorage.removeItem("nursify_ref")
            } catch {
                // ignore storage errors
            }
            try { sessionStorage.setItem("nursify_just_registered", "1") } catch {}
            navigate("/dashboard", { replace: true })
        } catch (err) {
            if (err instanceof AxiosError) {
                if (err.response?.status === 400) {
                    const data = err.response.data
                    if (typeof data === "object" && data !== null) {
                        setFieldErrors(data as FieldErrors)
                    } else {
                        setError("Please check the form and try again.")
                    }
                } else {
                    setError("Registration failed. Please try again.")
                }
            } else {
                setError("Network error. Is the backend running?")
            }
        } finally {
            setSubmitting(false)
        }
    }

    function fieldError(name: keyof typeof form): string | undefined {
        const list = fieldErrors[name]
        return list && list.length > 0 ? list.join(" ") : undefined
    }

    const activeCode = form.referred_by.trim().toUpperCase()

    return (
        <AuthLayout>
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-on-surface tracking-tight">Create your account</h1>
                <p className="mt-2 text-sm text-on-surface-muted">
                    Join thousands of nursing students in Ghana.
                </p>
            </div>

            {activeCode && (
                <div className="mb-6 rounded-xl border border-brand-200 bg-brand-50 p-4 text-brand-900 flex items-start justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center rounded-full bg-brand-700 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                                Ambassador Invite Applied
                            </span>
                            <code className="rounded bg-white px-2.5 py-0.5 text-sm font-black text-brand-800 border border-brand-200">
                                {activeCode}
                            </code>
                        </div>
                        <p className="text-xs sm:text-sm text-brand-800">
                            {referralSource === "url"
                                ? `You opened an ambassador invite link with code ${activeCode}. It has been filled into the referral field below so your referring ambassador gets credit when you create your account.`
                                : `Your saved ambassador referral code ${activeCode} has been filled into the referral field below.`}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            set("referred_by", "")
                            setReferralSource(null)
                            try {
                                localStorage.removeItem("nursify_ref")
                            } catch {
                                // ignore
                            }
                        }}
                        className="rounded-lg border border-brand-200 bg-white px-2.5 py-1 text-xs font-semibold text-brand-700 hover:bg-brand-100 shrink-0"
                    >
                        Remove
                    </button>
                </div>
            )}

            <form onSubmit={onSubmit} className="space-y-6">
                <div className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Personal Information</h3>
                    <Input
                        label="Full name"
                        type="text"
                        required
                        autoComplete="name"
                        value={form.full_name}
                        onChange={(e) => set("full_name", e.target.value)}
                        placeholder="Ama Mensah"
                        error={fieldError("full_name")}
                        disabled={submitting}
                    />
                    <Input
                        label="Email address"
                        type="email"
                        required
                        autoComplete="email"
                        value={form.email}
                        onChange={(e) => set("email", e.target.value)}
                        placeholder="you@example.com"
                        error={fieldError("email")}
                        disabled={submitting}
                    />
                    <Input
                        label="Phone number"
                        type="tel"
                        required
                        autoComplete="tel"
                        value={form.phone_number}
                        onChange={(e) => set("phone_number", e.target.value)}
                        placeholder="0244123456"
                        helper="Used for Mobile Money and account recovery"
                        error={fieldError("phone_number")}
                        disabled={submitting}
                    />
                </div>

                <div className="space-y-4 pt-4 border-t border-border">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Academic Details</h3>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-on-surface mb-1.5">Program</label>
                            <select
                                value={form.program}
                                onChange={(e) => set("program", e.target.value as NursingProgram)}
                                disabled={submitting}
                                className="block w-full h-11 rounded-lg border border-border bg-white px-3.5 text-sm text-on-surface focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:opacity-60"
                            >
                                <option value="GENERAL">RGN (General Nursing)</option>
                                <option value="MIDWIFERY">RM (Midwifery)</option>
                                <option value="PSYCHIATRIC">RPN (Psychiatric)</option>
                                <option value="COMMUNITY">CHN (Community Health)</option>
                                <option value="NAC">NAC (Nurse Assistant Clinical)</option>
                                <option value="NAP">NAP (Nurse Assistant Preventive)</option>
                            </select>
                            {fieldError("program") && <p className="mt-1.5 text-sm text-danger-700">{fieldError("program")}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-on-surface mb-1.5">Level</label>
                            <select
                                value={form.level}
                                onChange={(e) => set("level", e.target.value as "100" | "200" | "300")}
                                disabled={submitting}
                                className="block w-full h-11 rounded-lg border border-border bg-white px-3.5 text-sm text-on-surface focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:opacity-60"
                            >
                                <option value="100">Level 100</option>
                                <option value="200">Level 200</option>
                                {form.program !== "NAC" && form.program !== "NAP" && (
                                    <option value="300">Level 300</option>
                                )}
                            </select>
                            {(form.program === "NAC" || form.program === "NAP") && (
                                <p className="mt-1 text-xs text-on-surface-muted">2-year N&amp;MC certificate (Level 100–200)</p>
                            )}
                            {fieldError("level") && <p className="mt-1.5 text-sm text-danger-700">{fieldError("level")}</p>}
                        </div>
                    </div>
                    <Input
                        label="Institution"
                        type="text"
                        value={form.institution}
                        onChange={(e) => set("institution", e.target.value)}
                        placeholder="Korle Bu Nursing Training College"
                        error={fieldError("institution")}
                        disabled={submitting}
                    />
                    <Input
                        label="Referral code (optional)"
                        type="text"
                        value={form.referred_by}
                        onChange={(e) => set("referred_by", e.target.value.toUpperCase())}
                        placeholder="e.g. SYNTRA-20"
                        helper="Auto-filled from an invite link, or enter a friend's referral code"
                        error={fieldError("referred_by")}
                        disabled={submitting}
                    />
                </div>

                <div className="space-y-4 pt-4 border-t border-border">
                    <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Security</h3>
                    <Input
                        label="Password"
                        type="password"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={form.password}
                        onChange={(e) => set("password", e.target.value)}
                        placeholder="At least 8 characters"
                        error={fieldError("password")}
                        disabled={submitting}
                    />
                    <Input
                        label="Confirm password"
                        type="password"
                        required
                        minLength={8}
                        autoComplete="new-password"
                        value={form.password_confirm}
                        onChange={(e) => set("password_confirm", e.target.value)}
                        placeholder="Repeat password"
                        error={fieldError("password_confirm")}
                        disabled={submitting}
                    />
                </div>

                {error && <Alert variant="danger">{error}</Alert>}

                <Button type="submit" fullWidth loading={submitting} size="lg" disabled={submitting} className="mt-2">
                    {submitting ? "Creating account…" : "Create free account"}
                </Button>
            </form>

            <div className="mt-8 text-center text-sm text-on-surface-muted">
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-brand-700 hover:text-brand-800 hover:underline">
                    Log in
                </Link>
            </div>
        </AuthLayout>
    )
}
