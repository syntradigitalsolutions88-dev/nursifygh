import { useEffect, useMemo, useRef, useState } from "react"
import api from "../api/client"
import WhatsAppCommunityBanner from "./WhatsAppCommunityBanner"

interface VibePostItem {
  id: number
  category: string
  body: string
  is_anonymous: boolean
  author_label: string
  program: string
  level: number
  laugh_count: number
  heart_count: number
  pray_count: number
  fire_count: number
  is_mine: boolean
  created_at: string
}

interface VibeHubTabProps {
  user: {
    full_name?: string
    email?: string
    program?: string
    level?: number
    institution?: string
    streak_days?: number
    referral_code?: string | null
  }
  programCode: string
  formatProgramLabel: (prog: string) => string
}

const MOOD_OPTIONS = [
  {
    id: "night_shift",
    label: "Night Shift Survivor 🌙",
    badge: "3AM Ward Energy",
    quote: "Vitals checked, drip flowing, caffeine carrying the whole shift.",
    accent: "from-indigo-600 via-purple-600 to-fuchsia-600",
  },
  {
    id: "allowance_watch",
    label: "Allowance Watch 💸",
    badge: "Hostel Survival Mode",
    quote: "Living on vibes, boiled eggs, and pure clinical optimism.",
    accent: "from-amber-500 via-orange-500 to-rose-500",
  },
  {
    id: "care_plan",
    label: "Care Plan Warrior 📋",
    badge: "NANDA Locked In",
    quote: "Assessment sharp, diagnosis clear, interventions on point.",
    accent: "from-emerald-500 via-teal-500 to-cyan-600",
  },
  {
    id: "osce_mode",
    label: "OSCE & Ward Ready 🩺",
    badge: "Clinical Main Character",
    quote: "Stepson or matron asks anything—hands steady, rationale ready.",
    accent: "from-cyan-500 via-sky-600 to-indigo-600",
  },
  {
    id: "campus_vibe",
    label: "Campus Soft Life ✨",
    badge: "Golden Era",
    quote: "Good hostel crew, zero drama, steady glow-up every week.",
    accent: "from-pink-500 via-rose-500 to-amber-500",
  },
]

const QUICK_STARTERS = [
  "5:30 AM ward rounds and everyone is pretending to be awake 😭",
  "When the preceptor asks 'Why are you giving this drug?' with a smile...",
  "Hostel power comes back the exact second you close your textbook 💀",
  "Shoutout to everyone grinding clinicals & classes without giving up 🔥",
]

const CATEGORIES = [
  { key: "WARD_GIST", label: "Ward Gist" },
  { key: "CONFESSION", label: "Confession" },
  { key: "MOTIVATION", label: "Motivation" },
  { key: "HOSTEL_LIFE", label: "Hostel & Campus" },
]

const DAYS_OF_WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
const SHIFT_CYCLE: Array<"Morning" | "Afternoon" | "Night" | "Off"> = ["Morning", "Afternoon", "Night", "Off"]

const RIVAL_COLLEGES = [
  { name: "College of Health Yamfo", baseScore: 840 },
  { name: "Holy Family NMTC Berekum", baseScore: 815 },
  { name: "Kintampo College of Health", baseScore: 790 },
  { name: "Korle-Bu Nursing & Midwifery", baseScore: 770 },
  { name: "Cape Coast Nursing & Midwifery", baseScore: 745 },
]

export default function VibeHubTab({ user, programCode, formatProgramLabel }: VibeHubTabProps) {
  const [posts, setPosts] = useState<VibePostItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [sortMode, setSortMode] = useState<"recent" | "trending">("recent")
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL")
  const [newCategory, setNewCategory] = useState<string>("WARD_GIST")
  const [newBody, setNewBody] = useState<string>("")
  const [isAnonymous, setIsAnonymous] = useState<boolean>(true)
  const [submittingPost, setSubmittingPost] = useState<boolean>(false)
  const [feedbackMsg, setFeedbackMsg] = useState<string>("")

  const [selectedMoodId, setSelectedMoodId] = useState<string>(() => {
    try {
      return localStorage.getItem("nursify_vibe_mood_v1") || "osce_mode"
    } catch {
      return "osce_mode"
    }
  })
  const [spunToday, setSpunToday] = useState<boolean>(false)
  const [spinning, setSpinning] = useState<boolean>(false)
  const [spinAngle, setSpinAngle] = useState<number>(0)
  const [spinReward, setSpinReward] = useState<string>("")
  const [showConfetti, setShowConfetti] = useState<boolean>(false)
  const [vibeXp, setVibeXp] = useState<number>(0)
  const [referralCode, setReferralCode] = useState<string>(user.referral_code || "")

  const [shifts, setShifts] = useState<Record<string, "Morning" | "Afternoon" | "Night" | "Off">>(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("nursify_ward_shifts_v1") || "{}")
      return {
        Mon: saved.Mon || "Morning",
        Tue: saved.Tue || "Morning",
        Wed: saved.Wed || "Afternoon",
        Thu: saved.Thu || "Afternoon",
        Fri: saved.Fri || "Night",
        Sat: saved.Sat || "Off",
        Sun: saved.Sun || "Off",
      }
    } catch {
      return { Mon: "Morning", Tue: "Morning", Wed: "Afternoon", Thu: "Afternoon", Fri: "Night", Sat: "Off", Sun: "Off" }
    }
  })
  const [allowanceBudget, setAllowanceBudget] = useState<string>(() => {
    try {
      return localStorage.getItem("nursify_allowance_budget_v1") || "600"
    } catch {
      return "600"
    }
  })
  const [allowanceSpent, setAllowanceSpent] = useState<string>(() => {
    try {
      return localStorage.getItem("nursify_allowance_spent_v1") || "180"
    } catch {
      return "180"
    }
  })

  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const currentMood = MOOD_OPTIONS.find((m) => m.id === selectedMoodId) || MOOD_OPTIONS[3]

  async function loadFeed(nextSort = sortMode, nextCat = categoryFilter) {
    setLoading(true)
    try {
      const params: Record<string, string> = { sort: nextSort }
      if (nextCat && nextCat !== "ALL") params.category = nextCat
      const res = await api.get("/accounts/vibe-hub/", { params })
      setPosts(Array.isArray(res.data?.posts) ? res.data.posts : [])
      setSpunToday(Boolean(res.data?.spun_today))
      setVibeXp(Number(res.data?.vibe_xp ?? 0))
      if (res.data?.referral_code) setReferralCode(res.data.referral_code)
    } catch {
      // keep existing state on transient network hiccup
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFeed(sortMode, categoryFilter)
  }, [sortMode, categoryFilter])

  function handleSelectMood(moodId: string) {
    setSelectedMoodId(moodId)
    try {
      localStorage.setItem("nursify_vibe_mood_v1", moodId)
    } catch {}
  }

  function cycleDayShift(day: string) {
    const cur = shifts[day] || "Off"
    const next = SHIFT_CYCLE[(SHIFT_CYCLE.indexOf(cur) + 1) % SHIFT_CYCLE.length]
    const updated = { ...shifts, [day]: next }
    setShifts(updated)
    try {
      localStorage.setItem("nursify_ward_shifts_v1", JSON.stringify(updated))
    } catch {}
  }

  function updateBudget(val: string) {
    setAllowanceBudget(val)
    try {
      localStorage.setItem("nursify_allowance_budget_v1", val)
    } catch {}
  }

  function updateSpent(val: string) {
    setAllowanceSpent(val)
    try {
      localStorage.setItem("nursify_allowance_spent_v1", val)
    } catch {}
  }

  const collegeBoard = useMemo(() => {
    const userSchool = (user.institution || "").trim()
    const boost = Math.max(25, vibeXp + posts.length * 10)
    const rows = RIVAL_COLLEGES.map((c) => {
      const isUserSchool =
        userSchool.length > 2 &&
        (c.name.toLowerCase().includes(userSchool.toLowerCase()) ||
          userSchool.toLowerCase().includes(c.name.split(" ")[0].toLowerCase()))
      return {
        name: c.name,
        points: c.baseScore + (isUserSchool ? boost : (posts.length * 3) % 45),
        isUserSchool,
      }
    })
    if (userSchool.length > 2 && !rows.some((r) => r.isUserSchool)) {
      rows.push({
        name: userSchool,
        points: 785 + boost,
        isUserSchool: true,
      })
    }
    return rows.sort((a, b) => b.points - a.points).slice(0, 5)
  }, [user.institution, vibeXp, posts.length])

  const budgetNum = Math.max(0, Number(allowanceBudget) || 0)
  const spentNum = Math.max(0, Number(allowanceSpent) || 0)
  const remainingGHS = budgetNum - spentNum
  const vibeLevel = Math.max(1, Math.floor(vibeXp / 100) + 1)
  const xpProgressPct = vibeXp % 100

  async function handleDailySpin() {
    if (spinning || spunToday) return
    setSpinning(true)
    setFeedbackMsg("")
    setSpinAngle((prev) => prev + 1080)
    try {
      const res = await api.post("/accounts/vibe-hub/", { action: "daily_spin" })
      setTimeout(() => {
        setSpunToday(true)
        setSpinning(false)
        setSpinReward(res.data?.reward || "+50 Vibe XP")
        setVibeXp(Number(res.data?.vibe_xp ?? vibeXp + 50))
        setShowConfetti(true)
        setTimeout(() => setShowConfetti(false), 2600)
      }, 650)
    } catch (err: any) {
      setSpinning(false)
      setFeedbackMsg(err?.response?.data?.detail || "Could not complete daily spin right now.")
    }
  }

  async function handleCreatePost(e: React.FormEvent) {
    e.preventDefault()
    if (!newBody.trim() || submittingPost) return
    setSubmittingPost(true)
    setFeedbackMsg("")
    try {
      const res = await api.post("/accounts/vibe-hub/", {
        action: "create_post",
        category: newCategory,
        body: newBody.trim(),
        is_anonymous: isAnonymous,
      })
      if (res.data?.post) {
        setPosts((prev) => [res.data.post, ...prev])
      }
      if (typeof res.data?.vibe_xp === "number") {
        setVibeXp(res.data.vibe_xp)
      }
      setNewBody("")
      setFeedbackMsg("Dropped on the Campus Wall! +25 Vibe XP")
    } catch (err: any) {
      setFeedbackMsg(err?.response?.data?.detail || "Could not post right now.")
    } finally {
      setSubmittingPost(false)
    }
  }

  async function handleReact(postId: number, reaction: "laugh" | "heart" | "pray" | "fire" | "report") {
    try {
      const res = await api.post(`/accounts/vibe-hub/${postId}/react/`, { reaction })
      if (reaction === "report") {
        setPosts((prev) => prev.filter((p) => p.id !== postId))
        return
      }
      if (res.data?.post) {
        setPosts((prev) => prev.map((p) => (p.id === postId ? res.data.post : p)))
      }
    } catch {}
  }

  function buildVibeCardPng(): string {
    const canvas = canvasRef.current || document.createElement("canvas")
    canvas.width = 720
    canvas.height = 1080
    const ctx = canvas.getContext("2d")
    if (!ctx) return ""

    const grad = ctx.createLinearGradient(0, 0, 720, 1080)
    grad.addColorStop(0, "#1e1b4b")
    grad.addColorStop(0.5, "#0f172a")
    grad.addColorStop(1, "#042f2e")
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 720, 1080)

    ctx.strokeStyle = "rgba(244, 114, 182, 0.5)"
    ctx.lineWidth = 5
    ctx.strokeRect(28, 28, 664, 1024)

    ctx.fillStyle = "#f472b6"
    ctx.font = "bold 22px sans-serif"
    ctx.fillText("NURSIFYGH • VIBE LOUNGE PASS", 64, 96)

    const displayName = (user.full_name || user.email || "Future Nurse").trim()
    ctx.fillStyle = "#ffffff"
    ctx.font = "bold 46px sans-serif"
    ctx.fillText(displayName.slice(0, 26), 64, 175)

    ctx.fillStyle = "#67e8f9"
    ctx.font = "bold 26px sans-serif"
    const trackText = `${programCode} • Level ${user.level || 100} • Vibe Lv.${vibeLevel} (${vibeXp} XP)`
    ctx.fillText(trackText.slice(0, 46), 64, 225)

    if (user.institution) {
      ctx.fillStyle = "#e2e8f0"
      ctx.font = "22px sans-serif"
      ctx.fillText(String(user.institution).slice(0, 46), 64, 268)
    }

    ctx.fillStyle = "rgba(255,255,255,0.09)"
    ctx.fillRect(64, 320, 592, 270)

    ctx.fillStyle = "#fde047"
    ctx.font = "bold 30px sans-serif"
    ctx.fillText(currentMood.label, 96, 382)

    ctx.fillStyle = "#ffffff"
    ctx.font = "italic 25px sans-serif"
    const words = `"${currentMood.quote}"`.split(" ")
    let line = ""
    let y = 440
    for (const w of words) {
      const test = line ? `${line} ${w}` : w
      if (ctx.measureText(test).width > 520) {
        ctx.fillText(line, 96, y)
        line = w
        y += 38
      } else {
        line = test
      }
    }
    if (line) ctx.fillText(line, 96, y)

    ctx.fillStyle = "rgba(236, 72, 153, 0.2)"
    ctx.fillRect(64, 640, 592, 220)

    ctx.fillStyle = "#f9a8d4"
    ctx.font = "bold 22px sans-serif"
    ctx.fillText("CHECK YOUR CAMPUS VIBE", 96, 695)

    ctx.fillStyle = "#ffffff"
    ctx.font = "bold 28px sans-serif"
    ctx.fillText("https://nursifygh.vercel.app", 96, 745)

    ctx.fillStyle = "#fde047"
    ctx.font = "bold 22px sans-serif"
    ctx.fillText(
      referralCode ? `Invite Code: ${referralCode}` : "GH Nursing & Health Student Lounge",
      96,
      798
    )

    ctx.fillStyle = "#cbd5e1"
    ctx.font = "20px sans-serif"
    ctx.fillText("Post to WhatsApp Status & tag your ward squad", 64, 985)

    return canvas.toDataURL("image/png")
  }

  function handleDownloadVibeCard() {
    const dataUrl = buildVibeCardPng()
    if (!dataUrl) return
    const link = document.createElement("a")
    link.download = `nursifygh-vibe-card-${programCode.toLowerCase()}.png`
    link.href = dataUrl
    link.click()
    setFeedbackMsg("Status Card PNG saved! Drop it on your WhatsApp Status.")
  }

  const shareText = `✨ ${currentMood.label} (${programCode} L${user.level || 100})\n"${currentMood.quote}"\n\nSpin your daily vibe & check the campus wall on NursifyGH:\nhttps://nursifygh.vercel.app${referralCode ? `?ref=${encodeURIComponent(referralCode)}` : ""}`

  return (
    <div className="space-y-4 relative">
      {showConfetti && (
        <div className="pointer-events-none fixed inset-x-0 top-20 z-50 flex justify-center">
          <div className="rounded-full bg-gradient-to-r from-fuchsia-500 via-amber-400 to-emerald-400 px-5 py-2 text-xs sm:text-sm font-black text-slate-950 shadow-lg animate-bounce">
            ✨ VIBE SPIN HIT! {spinReward} ✨
          </div>
        </div>
      )}

      {/* Neon Vibe Hero + Interactive Spin Dial + Live Status Card */}
      <div className="rounded-3xl border border-fuchsia-400/30 bg-gradient-to-br from-[#13072e] via-[#1c0c47] to-[#082f49] p-4 sm:p-6 text-white shadow-lg space-y-5 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/40 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-fuchsia-200">
              <span>⚡ Nursify Vibe Lounge</span>
              <span>•</span>
              <span>Lv.{vibeLevel}</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight bg-gradient-to-r from-white via-pink-200 to-cyan-200 bg-clip-text text-transparent">
              Campus Moods, Spin Wheel &amp; Status Flex
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100/85 max-w-xl">
              Pure {formatProgramLabel(user.program || "GENERAL")} energy—tap your mood, spin the wheel once a day, and drop a card on WhatsApp Status.
            </p>
          </div>

          {/* Interactive Spin Wheel Trigger */}
          <div className="flex items-center gap-3.5 bg-white/5 border border-white/15 rounded-2xl p-3">
            <button
              type="button"
              disabled={spunToday || spinning}
              onClick={handleDailySpin}
              aria-label="Spin Daily Vibe Wheel"
              style={{ transform: `rotate(${spinAngle}deg)`, transition: "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)" }}
              className={`h-14 w-14 shrink-0 rounded-full border-4 flex items-center justify-center text-xl font-black shadow-md ${
                spunToday
                  ? "border-emerald-400/60 bg-emerald-500/20 text-emerald-200 cursor-default"
                  : "border-amber-300 bg-gradient-to-tr from-fuchsia-500 via-amber-400 to-cyan-400 text-slate-950 hover:scale-105 active:scale-95 cursor-pointer"
              }`}
            >
              {spunToday ? "✓" : "🎡"}
            </button>
            <div className="space-y-1">
              <div className="text-xs font-black text-amber-200">
                {spinning ? "Spinning the vibe..." : spunToday ? "Today's Spin Claimed" : "Tap Wheel to Spin"}
              </div>
              <div className="text-[11px] text-indigo-200 font-semibold tabular-nums">
                {vibeXp} XP • {xpProgressPct}/100 to Lv.{vibeLevel + 1}
              </div>
              <div className="h-1.5 w-28 rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-fuchsia-400 via-amber-300 to-cyan-300 transition-all duration-300"
                  style={{ width: `${xpProgressPct}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {spinReward && (
          <div className="rounded-2xl bg-gradient-to-r from-amber-400/20 via-fuchsia-500/20 to-cyan-400/20 border border-amber-300/40 px-4 py-2.5 text-xs font-extrabold text-amber-100 flex items-center justify-between">
            <span>🎉 Perk Unlocked: {spinReward}</span>
            <span className="text-[11px] text-cyan-200">+50 XP</span>
          </div>
        )}

        {/* Mood Selector Pills */}
        <div className="flex flex-wrap gap-2">
          {MOOD_OPTIONS.map((m) => {
            const active = m.id === selectedMoodId
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => handleSelectMood(m.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-all ${
                  active
                    ? `bg-gradient-to-r ${m.accent} text-white shadow-md scale-[1.02]`
                    : "bg-white/10 text-indigo-100 hover:bg-white/20 border border-white/10"
                }`}
              >
                {m.label}
              </button>
            )
          })}
        </div>

        {/* Live Glowing Status Card Preview */}
        <div className="rounded-2xl bg-gradient-to-r from-white/10 via-fuchsia-500/10 to-cyan-500/10 border border-white/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-fuchsia-400/25 border border-fuchsia-300/40 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-pink-200">
                {currentMood.badge}
              </span>
              <span className="text-xs font-extrabold text-cyan-200">
                {programCode} • Level {user.level || 100}
              </span>
            </div>
            <p className="text-sm font-bold text-white italic">&ldquo;{currentMood.quote}&rdquo;</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadVibeCard}
              className="rounded-xl bg-white hover:bg-pink-50 text-slate-950 px-3.5 py-2 text-xs font-black transition-colors"
            >
              Download Card
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl bg-gradient-to-r from-emerald-400 to-teal-300 hover:brightness-105 text-slate-950 px-3.5 py-2 text-xs font-black transition-all"
            >
              Status Flex ↗
            </a>
          </div>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* College Wars + Ward Shift & Allowance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-b from-indigo-50/70 to-white p-4 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900">🏆 College Wars</h3>
            <span className="rounded-full bg-fuchsia-100 border border-fuchsia-200 px-2.5 py-0.5 text-[10px] font-black text-fuchsia-900">
              Live Heat
            </span>
          </div>
          <div className="space-y-1.5">
            {collegeBoard.map((row, idx) => (
              <div
                key={row.name}
                className={`rounded-xl px-3 py-2 flex items-center justify-between gap-2 text-xs ${
                  row.isUserSchool
                    ? "bg-emerald-50 border border-emerald-200 font-extrabold text-emerald-950"
                    : "bg-white border border-slate-100 text-slate-800"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 font-black text-fuchsia-700">#{idx + 1}</span>
                  <span className="truncate font-bold">{row.name}</span>
                </div>
                <span className="shrink-0 font-black tabular-nums text-slate-900">{row.points} ⚡</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-b from-teal-50/60 to-white p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-black text-slate-900">🏥 Ward Roster &amp; Allowance</h3>
            <span className="text-[11px] font-bold text-teal-800">Tap day to switch</span>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {DAYS_OF_WEEK.map((d) => {
              const sh = shifts[d] || "Off"
              const pill =
                sh === "Night"
                  ? "bg-indigo-600 text-white border-indigo-700"
                  : sh === "Afternoon"
                    ? "bg-amber-400 text-slate-950 border-amber-500"
                    : sh === "Morning"
                      ? "bg-emerald-500 text-slate-950 border-emerald-600"
                      : "bg-slate-100 text-slate-600 border-slate-200"
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => cycleDayShift(d)}
                  className={`rounded-xl border p-1.5 transition-transform active:scale-95 ${pill}`}
                >
                  <div className="text-[10px] font-black">{d}</div>
                  <div className="text-[10px] font-bold truncate mt-0.5">{sh === "Afternoon" ? "Aft" : sh}</div>
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <label className="block text-xs">
              <span className="font-bold text-slate-700">Budget (GHS)</span>
              <input
                type="number"
                min="0"
                value={allowanceBudget}
                onChange={(e) => updateBudget(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-900"
              />
            </label>
            <label className="block text-xs">
              <span className="font-bold text-slate-700">Spent (GHS)</span>
              <input
                type="number"
                min="0"
                value={allowanceSpent}
                onChange={(e) => updateSpent(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-extrabold text-slate-900"
              />
            </label>
          </div>
          <div className="rounded-xl bg-slate-900 text-white px-3 py-2 text-xs flex items-center justify-between">
            <span className="font-bold text-slate-300">Left in Pocket:</span>
            <span className={`font-black tabular-nums ${remainingGHS < 0 ? "text-rose-400" : "text-emerald-300"}`}>
              GHS {remainingGHS.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Confession & Ward Gist Dropper */}
      <form
        onSubmit={handleCreatePost}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-black text-slate-900">
            💬 Drop a Confession or Ward Gist
          </h3>
          <label className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded border-slate-300 text-fuchsia-600 focus:ring-fuchsia-500"
            />
            Anon Mode
          </label>
        </div>

        {/* 1-Tap Starter Pills */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_STARTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setNewBody(s)}
              className="rounded-full bg-fuchsia-50 hover:bg-fuchsia-100 border border-fuchsia-200/80 px-2.5 py-1 text-[11px] font-bold text-fuchsia-950 text-left truncate max-w-full"
            >
              + {s}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setNewCategory(c.key)}
              className={`rounded-full px-3 py-1 text-xs font-extrabold transition-colors ${
                newCategory === c.key
                  ? "bg-slate-950 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <textarea
          rows={2}
          maxLength={320}
          value={newBody}
          onChange={(e) => setNewBody(e.target.value)}
          placeholder="What's the real gist from ward, lecture hall, or hostel today?"
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-fuchsia-500 focus:outline-none"
        />

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-slate-500">
            {feedbackMsg ? (
              <span className="font-extrabold text-emerald-700">{feedbackMsg}</span>
            ) : (
              `${newBody.length}/320 • +25 Vibe XP per drop`
            )}
          </span>
          <button
            type="submit"
            disabled={submittingPost || newBody.trim().length < 6}
            className="rounded-xl bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:brightness-110 disabled:opacity-50 px-4 py-2 text-xs sm:text-sm font-black text-white shadow-xs"
          >
            {submittingPost ? "Dropping..." : "Drop Vibe 🚀"}
          </button>
        </div>
      </form>

      {/* Live Campus Wall Feed */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter("ALL")}
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                categoryFilter === "ALL" ? "bg-fuchsia-600 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              All
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setCategoryFilter(c.key)}
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  categoryFilter === c.key ? "bg-fuchsia-600 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 text-xs font-extrabold">
            <button
              type="button"
              onClick={() => setSortMode("recent")}
              className={`rounded-full px-3 py-1 ${
                sortMode === "recent" ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Fresh
            </button>
            <button
              type="button"
              onClick={() => setSortMode("trending")}
              className={`rounded-full px-3 py-1 ${
                sortMode === "trending" ? "bg-slate-950 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Hot 🔥
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading campus vibe wall...</div>
        ) : posts.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Quiet ward right now—be the first to drop a vibe above!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {posts.map((p) => (
              <div key={p.id} className="py-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-indigo-50 border border-indigo-200/70 px-2.5 py-0.5 font-extrabold text-indigo-950">
                      {p.author_label}
                    </span>
                    <span className="rounded-full bg-fuchsia-50 border border-fuchsia-200/70 px-2.5 py-0.5 font-bold text-fuchsia-900">
                      {p.category.replace("_", " ")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleReact(p.id, "report")}
                    title="Flag post"
                    className="text-[11px] text-slate-400 hover:text-rose-600"
                  >
                    Flag
                  </button>
                </div>

                <p className="text-sm text-slate-900 font-medium leading-relaxed">{p.body}</p>

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleReact(p.id, "laugh")}
                    className="rounded-full border border-amber-200/80 bg-amber-50/70 hover:bg-amber-100 px-3 py-1 text-xs font-extrabold text-slate-900 active:scale-95 transition-transform"
                  >
                    😂 {p.laugh_count}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReact(p.id, "heart")}
                    className="rounded-full border border-rose-200/80 bg-rose-50/70 hover:bg-rose-100 px-3 py-1 text-xs font-extrabold text-slate-900 active:scale-95 transition-transform"
                  >
                    ❤️ {p.heart_count}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReact(p.id, "pray")}
                    className="rounded-full border border-indigo-200/80 bg-indigo-50/70 hover:bg-indigo-100 px-3 py-1 text-xs font-extrabold text-slate-900 active:scale-95 transition-transform"
                  >
                    🙏 {p.pray_count}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReact(p.id, "fire")}
                    className="rounded-full border border-orange-200/80 bg-orange-50/70 hover:bg-orange-100 px-3 py-1 text-xs font-extrabold text-slate-900 active:scale-95 transition-transform"
                  >
                    🔥 {p.fire_count}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <WhatsAppCommunityBanner compact showWelcomeModal />
    </div>
  )
}
