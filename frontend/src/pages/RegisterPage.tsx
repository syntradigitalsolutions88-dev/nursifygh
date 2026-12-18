import { useEffect, useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom"
import { AxiosError } from "axios"

import AuthLayout from "../components/shell/AuthLayout"
import Alert from "../components/ui/Alert"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import { useAuth } from "../contexts/AuthContext"
import { isAlliedHealthProgram, type NursingProgram, type StudentLevel } from "../types/api"

type FieldErrors = Record<string, string[]>

export default function RegisterPage() {
    const { register } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [searchParams] = useSearchParams()

    const [form, setForm] = useState({
        email: "",
        full_name: "",
        phone_number: "",
        level: "100" as "100" | "200" | "300" | "400",
        program: "GENERAL" as NursingProgram,
        institution: "",
        password: "",
        password_confirm: "",
        referred_by: "",
    })
    const [referralSource, setReferralSource] = useState<"url" | "saved" | null>(null)
    const [track, setTrack] = useState<"nursing" | "allied">("nursing")

    function handleSelectTrack(nextTrack: "nursing" | "allied") {
        setTrack(nextTrack)
        setForm((f) => {
            if (nextTrack === "allied") {
                const nextProg = (isAlliedHealthProgram(f.program) ? f.program : "HIM") as NursingProgram
                return { ...f, program: nextProg }
            }
            const nextProg = (!isAlliedHealthProgram(f.program) ? f.program : "GENERAL") as NursingProgram
            let nextLevel = f.level
            if ((nextProg === "NAC" || nextProg === "NAP") && (nextLevel === "300" || nextLevel === "400")) {
                nextLevel = "100"
            } else if (nextLevel === "400") {
                nextLevel = "300"
            }
            return { ...f, program: nextProg, level: nextLevel }
        })
    }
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
            if (key === "program") {
                const nextProg = String(value)
                if ((nextProg === "NAC" || nextProg === "NAP") && (f.level === "300" || f.level === "400")) {
                    updated.level = "100"
                } else if (!isAlliedHealthProgram(nextProg) && f.level === "400") {
                    updated.level = "300"
                }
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
            let nextUrl = "/dashboard"
            try {
                sessionStorage.setItem("nursify_just_registered", "1")
                const candidate = (location.state as { from?: string } | null)?.from || searchParams.get("next") || sessionStorage.getItem("nursify_post_auth_redirect") || ""
                sessionStorage.removeItem("nursify_post_auth_redirect")
                if (candidate.startsWith("/") && !candidate.startsWith("/login") && !candidate.startsWith("/register")) nextUrl = candidate
            } catch {}
            navigate(nextUrl, { replace: true })
        } catch (err) {
            if (err instanceof AxiosError) {
                const status = err?.status ?? err?.response?.status
                if (status === 503 || status === 502) {
                    setError("Server is starting up or temporarily busy. Wait 30 seconds and try again.")
                } else if (status === 429) {
                    setError("Too many requests or security check triggered. Wait a moment and retry.")
                } else if (err.response?.status === 400) {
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Academic Details</h3>
                        <div className="inline-flex rounded-lg border border-border bg-surface-muted p-0.5">
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleSelectTrack("nursing")}
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                                    track === "nursing"
                                        ? "bg-brand-600 text-white shadow-2xs"
                                        : "text-on-surface-muted hover:text-on-surface"
                                }`}
                            >
                                Nursing &amp; Midwifery
                            </button>
                            <button
                                type="button"
                                disabled={submitting}
                                onClick={() => handleSelectTrack("allied")}
                                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                                    track === "allied"
                                        ? "bg-brand-600 text-white shadow-2xs"
                                        : "text-on-surface-muted hover:text-on-surface"
                                }`}
                            >
                                Allied Health
                            </button>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-on-surface mb-1.5">Program</label>
                            <select
                                value={form.program}
                                onChange={(e) => set("program", e.target.value as NursingProgram)}
                                disabled={submitting}
                                className="block w-full h-11 rounded-lg border border-border bg-white px-3.5 text-sm text-on-surface focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:opacity-60"
                            >
                                {track === "nursing" ? (
                                    <>
                                        <option value="GENERAL">RGN (General Nursing)</option>
                                        <option value="MIDWIFERY">RM (Midwifery)</option>
                                        <option value="PSYCHIATRIC">RPN (Psychiatric)</option>
                                        <option value="COMMUNITY">CHN (Community Health)</option>
                                        <option value="NAC">NAC (Nurse Assistant Clinical)</option>
                                        <option value="NAP">NAP (Nurse Assistant Preventive)</option>
                                    </>
                                ) : (
                                    <>
                                        <option value="HIM">B.Sc. Health Information Management (HIM)</option>
                                        <option value="DCE">B.Sc. Disease Control &amp; Epidemiology</option>
                                        <option value="HP">B.Sc. Health Promotion</option>
                                        <option value="NUT">B.Sc. Community Health Nutrition</option>
                                        <option value="MLS">B.Sc. Medical Laboratory Sciences</option>
                                        <option value="CMH">B.Sc. Community Mental Health</option>
                                        <option value="PA">B.Sc. Physician Assistantship</option>
                                    </>
                                )}
                            </select>
                            {fieldError("program") && <p className="mt-1.5 text-sm text-danger-700">{fieldError("program")}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-on-surface mb-1.5">Level</label>
                            <select
                                value={form.level}
                                onChange={(e) => set("level", e.target.value as "100" | "200" | "300" | "400")}
                                disabled={submitting}
                                className="block w-full h-11 rounded-lg border border-border bg-white px-3.5 text-sm text-on-surface focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:opacity-60"
                            >
                                <option value="100">Level 100</option>
                                <option value="200">Level 200</option>
                                {form.program !== "NAC" && form.program !== "NAP" && (
                                    <option value="300">Level 300</option>
                                )}
                                {isAlliedHealthProgram(form.program) && (
                                    <option value="400">Level 400</option>
                                )}
                            </select>
                            {(form.program === "NAC" || form.program === "NAP") && (
                                <p className="mt-1 text-xs text-on-surface-muted">2-year N&amp;MC certificate (Level 100–200)</p>
                            )}
                            {isAlliedHealthProgram(form.program) && (
                                <p className="mt-1 text-xs text-on-surface-muted">4-year B.Sc. programme (Level 100–400)</p>
                            )}
                            {fieldError("level") && <p className="mt-1.5 text-sm text-danger-700">{fieldError("level")}</p>}
                        </div>
                    </div>
                    <Input
                        label="Institution"
                        type="text"
                        list="ghana-institutions-list"
                        value={form.institution}
                        onChange={(e) => set("institution", e.target.value)}
                        placeholder={track === "allied" ? "e.g. College of Health, Yamfo" : "e.g. Holy Family NMTC, Berekum"}
                        error={fieldError("institution")}
                        disabled={submitting}
                    />
                    <datalist id="ghana-institutions-list">
                        <option value="37 Military Hospital NMTC" />
                        <option value="Agogo Presbyterian NMTC" />
                        <option value="Akosombo VRA NMTC" />
                        <option value="All Nations University, Koforidua" />
                        <option value="Anglican University College of Technology (ANGUTECH), Nkoranza" />
                        <option value="Ankaful Psychiatric Nurses Training College" />
                        <option value="Apam Catholic NMTC" />
                        <option value="Asankrangwa Catholic NMTC" />
                        <option value="Assin Foso St. Francis Xavier NMTC" />
                        <option value="Atebubu NMTC" />
                        <option value="Atibie NMTC (Kwahu)" />
                        <option value="Battor Catholic NMTC" />
                        <option value="Bawku Presbyterian NMTC" />
                        <option value="Bekwai SDA NMTC" />
                        <option value="Bibiani NMTC" />
                        <option value="Bole NMTC" />
                        <option value="Catholic University of Ghana (CUG), Fiapre-Sunyani" />
                        <option value="Central University, Miotso" />
                        <option value="Christian Service University (CSU), Kumasi" />
                        <option value="CK Tedam University of Technology and Applied Sciences (CKT-UTAS), Navrongo" />
                        <option value="Dadiesoaba NMTC" />
                        <option value="Damongo NMTC" />
                        <option value="Dormaa Presbyterian NMTC" />
                        <option value="Dunkwa-on-Offin NMTC" />
                        <option value="Ensign Global College, Kpong" />
                        <option value="Esiama Community Health Nursing Training School" />
                        <option value="Family Health University College, Teshie-Accra" />
                        <option value="Fomena Community Health Nursing Training School" />
                        <option value="Garden City University College (GCUC), Kenyase-Kumasi" />
                        <option value="Ghana Christian University College, Amrahia" />
                        <option value="Goaso NMTC" />
                        <option value="Gushegu NMTC" />
                        <option value="Hohoe Midwifery Training School" />
                        <option value="Holy Family NMTC, Berekum" />
                        <option value="Holy Family NMTC, Nkawkaw" />
                        <option value="Holy Family NMTC, Techiman" />
                        <option value="Islamic University College, Ghana (IUCG)" />
                        <option value="Jirapa NMTC" />
                        <option value="Keta NMTC" />
                        <option value="Kibi NMTC" />
                        <option value="Kokofu NMTC" />
                        <option value="Korle Bu NMTC" />
                        <option value="Krachi NMTC" />
                        <option value="Kumasi NMTC (KATH)" />
                        <option value="Kwadaso SDA NMTC" />
                        <option value="Kwame Nkrumah University of Science and Technology (KNUST), Kumasi" />
                        <option value="Lawra NMTC" />
                        <option value="Maamobi General Hospital NMTC" />
                        <option value="Methodist University Ghana, Dansoman" />
                        <option value="Midwifery Training School, Kumasi" />
                        <option value="Nalerigu College of Nursing & Midwifery" />
                        <option value="Nandom NMTC" />
                        <option value="Narh-Bita College of Nursing, Tema" />
                        <option value="Navrongo Community Health Nursing Training School" />
                        <option value="Nightingale School of Nursing, Accra" />
                        <option value="Nkawie-Toase NMTC" />
                        <option value="Nkwanta NMTC" />
                        <option value="NMTC Bolgatanga" />
                        <option value="NMTC Cape Coast" />
                        <option value="NMTC Ho" />
                        <option value="NMTC Koforidua" />
                        <option value="NMTC Mampong-Ashanti" />
                        <option value="NMTC Tamale" />
                        <option value="NMTC Wa" />
                        <option value="Oda Community Health Nursing Training School" />
                        <option value="Offinso St. Patrick's NMTC" />
                        <option value="Pantang Nurses Training College" />
                        <option value="Pentecost University, Sowutuom" />
                        <option value="Presbyterian University, Ghana (Asante Akyem)" />
                        <option value="Ridge (Greater Accra Regional) NMTC" />
                        <option value="Sampa NMTC" />
                        <option value="SD Dombo University of Business and Integrated Development Studies (UBIDS), Wa" />
                        <option value="Sefwi Wiawso NMTC" />
                        <option value="Sekondi NMTC" />
                        <option value="St. John of God NMTC, Duayaw Nkwanta" />
                        <option value="St. Karol School of Nursing, Weija-Accra" />
                        <option value="St. Martin's NMTC, Agormanya" />
                        <option value="Sunyani NMTC" />
                        <option value="Tamale Community Health Nursing Training School" />
                        <option value="Tarkwa Midwifery Training School" />
                        <option value="Tema General Hospital NMTC" />
                        <option value="Tepa NMTC" />
                        <option value="Teshie NMTC" />
                        <option value="Tumu NMTC" />
                        <option value="Twifo Praso NMTC" />
                        <option value="University for Development Studies (UDS), Tamale" />
                        <option value="University of Cape Coast (UCC), Cape Coast" />
                        <option value="University of Energy and Natural Resources (UENR), Sunyani" />
                        <option value="University of Ghana (UG), Legon" />
                        <option value="Valley View University (VVU), Oyibi" />
                        <option value="Walewale NMTC" />
                        <option value="Wenchi Methodist NMTC" />
                        <option value="West End University College, Weija-Accra" />
                        <option value="Western Hills School of Nursing, Accra" />
                        <option value="Winneba Community Health Nursing Training School" />
                        <option value="Wisconsin International University College, Accra" />
                        <option value="Yeji Matthias NMTC" />
                        <option value="Yendi College of Health Sciences" />
                        <option value="Zuarungu NMTC" />
                    </datalist>
                    {referralSource ? (
                        <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/70 px-3.5 py-2.5">
                            <span className="text-xs font-medium text-emerald-900">✓ Invite code applied</span>
                            <span className="font-mono text-xs font-bold text-emerald-800">{activeCode}</span>
                        </div>
                    ) : (
                        <Input
                            label="Referral code (optional)"
                            type="text"
                            value={form.referred_by}
                            onChange={(e) => set("referred_by", e.target.value.toUpperCase())}
                            placeholder="e.g. NURSE25"
                            helper="Enter a classmate or ambassador code if you have one"
                            error={fieldError("referred_by")}
                            disabled={submitting}
                        />
                    )}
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
