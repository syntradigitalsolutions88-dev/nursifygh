import { useEffect, useMemo, useState } from "react"
import { useAuth } from "../contexts/AuthContext"

export interface CollegeRank {
    rank: number
    college_name: string
    region: string
    attempts: number
    total_xp: number
    avg_pct: number
}

export type FridayActivityMode = "friday_cup" | "friday_lightning" | "friday_ward"

const GHANA_NURSING_SCHOOLS: Array<{ name: string; region: string }> = [
    { name: "University of Energy and Natural Resources (UENR), Sunyani", region: "Bono" },
    { name: "University of Ghana (UG), Legon", region: "Greater Accra" },
    { name: "Kwame Nkrumah University of Science and Technology (KNUST), Kumasi", region: "Ashanti" },
    { name: "University of Cape Coast (UCC), Cape Coast", region: "Central" },
    { name: "University for Development Studies (UDS), Tamale", region: "Northern" },
    { name: "University of Health and Allied Sciences (UHAS), Ho", region: "Volta" },
    { name: "Catholic University of Ghana (CUG), Fiapre-Sunyani", region: "Bono" },
    { name: "Presbyterian University, Ghana (Asante Akyem)", region: "Ashanti" },
    { name: "Valley View University (VVU), Oyibi", region: "Greater Accra" },
    { name: "Pentecost University, Sowutuom", region: "Greater Accra" },
    { name: "Central University, Miotso", region: "Greater Accra" },
    { name: "Garden City University College (GCUC), Kenyase-Kumasi", region: "Ashanti" },
    { name: "Christian Service University (CSU), Kumasi", region: "Ashanti" },
    { name: "Wisconsin International University College, Accra", region: "Greater Accra" },
    { name: "Methodist University Ghana, Dansoman", region: "Greater Accra" },
    { name: "All Nations University, Koforidua", region: "Eastern" },
    { name: "Islamic University College, Ghana (IUCG)", region: "Greater Accra" },
    { name: "Ghana Christian University College, Amrahia", region: "Greater Accra" },
    { name: "Ensign Global College, Kpong", region: "Eastern" },
    { name: "CK Tedam University of Technology and Applied Sciences (CKT-UTAS), Navrongo", region: "Upper East" },
    { name: "SD Dombo University of Business and Integrated Development Studies (UBIDS), Wa", region: "Upper West" },
    { name: "Holy Family NMTC, Berekum", region: "Bono" },
    { name: "Sunyani NMTC", region: "Bono" },
    { name: "Dormaa Presbyterian NMTC", region: "Bono" },
    { name: "Sampa NMTC", region: "Bono" },
    { name: "Wenchi Methodist NMTC", region: "Bono" },
    { name: "Holy Family NMTC, Techiman", region: "Bono East" },
    { name: "Kintampo College of Health & Well-Being (CoHK)", region: "Bono East" },
    { name: "Atebubu NMTC", region: "Bono East" },
    { name: "Yeji Matthias NMTC", region: "Bono East" },
    { name: "College of Health, Yamfo (CoHY)", region: "Ahafo" },
    { name: "Goaso NMTC", region: "Ahafo" },
    { name: "Dadiesoaba NMTC", region: "Ahafo" },
    { name: "St. John of God NMTC, Duayaw Nkwanta", region: "Ahafo" },
    { name: "Korle Bu NMTC", region: "Greater Accra" },
    { name: "37 Military Hospital NMTC", region: "Greater Accra" },
    { name: "Pantang Nurses Training College", region: "Greater Accra" },
    { name: "Ridge (Greater Accra Regional) NMTC", region: "Greater Accra" },
    { name: "Tema General Hospital NMTC", region: "Greater Accra" },
    { name: "Teshie NMTC", region: "Greater Accra" },
    { name: "Maamobi General Hospital NMTC", region: "Greater Accra" },
    { name: "Narh-Bita College of Nursing, Tema", region: "Greater Accra" },
    { name: "Nightingale School of Nursing, Accra", region: "Greater Accra" },
    { name: "Western Hills School of Nursing, Accra", region: "Greater Accra" },
    { name: "Kumasi NMTC (KATH)", region: "Ashanti" },
    { name: "Midwifery Training School, Kumasi", region: "Ashanti" },
    { name: "Agogo Presbyterian NMTC", region: "Ashanti" },
    { name: "NMTC Mampong-Ashanti", region: "Ashanti" },
    { name: "Offinso St. Patrick's NMTC", region: "Ashanti" },
    { name: "Bekwai SDA NMTC", region: "Ashanti" },
    { name: "Kokofu NMTC", region: "Ashanti" },
    { name: "Nkawie-Toase NMTC", region: "Ashanti" },
    { name: "Tepa NMTC", region: "Ashanti" },
    { name: "Kwadaso SDA NMTC", region: "Ashanti" },
    { name: "NMTC Cape Coast", region: "Central" },
    { name: "Ankaful Psychiatric Nurses Training College", region: "Central" },
    { name: "Winneba Community Health Nursing Training School", region: "Central" },
    { name: "Dunkwa-on-Offin NMTC", region: "Central" },
    { name: "Assin Foso St. Francis Xavier NMTC", region: "Central" },
    { name: "Twifo Praso NMTC", region: "Central" },
    { name: "Apam Catholic NMTC", region: "Central" },
    { name: "NMTC Koforidua", region: "Eastern" },
    { name: "Atibie NMTC (Kwahu)", region: "Eastern" },
    { name: "Oda Community Health Nursing Training School", region: "Eastern" },
    { name: "Akosombo VRA NMTC", region: "Eastern" },
    { name: "Holy Family NMTC, Nkawkaw", region: "Eastern" },
    { name: "St. Martin's NMTC, Agormanya", region: "Eastern" },
    { name: "Kibi NMTC", region: "Eastern" },
    { name: "NMTC Ho", region: "Volta" },
    { name: "Hohoe Midwifery Training School", region: "Volta" },
    { name: "Keta NMTC", region: "Volta" },
    { name: "Battor Catholic NMTC", region: "Volta" },
    { name: "Nkwanta NMTC", region: "Oti" },
    { name: "Krachi NMTC", region: "Oti" },
    { name: "NMTC Tamale", region: "Northern" },
    { name: "Tamale Community Health Nursing Training School", region: "Northern" },
    { name: "Yendi College of Health Sciences", region: "Northern" },
    { name: "Gushegu NMTC", region: "Northern" },
    { name: "Damongo NMTC", region: "Savannah" },
    { name: "Bole NMTC", region: "Savannah" },
    { name: "Nalerigu College of Nursing & Midwifery", region: "North East" },
    { name: "Walewale NMTC", region: "North East" },
    { name: "NMTC Bolgatanga", region: "Upper East" },
    { name: "Zuarungu NMTC", region: "Upper East" },
    { name: "Bawku Presbyterian NMTC", region: "Upper East" },
    { name: "Navrongo Community Health Nursing Training School", region: "Upper East" },
    { name: "NMTC Wa", region: "Upper West" },
    { name: "Jirapa NMTC", region: "Upper West" },
    { name: "Lawra NMTC", region: "Upper West" },
    { name: "Nandom NMTC", region: "Upper West" },
    { name: "Tumu NMTC", region: "Upper West" },
    { name: "Sekondi NMTC", region: "Western" },
    { name: "Esiama Community Health Nursing Training School", region: "Western" },
    { name: "Tarkwa Midwifery Training School", region: "Western" },
    { name: "Asankrangwa Catholic NMTC", region: "Western" },
    { name: "Sefwi Wiawso NMTC", region: "Western North" },
    { name: "Bibiani NMTC", region: "Western North" },
]

function getFridayStatus() {
    const now = new Date()
    const day = now.getDay()
    if (day === 5) {
        const hrsLeft = 23 - now.getHours()
        const minsLeft = 59 - now.getMinutes()
        return { isFriday: true, label: `LIVE ALL FRIDAY • Closes in ${hrsLeft}h ${minsLeft}m` }
    }
    const daysUntil = (5 - day + 7) % 7 || 7
    const nextFri = new Date(now)
    nextFri.setDate(now.getDate() + daysUntil)
    nextFri.setHours(0, 0, 0, 0)
    const diff = Math.max(0, nextFri.getTime() - now.getTime())
    const d = Math.floor(diff / (1000 * 60 * 60 * 24))
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24)
    const m = Math.floor((diff / (1000 * 60)) % 60)
    return { isFriday: false, label: `Opens Friday 12:00 AM (${d}d ${h}h ${m}m)` }
}

interface Props {
    colleges: CollegeRank[]
    busy: boolean
    onStartFridayActivity: (activityMode: FridayActivityMode, collegeName: string, region: string) => void
}

export default function FridayShowdownSection({ colleges, busy, onStartFridayActivity }: Props) {
    const { user } = useAuth()
    const isAdmin = Boolean(user?.is_staff || user?.is_superuser)
    const [statusInfo, setStatusInfo] = useState(() => getFridayStatus())
    const [adminPreview, setAdminPreview] = useState(false)
    const [lockNotice, setLockNotice] = useState("")
    const [schoolSearch, setSchoolSearch] = useState<string>("")
    const [selectedSchool, setSelectedSchool] = useState<string>(() => {
        return (
            localStorage.getItem("nursify_friday_school") ||
            (user as { institution?: string } | null)?.institution ||
            "Holy Family NMTC, Berekum"
        )
    })

    const filteredSchools = useMemo(() => {
        const q = schoolSearch.trim().toLowerCase()
        const baseList = q
            ? GHANA_NURSING_SCHOOLS.filter(
                  (s) => s.name.toLowerCase().includes(q) || s.region.toLowerCase().includes(q)
              )
            : GHANA_NURSING_SCHOOLS
        const exists = baseList.some((s) => s.name.toLowerCase() === selectedSchool.toLowerCase())
        if (!exists && selectedSchool.trim()) {
            return [{ name: selectedSchool.trim(), region: "Ghana" }, ...baseList]
        }
        return baseList
    }, [schoolSearch, selectedSchool])

    useEffect(() => {
        const id = window.setInterval(() => setStatusInfo(getFridayStatus()), 30000)
        return () => window.clearInterval(id)
    }, [])

    const unlocked = statusInfo.isFriday || adminPreview
    const schoolObj = GHANA_NURSING_SCHOOLS.find((s) => s.name === selectedSchool) || {
        name: selectedSchool,
        region: "Ghana",
    }

    function handleSchoolSelect(val: string) {
        setSelectedSchool(val)
        localStorage.setItem("nursify_friday_school", val)
    }

    function launchActivity(mode: FridayActivityMode) {
        if (!unlocked) {
            setLockNotice(`🔒 Friday Showdown opens on Friday (${statusInfo.label}). Play 24/7 1v1 Duels meanwhile!`)
            return
        }
        setLockNotice("")
        onStartFridayActivity(mode, schoolObj.name, schoolObj.region)
    }

    function inviteSchoolmates() {
        const text =
            `🏆 FRIDAY INTER-SCHOOL N&MC SHOWDOWN ON NURSIFYGH!\n\n` +
            `Represent *${schoolObj.name}* in Friday's 20-Question Inter-College League & Clinical Speed-Fire!\n` +
            `Join here: https://nursifygh.vercel.app/leaderboard?blitz=1`
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer")
    }

    return (
        <div className="space-y-5">
            <div className="rounded-2xl bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 text-white p-5 sm:p-6 shadow-lg space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-1 text-[11px] font-extrabold text-amber-200">
                        {unlocked ? "🔥 FRIDAY SHOWDOWN LIVE NOW" : `🗓️ FRIDAYS ONLY • ${statusInfo.label}`}
                    </span>

                    {isAdmin && (
                        <button
                            type="button"
                            onClick={() => setAdminPreview((p) => !p)}
                            className="rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1 text-[11px] font-extrabold text-white"
                        >
                            {adminPreview ? "Exit Admin Preview" : "Admin: Preview Friday Mode"}
                        </button>
                    )}
                </div>

                <div>
                    <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                        Friday Inter-School League &amp; Weekly Showdown
                    </h2>
                    <p className="text-xs sm:text-sm text-emerald-100/90 mt-1 leading-relaxed">
                        Strictly timed &amp; anti-cheat monitored (leaving the screen forfeits the active question). Pick any Friday activity below to represent your college!
                    </p>
                </div>

                <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                        <label className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-200">
                            Your University or Health Training Institution
                        </label>
                        <span className="text-[10px] font-semibold text-emerald-200/80">
                            {GHANA_NURSING_SCHOOLS.length}+ Institutions
                        </span>
                    </div>
                    <input
                        type="text"
                        value={schoolSearch}
                        onChange={(e) => {
                            const val = e.target.value
                            setSchoolSearch(val)
                            const q = val.trim().toLowerCase()
                            if (q) {
                                const firstMatch = GHANA_NURSING_SCHOOLS.find(
                                    (s) => s.name.toLowerCase().includes(q) || s.region.toLowerCase().includes(q)
                                )
                                if (firstMatch) handleSchoolSelect(firstMatch.name)
                            }
                        }}
                        placeholder="Search school (e.g. UENR, KNUST, Korle Bu, Tamale, Berekum)..."
                        className="w-full rounded-xl bg-white/95 text-slate-900 placeholder:text-slate-400 px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-amber-300"
                    />
                    <select
                        value={selectedSchool}
                        onChange={(e) => handleSchoolSelect(e.target.value)}
                        className="w-full rounded-xl bg-white text-slate-900 px-3 py-2.5 text-xs sm:text-sm font-extrabold"
                    >
                        {filteredSchools.map((s) => (
                            <option key={s.name} value={s.name}>
                                {s.name} ({s.region})
                            </option>
                        ))}
                        {schoolSearch.trim() &&
                            !GHANA_NURSING_SCHOOLS.some(
                                (s) => s.name.toLowerCase() === schoolSearch.trim().toLowerCase()
                            ) && (
                                <option value={schoolSearch.trim()}>
                                    Use &quot;{schoolSearch.trim()}&quot; (Ghana)
                                </option>
                            )}
                    </select>

                    <div className="flex flex-wrap gap-2 pt-1">
                        <button
                            type="button"
                            disabled={busy}
                            onClick={() => launchActivity("friday_cup")}
                            className={`flex-1 rounded-xl font-black text-xs sm:text-sm py-3 px-4 shadow-md transition-all ${
                                unlocked
                                    ? "bg-amber-400 hover:bg-amber-300 text-slate-950"
                                    : "bg-slate-950/60 border border-white/15 text-amber-200"
                            }`}
                        >
                            {unlocked
                                ? `🏆 Start 20-Q Inter-School Cup (${schoolObj.name})`
                                : `🔒 Unlocks Friday (${statusInfo.label})`}
                        </button>
                        <button
                            type="button"
                            onClick={inviteSchoolmates}
                            className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs px-4 py-3"
                        >
                            📲 Rally Schoolmates
                        </button>
                    </div>
                </div>
            </div>

            {lockNotice && (
                <div className="rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold px-4 py-3">
                    {lockNotice}
                </div>
            )}

            {/* Interactive Friday Special Activities (All 3 Clickable) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => launchActivity("friday_cup")}
                    className="text-left rounded-2xl border border-slate-200 hover:border-emerald-500 bg-white p-4 shadow-xs transition-all space-y-1.5"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase text-emerald-700">Activity 1 • 20 Qs (10 Mins)</span>
                        <span className="text-[11px] font-black text-emerald-700">{unlocked ? "Play →" : "🔒"}</span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900">🏫 Inter-College N&amp;MC Cup</h4>
                    <p className="text-xs text-slate-500">20 high-yield licensing questions. Every verified point boosts your college&apos;s ranking.</p>
                </button>

                <button
                    type="button"
                    disabled={busy}
                    onClick={() => launchActivity("friday_lightning")}
                    className="text-left rounded-2xl border border-slate-200 hover:border-amber-500 bg-white p-4 shadow-xs transition-all space-y-1.5"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase text-amber-700">Activity 2 • 2x XP (10 Mins)</span>
                        <span className="text-[11px] font-black text-amber-700">{unlocked ? "Play →" : "🔒"}</span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900">⚡ Night Lightning Sprint</h4>
                    <p className="text-xs text-slate-500">15 rapid-fire questions with a strict 10-minute auto-submit clock and Double XP multiplier.</p>
                </button>

                <button
                    type="button"
                    disabled={busy}
                    onClick={() => launchActivity("friday_ward")}
                    className="text-left rounded-2xl border border-slate-200 hover:border-indigo-500 bg-white p-4 shadow-xs transition-all space-y-1.5"
                >
                    <div className="flex items-center justify-between">
                        <span className="text-[10px] font-extrabold uppercase text-indigo-700">Activity 3 • 15 Qs (10 Mins)</span>
                        <span className="text-[11px] font-black text-indigo-700">{unlocked ? "Play →" : "🔒"}</span>
                    </div>
                    <h4 className="text-sm font-black text-slate-900">💉 Ward &amp; Drug Calc Sprint</h4>
                    <p className="text-xs text-slate-500">Clinical triage, pharmacology dosages, IV drop rates, and emergency care.</p>
                </button>
            </div>

            {/* Real Inter-School Standings */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-black text-slate-900">
                        🏫 Live Inter-School Standings ({colleges.length})
                    </h3>
                    <span className="text-[11px] text-slate-400 font-semibold">Anti-Cheat Verified Points</span>
                </div>

                {colleges.length === 0 ? (
                    <div className="rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">
                        No Inter-School matches played yet for this week&apos;s Friday cup. Tap any Friday activity above to put <strong>{schoolObj.name}</strong> at #1!
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {colleges.map((c) => (
                            <div key={c.college_name} className="py-3 flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                                        #{c.rank} {c.college_name}
                                    </p>
                                    <p className="text-[11px] text-slate-500">
                                        {c.region} • {c.attempts} {c.attempts === 1 ? "entry" : "entries"} • {c.avg_pct}% avg
                                    </p>
                                </div>
                                <span className="font-black text-xs sm:text-sm text-emerald-700 shrink-0">
                                    {c.total_xp} XP
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
