import { useEffect, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import { AxiosError } from "axios"

import { useAuth } from "../contexts/AuthContext"
import AppShell from "../components/shell/AppShell"
import Alert from "../components/ui/Alert"
import Avatar from "../components/ui/Avatar"
import Badge from "../components/ui/Badge"
import Button from "../components/ui/Button"
import Input from "../components/ui/Input"
import api from "../api/client"

function formatDateGB(value?: string | null): string {
    if (!value) return "—"
    const parsed = new Date(value)
    return Number.isNaN(parsed.getTime()) ? "—" : parsed.toLocaleDateString("en-GB")
}


function ProfileInstallCard() {
    const [installed, setInstalled] = useState(() => {
        try {
            return (
                window.matchMedia("(display-mode: standalone)").matches ||
                Boolean((window.navigator as any).standalone) ||
                localStorage.getItem("nursify_known_installed") === "1"
            )
        } catch {
            return false
        }
    })
    const [statusNote, setStatusNote] = useState<string | null>(null)

    useEffect(() => {
        const onInstalled = () => {
            setInstalled(true)
            try {
                localStorage.setItem("nursify_known_installed", "1")
            } catch {
                // ignore
            }
        }
        window.addEventListener("appinstalled", onInstalled)
        window.addEventListener("nursify:app-installed", onInstalled)
        return () => {
            window.removeEventListener("appinstalled", onInstalled)
            window.removeEventListener("nursify:app-installed", onInstalled)
        }
    }, [])

    const handleInstallClick = async () => {
        const promptEvent = (window as any).__deferredInstallPrompt
        if (promptEvent && typeof promptEvent.prompt === "function") {
            try {
                await promptEvent.prompt()
                const choice = await promptEvent.userChoice
                if (choice && choice.outcome === "accepted") {
                    ;(window as any).__deferredInstallPrompt = null
                    setInstalled(true)
                    try {
                        localStorage.setItem("nursify_known_installed", "1")
                    } catch {
                        // ignore
                    }
                }
                return
            } catch {
                // fallback below
            }
        }
        setStatusNote("Android: tap browser menu (⋮) → Install app. iPhone: open in Safari → Share (↑) → Add to Home Screen.")
    }

    if (installed) return null

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">Install NursifyGH App</p>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                    {statusNote || "Keep NursifyGH on your home screen for quick access."}
                </p>
            </div>
            <button
                type="button"
                onClick={handleInstallClick}
                className="shrink-0 rounded-xl bg-teal-700 hover:bg-teal-800 px-3.5 py-2 text-xs sm:text-sm font-bold text-white transition-colors"
            >
                Install App
            </button>
        </div>
    )
}

const GHANA_INSTITUTIONS = [
    "37 Military Hospital NMTC",
    "Agogo Presbyterian NMTC",
    "Akosombo VRA NMTC",
    "All Nations University, Koforidua",
    "Anglican University College of Technology (ANGUTECH), Nkoranza",
    "Ankaful Psychiatric Nurses Training College",
    "Apam Catholic NMTC",
    "Asankrangwa Catholic NMTC",
    "Assin Foso St. Francis Xavier NMTC",
    "Atebubu NMTC",
    "Atibie NMTC (Kwahu)",
    "Battor Catholic NMTC",
    "Bawku Presbyterian NMTC",
    "Bekwai SDA NMTC",
    "Bibiani NMTC",
    "Bole NMTC",
    "Catholic University of Ghana (CUG), Fiapre-Sunyani",
    "Central University, Miotso",
    "Christian Service University (CSU), Kumasi",
    "CK Tedam University of Technology and Applied Sciences (CKT-UTAS), Navrongo",
    "Dadiesoaba NMTC",
    "Damongo NMTC",
    "Dormaa Presbyterian NMTC",
    "Dunkwa-on-Offin NMTC",
    "Ensign Global College, Kpong",
    "Esiama Community Health Nursing Training School",
    "Family Health University College, Teshie-Accra",
    "Fomena Community Health Nursing Training School",
    "Garden City University College (GCUC), Kenyase-Kumasi",
    "Ghana Christian University College, Amrahia",
    "Goaso NMTC",
    "Gushegu NMTC",
    "Hohoe Midwifery Training School",
    "Holy Family NMTC, Berekum",
    "Holy Family NMTC, Nkawkaw",
    "Holy Family NMTC, Techiman",
    "Islamic University College, Ghana (IUCG)",
    "Jirapa NMTC",
    "Keta NMTC",
    "Kibi NMTC",
    "Kokofu NMTC",
    "Korle Bu NMTC",
    "Krachi NMTC",
    "Kumasi NMTC (KATH)",
    "Kwadaso SDA NMTC",
    "Kwame Nkrumah University of Science and Technology (KNUST), Kumasi",
    "Lawra NMTC",
    "Maamobi General Hospital NMTC",
    "Methodist University Ghana, Dansoman",
    "Midwifery Training School, Kumasi",
    "Nalerigu College of Nursing & Midwifery",
    "Nandom NMTC",
    "Narh-Bita College of Nursing, Tema",
    "Navrongo Community Health Nursing Training School",
    "Nightingale School of Nursing, Accra",
    "Nkawie-Toase NMTC",
    "Nkwanta NMTC",
    "NMTC Bolgatanga",
    "NMTC Cape Coast",
    "NMTC Ho",
    "NMTC Koforidua",
    "NMTC Mampong-Ashanti",
    "NMTC Tamale",
    "NMTC Wa",
    "Oda Community Health Nursing Training School",
    "Offinso St. Patrick's NMTC",
    "Pantang Nurses Training College",
    "Pentecost University, Sowutuom",
    "Presbyterian University, Ghana (Asante Akyem)",
    "Ridge (Greater Accra Regional) NMTC",
    "Sampa NMTC",
    "SD Dombo University of Business and Integrated Development Studies (UBIDS), Wa",
    "Sefwi Wiawso NMTC",
    "Sekondi NMTC",
    "St. John of God NMTC, Duayaw Nkwanta",
    "St. Karol School of Nursing, Weija-Accra",
    "St. Martin's NMTC, Agormanya",
    "Sunyani NMTC",
    "Tamale Community Health Nursing Training School",
    "Tarkwa Midwifery Training School",
    "Tema General Hospital NMTC",
    "Tepa NMTC",
    "Teshie NMTC",
    "Tumu NMTC",
    "Twifo Praso NMTC",
    "University for Development Studies (UDS), Tamale",
    "University of Cape Coast (UCC), Cape Coast",
    "University of Energy and Natural Resources (UENR), Sunyani",
    "University of Ghana (UG), Legon",
    "Valley View University (VVU), Oyibi",
    "Walewale NMTC",
    "Wenchi Methodist NMTC",
    "West End University College, Weija-Accra",
    "Western Hills School of Nursing, Accra",
    "Winneba Community Health Nursing Training School",
    "Wisconsin International University College, Accra",
    "Yeji Matthias NMTC",
    "Yendi College of Health Sciences",
    "Zuarungu NMTC",
]

export default function ProfilePage() {
    const { user, setUser } = useAuth()
    const [editing, setEditing] = useState(false)
    const [fullName, setFullName] = useState("")
    const [email, setEmail] = useState("")
    const [phoneNumber, setPhoneNumber] = useState("")
    const [institution, setInstitution] = useState("")
    const [saving, setSaving] = useState(false)
    const [saveError, setSaveError] = useState<string | null>(null)
    const [saveSuccess, setSaveSuccess] = useState(false)

    useEffect(() => {
        if (user && !editing) {
            setFullName(user.full_name || "")
            setEmail(user.email || "")
            setPhoneNumber(user.phone_number || "")
            setInstitution(user.institution || "")
        }
    }, [user, editing])

    if (!user) return null

    const missingDetails = !user.institution?.trim() || !user.phone_number?.trim()

    function startEditing() {
        if (!user) return
        setFullName(user.full_name || "")
        setEmail(user.email || "")
        setPhoneNumber(user.phone_number || "")
        setInstitution(user.institution || "")
        setSaveError(null)
        setSaveSuccess(false)
        setEditing(true)
    }

    function cancelEditing() {
        setEditing(false)
        setSaveError(null)
    }

    async function handleProfileSave(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setSaveError(null)
        setSaveSuccess(false)

        if (fullName.trim().length < 2) {
            setSaveError("Please enter your full name.")
            return
        }
        if (!email.trim()) {
            setSaveError("Email address is required.")
            return
        }

        setSaving(true)
        try {
            const res = await api.patch("/accounts/me/", {
                full_name: fullName.trim(),
                email: email.trim().toLowerCase(),
                phone_number: phoneNumber.trim(),
                institution: institution.trim(),
            })
            setUser(res.data)
            setEditing(false)
            setSaveSuccess(true)
        } catch (err) {
            if (err instanceof AxiosError && err.response?.data) {
                const data = err.response.data as Record<string, unknown>
                if (typeof data.detail === "string") {
                    setSaveError(data.detail)
                } else {
                    const firstFieldErr = ["email", "phone_number", "institution", "full_name", "program"]
                        .map((k) => data[k])
                        .find((v) => Array.isArray(v) && v.length > 0) as unknown[] | undefined
                    if (firstFieldErr) {
                        setSaveError(String(firstFieldErr[0]))
                    } else {
                        setSaveError("Could not update profile details. Please check your entries.")
                    }
                }
            } else {
                setSaveError("Network error. Please check your connection and try again.")
            }
        } finally {
            setSaving(false)
        }
    }

    return (
        <AppShell>
            <div className="max-w-2xl space-y-6 pb-20 sm:pb-6">
                <ProfileInstallCard />
                <div>
                    <h1 className="text-h1">Profile</h1>
                    <p className="mt-1 text-body-sm text-on-surface-muted">
                        Your account, training details, and subscription status.
                    </p>
                </div>

                {missingDetails && !editing && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="min-w-0">
                            <p className="text-sm font-bold text-amber-900">Complete your student profile</p>
                            <p className="text-xs text-amber-800 mt-0.5">
                                Add your school/institution, active phone number, and real email so you appear on your college leaderboard and receive exam updates.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={startEditing}
                            className="shrink-0 rounded-lg bg-amber-700 hover:bg-amber-800 px-3.5 py-2 text-xs font-bold text-white transition-colors"
                        >
                            Update Details
                        </button>
                    </div>
                )}

                {/* Account info card */}
                <div className="rounded-xl border border-border bg-white p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-4 min-w-0">
                            <Avatar name={user.full_name} size="lg" />
                            <div className="min-w-0 flex-1">
                                <h2 className="text-h3 truncate">{user.full_name}</h2>
                                <p className="text-body-sm text-on-surface-muted truncate">{user.email}</p>
                            </div>
                        </div>
                        {!editing && (
                            <Button type="button" variant="secondary" size="sm" onClick={startEditing}>
                                Edit Details
                            </Button>
                        )}
                    </div>

                    {saveSuccess && !editing && (
                        <div className="mt-4">
                            <Alert variant="success">Your profile details have been updated.</Alert>
                        </div>
                    )}

                    {editing ? (
                        <form onSubmit={handleProfileSave} className="mt-6 space-y-4 border-t border-border pt-5">
                            {saveError && <Alert variant="danger">{saveError}</Alert>}

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label="Full name"
                                    type="text"
                                    value={fullName}
                                    onChange={(e) => setFullName(e.target.value)}
                                    required
                                    disabled={saving}
                                />
                                <Input
                                    label="Email address"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    required
                                    disabled={saving}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <Input
                                    label="School / Institution"
                                    type="text"
                                    list="profile-ghana-institutions"
                                    value={institution}
                                    onChange={(e) => setInstitution(e.target.value)}
                                    placeholder="e.g. College of Health, Yamfo"
                                    disabled={saving}
                                />
                                <datalist id="profile-ghana-institutions">
                                    {GHANA_INSTITUTIONS.map((inst) => (
                                        <option key={inst} value={inst} />
                                    ))}
                                </datalist>

                                <Input
                                    label="Phone / WhatsApp number"
                                    type="tel"
                                    value={phoneNumber}
                                    onChange={(e) => setPhoneNumber(e.target.value)}
                                    placeholder="e.g. 0244123456"
                                    disabled={saving}
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2 rounded-lg bg-surface-subtle p-3.5 border border-border">
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted">
                                        Programme (Locked)
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-on-surface">
                                        {user.program_display || "—"}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-on-surface-muted">
                                        Locked to your registered programme
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-muted">
                                        Academic Level
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-on-surface">
                                        {user.level_display || "—"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-2.5 pt-2">
                                <Button type="button" variant="secondary" onClick={cancelEditing} disabled={saving}>
                                    Cancel
                                </Button>
                                <Button type="submit" loading={saving}>
                                    Save Changes
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <dl className="mt-6 grid gap-4 sm:grid-cols-2 text-body-sm border-t border-border pt-5">
                            <div>
                                <dt className="text-caption">Level</dt>
                                <dd className="mt-1 font-medium text-on-surface">{user.level_display || "—"}</dd>
                            </div>
                            <div>
                                <dt className="text-caption">Program</dt>
                                <dd className="mt-1 font-medium text-on-surface">{user.program_display || "—"}</dd>
                            </div>
                            <div>
                                <dt className="text-caption">Institution</dt>
                                <dd className="mt-1 font-medium text-on-surface">
                                    {user.institution || "—"}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-caption">Phone</dt>
                                <dd className="mt-1 font-medium text-on-surface">
                                    {user.phone_number || "—"}
                                </dd>
                            </div>
                            <div className="sm:col-span-2">
                                <dt className="text-caption">Member since</dt>
                                <dd className="mt-1 font-medium text-on-surface">
                                    {formatDateGB(user.date_joined)}
                                </dd>
                            </div>
                        </dl>
                    )}
                </div>

                {/* Subscription card */}
                <div className="rounded-xl border border-border bg-white p-5 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <h2 className="text-h4">Subscription</h2>
                            <p className="mt-1 text-body-sm text-on-surface-muted">
                                {user.has_active_subscription
                                    ? "Your semester pass is active for study tools and care plans."
                                    : "Activate a pass for full access to question banks, care plans, and study tools."}
                            </p>
                        </div>
                        {user.has_active_subscription ? (
                            <Badge variant="success">Active</Badge>
                        ) : (
                            <Badge variant="danger">Not subscribed</Badge>
                        )}
                    </div>

                    {user.has_active_subscription && user.subscription_expires_at ? (
                        <p className="mt-4 text-body-sm text-on-surface">
                            Expires{" "}
                            <span className="font-medium">
                                {formatDateGB(user.subscription_expires_at)}
                            </span>
                        </p>
                    ) : !user.has_active_subscription ? (
                        <div className="mt-4">
                            <Link
                                to="/subscribe"
                                className="inline-flex items-center text-body-sm font-medium text-brand-700 hover:underline"
                            >
                                View subscription options →
                            </Link>
                        </div>
                    ) : null}
                </div>

                {/* Change password card */}
                <ChangePasswordCard />
            </div>
        </AppShell>
    )
}

function ChangePasswordCard() {
    const [current, setCurrent] = useState("")
    const [next, setNext] = useState("")
    const [confirm, setConfirm] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setError(null)
        setSuccess(false)

        if (next.length < 8) {
            setError("New password must be at least 8 characters.")
            return
        }

        if (next !== confirm) {
            setError("New passwords do not match.")
            return
        }

        if (current && next === current) {
            setError("Choose a new password different from your current password.")
            return
        }

        setSubmitting(true)
        try {
            await api.post("/accounts/password/change/", {
                current_password: current,
                new_password: next,
            })
            setSuccess(true)
            setCurrent("")
            setNext("")
            setConfirm("")
        } catch (err) {
            if (err instanceof AxiosError && err.response?.data) {
                const data = err.response.data as Record<string, unknown>
                if (typeof data.detail === "string") {
                    setError(data.detail)
                } else if (Array.isArray(data.current_password)) {
                    setError(String(data.current_password[0]))
                } else if (Array.isArray(data.new_password)) {
                    setError(String(data.new_password[0]))
                } else {
                    setError("Could not update password. Please try again.")
                }
            } else {
                setError("Network error. Please try again.")
            }
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="rounded-xl border border-border bg-white p-5 sm:p-6">
            <h2 className="text-h4">Change password</h2>
            <p className="mt-1 text-body-sm text-on-surface-muted">
                Enter your current password and choose a new one.
            </p>

            <form onSubmit={onSubmit} className="mt-4 space-y-4">
                <Input
                    label="Current password"
                    type="password"
                    required
                    autoComplete="current-password"
                    value={current}
                    onChange={(e) => setCurrent(e.target.value)}
                    placeholder="Your current password"
                />
                <Input
                    label="New password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={next}
                    onChange={(e) => setNext(e.target.value)}
                    placeholder="At least 8 characters"
                />
                <Input
                    label="Confirm new password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    placeholder="Repeat new password"
                />

                {error && <Alert variant="danger">{error}</Alert>}
                {success && (
                    <Alert variant="success">Password changed successfully.</Alert>
                )}

                <Button type="submit" loading={submitting}>
                    {submitting ? "Updating…" : "Update password"}
                </Button>
            </form>
        </div>
    )
}