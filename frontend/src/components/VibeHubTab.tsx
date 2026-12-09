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
  { id: "night_shift", label: "Surviving Night Shift 🌙", quote: "Coffee, vital signs & quiet miracles until dawn." },
  { id: "allowance_watch", label: "Waiting for Allowance 💸", quote: "Hostel rice budget running on pure clinical grace." },
  { id: "care_plan", label: "Care Plan Warrior 📋", quote: "Assessment, nursing diagnosis, goal & evaluation—locked in." },
  { id: "osce_mode", label: "OSCE & Ward Ready 🩺", quote: "Hands sanitized, confidence steady, steps memorized." },
  { id: "campus_vibe", label: "Campus Soft Life ✨", quote: "Good classmates, sharp focus, and steady progress." },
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
  const [spinReward, setSpinReward] = useState<string>("")
  const [vibeXp, setVibeXp] = useState<number>(0)
  const [referralCode, setReferralCode] = useState<string>(user.referral_code || "")

  // Ward Shift Roster (7 days) & GHS Allowance Tracker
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

  async function handleDailySpin() {
    if (spinning || spunToday) return
    setSpinning(true)
    setFeedbackMsg("")
    try {
      const res = await api.post("/accounts/vibe-hub/", { action: "daily_spin" })
      setSpunToday(true)
      setSpinReward(res.data?.reward || "+50 Vibe XP")
      setVibeXp(Number(res.data?.vibe_xp ?? vibeXp + 50))
    } catch (err: any) {
      setFeedbackMsg(err?.response?.data?.detail || "Could not complete daily spin right now.")
    } finally {
      setSpinning(false)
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
      setFeedbackMsg("Shared to Campus Vibe Wall!")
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
    grad.addColorStop(0, "#042f2e")
    grad.addColorStop(0.55, "#0f172a")
    grad.addColorStop(1, "#1e1b4b")
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 720, 1080)

    ctx.strokeStyle = "rgba(52, 211, 153, 0.35)"
    ctx.lineWidth = 4
    ctx.strokeRect(28, 28, 664, 1024)

    ctx.fillStyle = "#34d399"
    ctx.font = "bold 22px sans-serif"
    ctx.fillText("NURSIFYGH • OFFICIAL CAMPUS VIBE CARD", 64, 96)

    const displayName = (user.full_name || user.email || "Future Nurse").trim()
    ctx.fillStyle = "#ffffff"
    ctx.font = "bold 46px sans-serif"
    ctx.fillText(displayName.slice(0, 26), 64, 175)

    ctx.fillStyle = "#a7f3d0"
    ctx.font = "bold 26px sans-serif"
    const trackText = `${programCode} • Level ${user.level || 100} • ${vibeXp} Vibe XP`
    ctx.fillText(trackText.slice(0, 44), 64, 225)

    if (user.institution) {
      ctx.fillStyle = "#cbd5e1"
      ctx.font = "22px sans-serif"
      ctx.fillText(String(user.institution).slice(0, 46), 64, 268)
    }

    ctx.fillStyle = "rgba(255,255,255,0.08)"
    ctx.fillRect(64, 320, 592, 270)

    ctx.fillStyle = "#fde68a"
    ctx.font = "bold 30px sans-serif"
    ctx.fillText(currentMood.label, 96, 382)

    ctx.fillStyle = "#f1f5f9"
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

    ctx.fillStyle = "rgba(16, 185, 129, 0.16)"
    ctx.fillRect(64, 640, 592, 220)

    ctx.fillStyle = "#6ee7b7"
    ctx.font = "bold 22px sans-serif"
    ctx.fillText("JOIN ME ON NURSIFYGH", 96, 695)

    ctx.fillStyle = "#ffffff"
    ctx.font = "bold 28px sans-serif"
    ctx.fillText("https://nursifygh.vercel.app", 96, 745)

    ctx.fillStyle = "#fde047"
    ctx.font = "bold 22px sans-serif"
    ctx.fillText(
      referralCode ? `Referral Code: ${referralCode}` : "N&MC Past Qs • CBT • OSCE • Study Packs",
      96,
      798
    )

    ctx.fillStyle = "#94a3b8"
    ctx.font = "20px sans-serif"
    ctx.fillText("Tap & hold or share to WhatsApp Status • Built for GH Nursing & Health Students", 64, 985)

    return canvas.toDataURL("image/png")
  }

  function handleDownloadVibeCard() {
    const dataUrl = buildVibeCardPng()
    if (!dataUrl) return
    const link = document.createElement("a")
    link.download = `nursifygh-vibe-card-${programCode.toLowerCase()}.png`
    link.href = dataUrl
    link.click()
    setFeedbackMsg("Vibe Card PNG downloaded! Post it straight to your WhatsApp Status.")
  }

  const shareText = `Nurse Vibe Check: ${currentMood.label} (${programCode} L${user.level || 100}) — "${currentMood.quote}"\n\nCheck your campus vibe & get free study tools on NursifyGH:\nhttps://nursifygh.vercel.app${referralCode ? `?ref=${encodeURIComponent(referralCode)}` : ""}`

  return (
    <div className="space-y-4">
      <WhatsAppCommunityBanner compact showWelcomeModal />

      {/* 1. Mood Check, Daily Spin & Vibe XP Banner */}
      <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-slate-950 via-teal-950 to-indigo-950 p-4 sm:p-5 text-white shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center rounded-full bg-emerald-400/20 border border-emerald-300/35 px-2.5 py-0.5 text-xs font-bold text-emerald-200">
              Campus Vibe Hub • Fun, Social &amp; Shareable
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-white mt-1">
              Campus Vibe Check, Daily Spin &amp; Status Card
            </h2>
            <p className="text-xs sm:text-sm text-teal-100/85">
              Pick your mood, claim your daily spin perk, flex your {formatProgramLabel(user.program || "GENERAL")} card on WhatsApp Status, and join campus gist.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-right">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">Vibe XP</div>
              <div className="text-base font-black text-white tabular-nums">{vibeXp} XP</div>
            </div>
            <button
              type="button"
              disabled={spunToday || spinning}
              onClick={handleDailySpin}
              className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-extrabold transition-all ${
                spunToday
                  ? "bg-emerald-500/25 text-emerald-200 border border-emerald-400/30 cursor-default"
                  : "bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-xs"
              }`}
            >
              {spinning ? "Spinning..." : spunToday ? "Daily Spin Claimed ✓" : "Daily Vibe Spin 🎡"}
            </button>
          </div>
        </div>

        {spinReward && (
          <div className="rounded-xl bg-amber-400/20 border border-amber-300/40 px-3.5 py-2 text-xs font-extrabold text-amber-100">
            🎉 Spin Unlocked: {spinReward}
          </div>
        )}

        {/* Mood Selector Pills */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-teal-200/80">
            How&apos;s Your Vibe Today?
          </div>
          <div className="flex flex-wrap gap-2">
            {MOOD_OPTIONS.map((m) => {
              const active = m.id === selectedMoodId
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMood(m.id)}
                  className={`rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? "bg-emerald-400 text-slate-950 shadow-2xs"
                      : "bg-white/10 text-slate-200 hover:bg-white/20 border border-white/10"
                  }`}
                >
                  {m.label}
                </button>
              )
            })}
          </div>
        </div>

        {/* Shareable Vibe Card Actions */}
        <div className="rounded-xl bg-white/10 border border-white/15 p-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="text-xs font-extrabold text-white">
              {currentMood.label} • {programCode} Level {user.level || 100}
            </div>
            <p className="text-xs text-slate-200 italic">&ldquo;{currentMood.quote}&rdquo;</p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadVibeCard}
              className="rounded-lg bg-white text-slate-950 hover:bg-slate-100 px-3 py-2 text-xs font-extrabold"
            >
              Save Status Card (PNG)
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-3 py-2 text-xs font-extrabold"
            >
              Share to WhatsApp ↗
            </a>
          </div>
        </div>
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* 2. College Wars & Ward Shift / Allowance Planner */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">College Wars Leaderboard 🏆</h3>
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
              Live Campus Energy
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Every spin, wall post, and reaction powers up your college&apos;s campus energy score.
          </p>
          <div className="divide-y divide-slate-100">
            {collegeBoard.map((row, idx) => (
              <div key={row.name} className="py-2 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-5 font-black text-slate-500">#{idx + 1}</span>
                  <span className={`font-bold truncate ${row.isUserSchool ? "text-emerald-800" : "text-slate-900"}`}>
                    {row.name}
                  </span>
                </div>
                <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 font-extrabold text-slate-900 tabular-nums">
                  {row.points} pts
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold text-slate-900">Ward Shift &amp; Allowance Planner 🏥</h3>
            <span className="text-[11px] font-bold text-slate-500">Tap day to cycle shift</span>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {DAYS_OF_WEEK.map((d) => {
              const sh = shifts[d] || "Off"
              const badgeColor =
                sh === "Night"
                  ? "bg-indigo-100 text-indigo-900 border-indigo-200"
                  : sh === "Afternoon"
                    ? "bg-amber-100 text-amber-900 border-amber-200"
                    : sh === "Morning"
                      ? "bg-emerald-100 text-emerald-900 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => cycleDayShift(d)}
                  className={`rounded-lg border p-1.5 transition-colors ${badgeColor}`}
                >
                  <div className="text-[10px] font-extrabold">{d}</div>
                  <div className="text-[10px] font-bold truncate mt-0.5">{sh === "Afternoon" ? "Aft" : sh}</div>
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <label className="block text-xs">
              <span className="font-bold text-slate-700">Allowance / Budget (GHS)</span>
              <input
                type="number"
                min="0"
                value={allowanceBudget}
                onChange={(e) => updateBudget(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-900"
              />
            </label>
            <label className="block text-xs">
              <span className="font-bold text-slate-700">Spent So Far (GHS)</span>
              <input
                type="number"
                min="0"
                value={allowanceSpent}
                onChange={(e) => updateSpent(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-900"
              />
            </label>
          </div>
          <div className="rounded-lg bg-slate-50 px-3 py-2 text-xs flex items-center justify-between">
            <span className="font-bold text-slate-600">Remaining Balance:</span>
            <span className={`font-black tabular-nums ${remainingGHS < 0 ? "text-rose-700" : "text-emerald-800"}`}>
              GHS {remainingGHS.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Post Confession / Ward Gist */}
      <form
        onSubmit={handleCreatePost}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
            Drop a Ward Gist, Confession or Encouragement
          </h3>
          <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="rounded border-slate-300 text-brand-700 focus:ring-brand-600"
            />
            Post Anonymously
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              type="button"
              onClick={() => setNewCategory(c.key)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                newCategory === c.key
                  ? "bg-slate-900 text-white"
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
          placeholder="Share something real or funny from clinicals, hostel life, or campus..."
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none"
        />

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-slate-500">
            {feedbackMsg ? (
              <span className="font-bold text-emerald-700">{feedbackMsg}</span>
            ) : (
              `${newBody.length}/320 • Kindness & good vibes only`
            )}
          </span>
          <button
            type="submit"
            disabled={submittingPost || newBody.trim().length < 6}
            className="rounded-xl bg-brand-700 hover:bg-brand-800 disabled:opacity-50 px-4 py-2 text-xs sm:text-sm font-extrabold text-white"
          >
            {submittingPost ? "Posting..." : "Post to Wall"}
          </button>
        </div>
      </form>

      {/* 4. Live Campus Wall Feed */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter("ALL")}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                categoryFilter === "ALL" ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-700"
              }`}
            >
              All Vibes
            </button>
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setCategoryFilter(c.key)}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                  categoryFilter === c.key ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-700"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setSortMode("recent")}
              className={`rounded-lg px-2.5 py-1 ${
                sortMode === "recent" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Newest
            </button>
            <button
              type="button"
              onClick={() => setSortMode("trending")}
              className={`rounded-lg px-2.5 py-1 ${
                sortMode === "trending" ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Trending 🔥
            </button>
          </div>
        </div>

        {loading ? (
          <div className="py-8 text-center text-sm text-slate-500">Loading campus vibe wall...</div>
        ) : posts.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            No posts in this view yet. Be the first to drop a vibe above!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {posts.map((p) => (
              <div key={p.id} className="py-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 font-extrabold text-slate-800">
                      {p.author_label}
                    </span>
                    <span className="rounded-md bg-teal-50 px-2 py-0.5 font-bold text-teal-800">
                      {p.category.replace("_", " ")}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleReact(p.id, "report")}
                    title="Report inappropriate post"
                    className="text-[11px] text-slate-400 hover:text-rose-600"
                  >
                    Flag
                  </button>
                </div>

                <p className="text-sm text-slate-900 leading-relaxed">{p.body}</p>

                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => handleReact(p.id, "laugh")}
                    className="rounded-full border border-slate-200 bg-slate-50 hover:bg-amber-50 px-2.5 py-1 text-xs font-bold text-slate-800"
                  >
                    😂 {p.laugh_count}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReact(p.id, "heart")}
                    className="rounded-full border border-slate-200 bg-slate-50 hover:bg-rose-50 px-2.5 py-1 text-xs font-bold text-slate-800"
                  >
                    ❤️ {p.heart_count}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReact(p.id, "pray")}
                    className="rounded-full border border-slate-200 bg-slate-50 hover:bg-indigo-50 px-2.5 py-1 text-xs font-bold text-slate-800"
                  >
                    🙏 {p.pray_count}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleReact(p.id, "fire")}
                    className="rounded-full border border-slate-200 bg-slate-50 hover:bg-orange-50 px-2.5 py-1 text-xs font-bold text-slate-800"
                  >
                    🔥 {p.fire_count}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
