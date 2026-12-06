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
    { name: "37 Military Hospital NMTC", region: "Greater Accra" },
    { name: "Agogo Presbyterian NMTC", region: "Ashanti" },
    { name: "Akosombo VRA NMTC", region: "Eastern" },
    { name: "All Nations University, Koforidua", region: "Eastern" },
    { name: "Anglican University College of Technology (ANGUTECH), Nkoranza", region: "Bono East" },
    { name: "Ankaful Psychiatric Nurses Training College", region: "Central" },
    { name: "Apam Catholic NMTC", region: "Central" },
    { name: "Asankrangwa Catholic NMTC", region: "Western" },
    { name: "Assin Foso St. Francis Xavier NMTC", region: "Central" },
    { name: "Atebubu NMTC", region: "Bono East" },
    { name: "Atibie NMTC (Kwahu)", region: "Eastern" },
    { name: "Battor Catholic NMTC", region: "Volta" },
    { name: "Bawku Presbyterian NMTC", region: "Upper East" },
    { name: "Bekwai SDA NMTC", region: "Ashanti" },
    { name: "Bibiani NMTC", region: "Western North" },
    { name: "Bole NMTC", region: "Savannah" },
    { name: "Catholic University of Ghana (CUG), Fiapre-Sunyani", region: "Bono" },
    { name: "Central University, Miotso", region: "Greater Accra" },
    { name: "Christian Service University (CSU), Kumasi", region: "Ashanti" },
    { name: "CK Tedam University of Technology and Applied Sciences (CKT-UTAS), Navrongo", region: "Upper East" },
    { name: "College of Health, Yamfo (CoHY)", region: "Ahafo" },
    { name: "Dadiesoaba NMTC", region: "Ahafo" },
    { name: "Damongo NMTC", region: "Savannah" },
    { name: "Dormaa Presbyterian NMTC", region: "Bono" },
    { name: "Dunkwa-on-Offin NMTC", region: "Central" },
    { name: "Ensign Global College, Kpong", region: "Eastern" },
    { name: "Esiama Community Health Nursing Training School", region: "Western" },
    { name: "Family Health University College, Teshie-Accra", region: "Greater Accra" },
    { name: "Fomena Community Health Nursing Training School", region: "Ashanti" },
    { name: "Garden City University College (GCUC), Kenyase-Kumasi", region: "Ashanti" },
    { name: "Ghana Christian University College, Amrahia", region: "Greater Accra" },
    { name: "Goaso NMTC", region: "Ahafo" },
    { name: "Gushegu NMTC", region: "Northern" },
    { name: "Hohoe Midwifery Training School", region: "Volta" },
    { name: "Holy Family NMTC, Berekum", region: "Bono" },
    { name: "Holy Family NMTC, Nkawkaw", region: "Eastern" },
    { name: "Holy Family NMTC, Techiman", region: "Bono East" },
    { name: "Islamic University College, Ghana (IUCG)", region: "Greater Accra" },
    { name: "Jirapa NMTC", region: "Upper West" },
    { name: "Keta NMTC", region: "Volta" },
    { name: "Kibi NMTC", region: "Eastern" },
    { name: "Kintampo College of Health & Well-Being (CoHK)", region: "Bono East" },
    { name: "Kokofu NMTC", region: "Ashanti" },
    { name: "Korle Bu NMTC", region: "Greater Accra" },
    { name: "Krachi NMTC", region: "Oti" },
    { name: "Kumasi NMTC (KATH)", region: "Ashanti" },
    { name: "Kwadaso SDA NMTC", region: "Ashanti" },
    { name: "Kwame Nkrumah University of Science and Technology (KNUST), Kumasi", region: "Ashanti" },
    { name: "Lawra NMTC", region: "Upper West" },
    { name: "Maamobi General Hospital NMTC", region: "Greater Accra" },
    { name: "Methodist University Ghana, Dansoman", region: "Greater Accra" },
    { name: "Midwifery Training School, Kumasi", region: "Ashanti" },
    { name: "Nalerigu College of Nursing & Midwifery", region: "North East" },
    { name: "Nandom NMTC", region: "Upper West" },
    { name: "Narh-Bita College of Nursing, Tema", region: "Greater Accra" },
    { name: "Navrongo Community Health Nursing Training School", region: "Upper East" },
    { name: "Nightingale School of Nursing, Accra", region: "Greater Accra" },
    { name: "Nkawie-Toase NMTC", region: "Ashanti" },
    { name: "Nkwanta NMTC", region: "Oti" },
    { name: "NMTC Bolgatanga", region: "Upper East" },
    { name: "NMTC Cape Coast", region: "Central" },
    { name: "NMTC Ho", region: "Volta" },
    { name: "NMTC Koforidua", region: "Eastern" },
    { name: "NMTC Mampong-Ashanti", region: "Ashanti" },
    { name: "NMTC Tamale", region: "Northern" },
    { name: "NMTC Wa", region: "Upper West" },
    { name: "Oda Community Health Nursing Training School", region: "Eastern" },
    { name: "Offinso St. Patrick's NMTC", region: "Ashanti" },
    { name: "Pantang Nurses Training College", region: "Greater Accra" },
    { name: "Pentecost University, Sowutuom", region: "Greater Accra" },
    { name: "Presbyterian University, Ghana (Asante Akyem)", region: "Ashanti" },
    { name: "Ridge (Greater Accra Regional) NMTC", region: "Greater Accra" },
    { name: "Sampa NMTC", region: "Bono" },
    { name: "SD Dombo University of Business and Integrated Development Studies (UBIDS), Wa", region: "Upper West" },
    { name: "Sefwi Wiawso NMTC", region: "Western North" },
    { name: "Sekondi NMTC", region: "Western" },
    { name: "St. John of God NMTC, Duayaw Nkwanta", region: "Ahafo" },
    { name: "St. Karol School of Nursing, Weija-Accra", region: "Greater Accra" },
    { name: "St. Martin's NMTC, Agormanya", region: "Eastern" },
    { name: "Sunyani NMTC", region: "Bono" },
    { name: "Tamale Community Health Nursing Training School", region: "Northern" },
    { name: "Tarkwa Midwifery Training School", region: "Western" },
    { name: "Tema General Hospital NMTC", region: "Greater Accra" },
    { name: "Tepa NMTC", region: "Ashanti" },
    { name: "Teshie NMTC", region: "Greater Accra" },
    { name: "Tumu NMTC", region: "Upper West" },
    { name: "Twifo Praso NMTC", region: "Central" },
    { name: "University for Development Studies (UDS), Tamale", region: "Northern" },
    { name: "University of Cape Coast (UCC), Cape Coast", region: "Central" },
    { name: "University of Energy and Natural Resources (UENR), Sunyani", region: "Bono" },
    { name: "University of Ghana (UG), Legon", region: "Greater Accra" },
    { name: "University of Health and Allied Sciences (UHAS), Ho", region: "Volta" },
    { name: "Valley View University (VVU), Oyibi", region: "Greater Accra" },
    { name: "Walewale NMTC", region: "North East" },
    { name: "Wenchi Methodist NMTC", region: "Bono" },
    { name: "West End University College, Weija-Accra", region: "Greater Accra" },
    { name: "Western Hills School of Nursing, Accra", region: "Greater Accra" },
    { name: "Winneba Community Health Nursing Training School", region: "Central" },
    { name: "Wisconsin International University College, Accra", region: "Greater Accra" },
    { name: "Yeji Matthias NMTC", region: "Bono East" },
    { name: "Yendi College of Health Sciences", region: "Northern" },
    { name: "Zuarungu NMTC", region: "Upper East" },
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
            setLockNotice(`Friday Showdown opens on Friday (${statusInfo.label}). Play 24/7 1v1 Duels meanwhile!`)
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
                        <span className={`h-2 w-2 rounded-full ${unlocked ? "bg-emerald-400 animate-pulse" : "bg-amber-300"}`} />
                        <span>{unlocked ? "FRIDAY SHOWDOWN LIVE NOW" : `FRIDAYS ONLY • ${statusInfo.label}`}</span>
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
                            className={`flex-1 inline-flex items-center justify-center gap-2 rounded-xl font-black text-xs sm:text-sm py-3 px-4 shadow-md transition-all ${
                                unlocked
                                    ? "bg-amber-400 hover:bg-amber-300 text-slate-950"
                                    : "bg-slate-950/60 border border-white/15 text-amber-200"
                            }`}
                        >
                            {unlocked ? (
                                <>
                                    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
                                        <path d="M5 3a1 1 0 0 0-1 1v3a5 5 0 0 0 4 4.9V14H6a1 1 0 1 0 0 2h8a1 1 0 1 0 0-2h-2v-2.1A5 5 0 0 0 16 7V4a1 1 0 0 0-1-1H5Z" />
                                    </svg>
                                    <span>Start 20-Q Inter-School Cup ({schoolObj.name})</span>
                                </>
                            ) : (
                                <>
                                    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
                                        <path fillRule="evenodd" d="M10 2a4 4 0 0 0-4 4v2H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1V6a4 4 0 0 0-4-4Zm2 6V6a2 2 0 1 0-4 0v2h4Z" clipRule="evenodd" />
                                    </svg>
                                    <span>Unlocks Friday ({statusInfo.label})</span>
                                </>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={inviteSchoolmates}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs px-4 py-3"
                        >
                            <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
                                <path d="M13 4.5a2.5 2.5 0 1 1 .702 1.737L6.97 9.604a2.518 2.518 0 0 1 0 .792l6.733 3.367a2.5 2.5 0 1 1-.671 1.341l-6.733-3.367a2.5 2.5 0 1 1 0-3.475l6.733-3.366A2.52 2.52 0 0 1 13 4.5Z" />
                            </svg>
                            <span>Rally Schoolmates</span>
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
                    className="group text-left rounded-2xl border border-slate-200 hover:border-emerald-500 bg-white p-4 shadow-xs transition-all space-y-2.5"
                >
                    <div className="flex items-start justify-between gap-2">
                        <img
                            src="/images/features/inter-school-cup.svg"
                            alt="Inter-College N&MC Cup"
                            className="h-12 w-12 rounded-xl shadow-xs group-hover:scale-105 transition-transform"
                        />
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-emerald-800">
                            {unlocked ? "20 Qs • Play →" : "Fridays • 20 Qs"}
                        </span>
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-slate-900">Inter-College N&amp;MC Cup</h4>
                        <p className="text-xs text-slate-500 mt-1">20 high-yield licensing questions. Every verified point boosts your institution&apos;s ranking.</p>
                    </div>
                </button>

                <button
                    type="button"
                    disabled={busy}
                    onClick={() => launchActivity("friday_lightning")}
                    className="group text-left rounded-2xl border border-slate-200 hover:border-amber-500 bg-white p-4 shadow-xs transition-all space-y-2.5"
                >
                    <div className="flex items-start justify-between gap-2">
                        <img
                            src="/images/features/night-lightning.svg"
                            alt="Night Lightning Sprint"
                            className="h-12 w-12 rounded-xl shadow-xs group-hover:scale-105 transition-transform"
                        />
                        <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-800">
                            {unlocked ? "2x XP • Play →" : "Fridays • 2x XP"}
                        </span>
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-slate-900">Night Lightning Sprint</h4>
                        <p className="text-xs text-slate-500 mt-1">15 rapid-fire questions with a strict 10-minute auto-submit clock and Double XP multiplier.</p>
                    </div>
                </button>

                <button
                    type="button"
                    disabled={busy}
                    onClick={() => launchActivity("friday_ward")}
                    className="group text-left rounded-2xl border border-slate-200 hover:border-indigo-500 bg-white p-4 shadow-xs transition-all space-y-2.5"
                >
                    <div className="flex items-start justify-between gap-2">
                        <img
                            src="/images/features/ward-sprint.svg"
                            alt="Ward and Drug Calc Sprint"
                            className="h-12 w-12 rounded-xl shadow-xs group-hover:scale-105 transition-transform"
                        />
                        <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-indigo-800">
                            {unlocked ? "15 Qs • Play →" : "Fridays • 15 Qs"}
                        </span>
                    </div>
                    <div>
                        <h4 className="text-sm font-black text-slate-900">Ward &amp; Drug Calc Sprint</h4>
                        <p className="text-xs text-slate-500 mt-1">Clinical triage, pharmacology dosages, IV drop rates, and emergency care.</p>
                    </div>
                </button>
            </div>

            {/* Real Inter-School Standings */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                        <img
                            src="/images/features/inter-school-cup.svg"
                            alt=""
                            className="h-8 w-8 rounded-lg shadow-2xs shrink-0"
                        />
                        <h3 className="text-sm font-black text-slate-900">
                            Live Inter-School Standings ({colleges.length})
                        </h3>
                    </div>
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
