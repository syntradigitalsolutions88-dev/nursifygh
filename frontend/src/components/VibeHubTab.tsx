import { useEffect, useMemo, useRef, useState } from "react"
import api from "../api/client"
import WhatsAppCommunityBanner from "./WhatsAppCommunityBanner"
import CampusStudyPulse from "./CampusStudyPulse"
import FridayNmcBlitz from "./FridayNmcBlitz"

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
  onJumpToCourses?: () => void
  onBackToDashboard?: () => void
}

type VibeSection = "blitz" | "wars" | "games" | "focus" | "wall" | "hub" | "roster"



const VIBE_TRIVIA_CHAIN = [
  {
    q: "Which cranial nerve controls facial expression and taste on the anterior two-thirds of the tongue?",
    options: ["Facial Nerve (CN VII)", "Vagus Nerve (CN X)", "Trigeminal Nerve (CN V)"],
    answerIdx: 0,
    note: "CN VII (Facial nerve) innervates muscles of facial expression and anterior 2/3 tongue taste.",
  },
  {
    q: "During active malaria care in Ghana, what is the gold-standard first-line treatment for uncomplicated Plasmodium falciparum?",
    options: ["Oral Chloroquine", "Artemisinin-based Combination Therapy (ACT)", "IV Ceftriaxone alone"],
    answerIdx: 1,
    note: "ACT (such as Artemether-Lumefantrine) is the standard first-line treatment for uncomplicated falciparum malaria.",
  },
  {
    q: "What does a normal resting adult respiratory rate range between?",
    options: ["6–10 breaths/min", "12–20 breaths/min", "24–32 breaths/min"],
    answerIdx: 1,
    note: "Normal adult resting respiration is 12–20 breaths per minute.",
  },
]

const CAMPUS_WYR_LIST = [
  {
    prompt: "Exam Week Study Style:",
    a: "4:00 AM Dawn Lock-In with quiet hostel corridor",
    b: "10:00 PM Night Owl group drill with past questions",
    pctA: 56,
  },
  {
    prompt: "Clinical & Lecture Revision:",
    a: "Handwritten color-coded summary sheets",
    b: "20-question timed CBT drills on your phone",
    pctA: 48,
  },
  {
    prompt: "Lecture Hall Survival:",
    a: "Front row right in front of the lecturer",
    b: "Back row beside the only working power socket",
    pctA: 37,
  },
  {
    prompt: "Post-Ward Reset:",
    a: "2-hour power nap immediately after afternoon handover",
    b: "Light walk + Ward Audio recap before dinner",
    pctA: 62,
  },
]

const MOOD_OPTIONS = [
  {
    id: "night_shift",
    label: "Night Shift",
    badge: "Night Rotation",
    quote: "Steady vitals, careful handover notes, and calm focus through the night.",
  },
  {
    id: "allowance_watch",
    label: "Budgeting",
    badge: "Allowance Track",
    quote: "Keeping hostel and clinical expenses measured one day at a time.",
  },
  {
    id: "care_plan",
    label: "Care Planning",
    badge: "Clinical Notes",
    quote: "Clear assessment, accurate nursing diagnosis, and practical goals.",
  },
  {
    id: "osce_mode",
    label: "Ward & OSCE Prep",
    badge: "Clinical Focus",
    quote: "Prepared steps, clean technique, and steady composure.",
  },
  {
    id: "exam_grind",
    label: "Exam Grind",
    badge: "Semester Lock-In",
    quote: "Past questions, lecture slides, and late-night revision paying off.",
  },
  {
    id: "post_clinical",
    label: "Post-Clinical",
    badge: "Off-Duty Reset",
    quote: "Uniform off, hydration up, recharging for tomorrow's rotation.",
  },
  {
    id: "campus_vibe",
    label: "Steady Pace",
    badge: "Campus Routine",
    quote: "Consistent daily habits between lectures, wards, and rest.",
  },
]

const QUICK_STARTERS = [
  { label: "Handover Gist", text: "Early morning ward handover goes much smoother when notes are ready." },
  { label: "Clinical Why", text: "Remembering why we chose this profession helps on long clinical weeks." },
  { label: "Hostel & Meals", text: "Balancing hostel meals, transport, and study hours takes real planning." },
  { label: "Class Shoutout", text: "Appreciation to classmates sharing notes and encouraging one another." },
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

export default function VibeHubTab({
  user,
  programCode,
  formatProgramLabel,
  onJumpToCourses,
  onBackToDashboard,
}: VibeHubTabProps) {
  const [section, setSection] = useState<VibeSection>("blitz")
  const [posts, setPosts] = useState<VibePostItem[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [sortMode, setSortMode] = useState<"recent" | "trending">("recent")
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL")
  const [levelFilter, setLevelFilter] = useState<number>(0)
  const [newCategory, setNewCategory] = useState<string>("WARD_GIST")
  const [newBody, setNewBody] = useState<string>("")
  const [isAnonymous, setIsAnonymous] = useState<boolean>(true)
  const [submittingPost, setSubmittingPost] = useState<boolean>(false)
  const [feedbackMsg, setFeedbackMsg] = useState<string>("")
  const [soundTrack, setSoundTrack] = useState<"none" | "rain" | "pad" | "breeze">("none")
  const [focusMinutes, setFocusMinutes] = useState<number>(25)
  const [focusSecondsLeft, setFocusSecondsLeft] = useState<number>(25 * 60)
  const [focusRunning, setFocusRunning] = useState<boolean>(false)
  const [wyrIndex, setWyrIndex] = useState<number>(0)
  const [wyrChoice, setWyrChoice] = useState<"A" | "B" | null>(null)
  const [schoolRallied, setSchoolRallied] = useState<boolean>(() => {
    try {
      return localStorage.getItem("nursify_school_rallied_v1") === "1"
    } catch {
      return false
    }
  })
  const [triviaIdx, setTriviaIdx] = useState<number>(0)
  const [triviaPicked, setTriviaPicked] = useState<number | null>(null)
  const [triviaStreak, setTriviaStreak] = useState<number>(0)
  const [vibeTheme, setVibeTheme] = useState<"emerald" | "indigo" | "amber">(() => {
    try {
      const t = localStorage.getItem("nursify_vibe_theme_v1")
      return t === "indigo" || t === "amber" ? t : "emerald"
    } catch {
      return "emerald"
    }
  })
  const [nowTick, setNowTick] = useState<number>(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNowTick(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem("nursify_vibe_theme_v1", vibeTheme)
    } catch {}
  }, [vibeTheme])

  const studyCountdownLabel = (() => {
    const d = new Date(nowTick)
    const target = new Date(d)
    target.setHours(20, 0, 0, 0)
    if (d.getTime() >= target.getTime()) {
      target.setDate(target.getDate() + 1)
    }
    const diffSec = Math.max(0, Math.floor((target.getTime() - d.getTime()) / 1000))
    const hrs = String(Math.floor(diffSec / 3600)).padStart(2, "0")
    const mins = String(Math.floor((diffSec % 3600) / 60)).padStart(2, "0")
    const secs = String(diffSec % 60).padStart(2, "0")
    return `${hrs}h ${mins}m ${secs}s to 8:00 PM Study`
  })()

  const [customStatusNote, setCustomStatusNote] = useState<string>(() => {
    try {
      return localStorage.getItem("nursify_vibe_note_v1") || ""
    } catch {
      return ""
    }
  })
  const audioStopRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    if (audioStopRef.current) {
      audioStopRef.current()
      audioStopRef.current = null
    }
    if (soundTrack === "none") return
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      const ctx = new AudioCtx()
      const master = ctx.createGain()
      master.gain.value = 0.08
      master.connect(ctx.destination)

      if (soundTrack === "pad") {
        const oscs = [220, 277.18, 329.63].map((freq) => {
          const osc = ctx.createOscillator()
          osc.type = "sine"
          osc.frequency.value = freq
          osc.connect(master)
          osc.start()
          return osc
        })
        audioStopRef.current = () => {
          oscs.forEach((o) => {
            try {
              o.stop()
            } catch {}
          })
          ctx.close().catch(() => {})
        }
      } else {
        const bufferSize = ctx.sampleRate * 2
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
        const data = buffer.getChannelData(0)
        let lastOut = 0
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1
          data[i] = soundTrack === "rain" ? (lastOut + 0.04 * white) / 1.04 : white * 0.35
          lastOut = data[i]
        }
        const noise = ctx.createBufferSource()
        noise.buffer = buffer
        noise.loop = true
        const filter = ctx.createBiquadFilter()
        filter.type = "lowpass"
        filter.frequency.value = soundTrack === "rain" ? 750 : 380
        noise.connect(filter)
        filter.connect(master)
        noise.start()
        audioStopRef.current = () => {
          try {
            noise.stop()
          } catch {}
          ctx.close().catch(() => {})
        }
      }
    } catch {}

    return () => {
      if (audioStopRef.current) {
        audioStopRef.current()
        audioStopRef.current = null
      }
    }
  }, [soundTrack])

  useEffect(() => {
    if (!focusRunning) return
    const timer = window.setInterval(() => {
      setFocusSecondsLeft((prev) => {
        if (prev <= 1) {
          setFocusRunning(false)
          setVibeXp((xp) => xp + 50)
          setFeedbackMsg("Lock-In Study Session complete! +50 Vibe XP earned.")
          return focusMinutes * 60
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [focusRunning, focusMinutes])
  const [squadCopied, setSquadCopied] = useState<boolean>(false)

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
  const [vibeXp, setVibeXp] = useState<number>(() => {
    try {
      return Number(localStorage.getItem("nursify_vibe_xp_v1") || "0") || 0
    } catch {
      return 0
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem("nursify_vibe_xp_v1", String(vibeXp))
    } catch {}
  }, [vibeXp])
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

  const filteredPosts = useMemo(() => {
    if (levelFilter !== -1) return posts
    const myProg = (programCode || "RGN").toUpperCase()
    const myLvl = Number(user.level || 100)
    return posts.filter(
      (p) => (p.program || "RGN").toUpperCase() === myProg && Number(p.level || 100) === myLvl
    )
  }, [posts, levelFilter, programCode, user.level])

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
    setSpinAngle((prev) => prev + 720)
    try {
      const res = await api.post("/accounts/vibe-hub/", { action: "daily_spin" })
      setTimeout(() => {
        setSpunToday(true)
        setSpinning(false)
        setSpinReward(res.data?.reward || "+50 Vibe XP")
        setVibeXp(Number(res.data?.vibe_xp ?? vibeXp + 50))
      }, 500)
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
      setFeedbackMsg("Posted to the Campus Wall (+25 XP).")
    } catch (err: any) {
      setFeedbackMsg(err?.response?.data?.detail || "Could not post right now.")
    } finally {
      setSubmittingPost(false)
    }
  }

  async function handleDeletePost(postId: number) {
    try {
      await api.delete(`/accounts/vibe-hub/${postId}/`)
      setPosts((prev) => prev.filter((p) => p.id !== postId))
      setFeedbackMsg("Post removed.")
    } catch {
      setFeedbackMsg("Could not delete post right now.")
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
    grad.addColorStop(0, "#0f172a")
    grad.addColorStop(0.55, "#115e59")
    grad.addColorStop(1, "#0f172a")
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 720, 1080)

    ctx.strokeStyle = "rgba(153, 246, 228, 0.35)"
    ctx.lineWidth = 3
    ctx.strokeRect(28, 28, 664, 1024)

    ctx.fillStyle = "#99f6e4"
    ctx.font = "bold 20px sans-serif"
    ctx.fillText("NURSIFYGH • STUDENT STATUS CARD", 64, 96)

    const displayName = (user.full_name || user.email || "Nursing Student").trim()
    ctx.fillStyle = "#ffffff"
    ctx.font = "bold 44px sans-serif"
    ctx.fillText(displayName.slice(0, 26), 64, 172)

    ctx.fillStyle = "#cbd5e1"
    ctx.font = "bold 24px sans-serif"
    const trackText = `${programCode} • Level ${user.level || 100} • ${vibeXp} XP`
    ctx.fillText(trackText.slice(0, 44), 64, 220)

    if (user.institution) {
      ctx.fillStyle = "#94a3b8"
      ctx.font = "21px sans-serif"
      ctx.fillText(String(user.institution).slice(0, 46), 64, 262)
    }

    ctx.fillStyle = "rgba(255,255,255,0.07)"
    ctx.fillRect(64, 315, 592, 260)

    ctx.fillStyle = "#f0fdfa"
    ctx.font = "bold 28px sans-serif"
    ctx.fillText(`${currentMood.label} (${currentMood.badge})`, 96, 372)

    ctx.fillStyle = "#e2e8f0"
    ctx.font = "24px sans-serif"
    const words = `"${currentMood.quote}"`.split(" ")
    let line = ""
    let y = 428
    for (const w of words) {
      const test = line ? `${line} ${w}` : w
      if (ctx.measureText(test).width > 520) {
        ctx.fillText(line, 96, y)
        line = w
        y += 36
      } else {
        line = test
      }
    }
    if (line) ctx.fillText(line, 96, y)

    ctx.fillStyle = "rgba(255,255,255,0.06)"
    ctx.fillRect(64, 625, 592, 210)

    ctx.fillStyle = "#99f6e4"
    ctx.font = "bold 20px sans-serif"
    ctx.fillText("NURSIFYGH PLATFORM", 96, 678)

    ctx.fillStyle = "#ffffff"
    ctx.font = "bold 26px sans-serif"
    ctx.fillText("https://nursifygh.vercel.app", 96, 725)

    ctx.fillStyle = "#cbd5e1"
    ctx.font = "21px sans-serif"
    ctx.fillText(
      referralCode ? `Referral Code: ${referralCode}` : "Structured Study & Campus Community for GH Health Students",
      96,
      775
    )

    ctx.fillStyle = "#94a3b8"
    ctx.font = "19px sans-serif"
    ctx.fillText("Shareable Status Card • NursifyGH", 64, 985)

    return canvas.toDataURL("image/png")
  }

  function handleDownloadVibeCard() {
    const dataUrl = buildVibeCardPng()
    if (!dataUrl) return
    const link = document.createElement("a")
    link.download = `nursifygh-status-card-${programCode.toLowerCase()}.png`
    link.href = dataUrl
    link.click()
    setFeedbackMsg("Status card PNG saved to your device.")
  }

  const shareText = `${currentMood.label} (${programCode} L${user.level || 100}) — "${currentMood.quote}"\n\nNursifyGH:\nhttps://nursifygh.vercel.app${referralCode ? `?ref=${encodeURIComponent(referralCode)}` : ""}`

  return (
    <div className="space-y-4">
      {/* Single Clean Vibe Hub Header & Navigation Strip */}
      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-3.5 sm:p-4 text-white shadow-xs space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {onBackToDashboard && (
              <button
                type="button"
                onClick={onBackToDashboard}
                className="shrink-0 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 px-3 py-1.5 text-xs font-extrabold text-white transition-colors"
              >
                ← Dashboard
              </button>
            )}
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black tracking-tight text-white truncate">
                Nursify Vibe Hub
              </div>
              <div className="text-[11px] text-slate-200 font-semibold truncate">
                {programCode} • Level {user.level || 100} • Lv.{vibeLevel} ({vibeXp} XP)
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <span className="rounded-full bg-slate-1000/15 border border-teal-400/25 px-2.5 py-1 text-[11px] font-bold text-slate-200">
              {spunToday ? "Spin Done ✓" : "Spin Ready"}
            </span>
            {onJumpToCourses && (
              <button
                type="button"
                onClick={onJumpToCourses}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-slate-950 px-3 py-1.5 text-xs font-extrabold transition-colors"
              >
                Courses →
              </button>
            )}
          </div>
        </div>

                  <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[11px] font-extrabold text-slate-200 tabular-nums">
              {studyCountdownLabel}
            </span>
            {(["emerald", "indigo", "amber"] as const).map((th) => {
              const labelMap = { emerald: "Teal", indigo: "Indigo", amber: "Dawn" }
              return (
                <button
                  key={th}
                  type="button"
                  onClick={() => setVibeTheme(th)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-black transition-colors ${
                    vibeTheme === th
                      ? "bg-emerald-600 text-white"
                      : "bg-white/10 text-slate-300 hover:bg-white/15"
                  }`}
                >
                  {labelMap[th]}
                </button>
              )
            })}
          </div>

                    <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[11px] font-extrabold text-slate-200 tabular-nums">
                {studyCountdownLabel}
              </span>
              {(["emerald", "indigo", "amber"] as const).map((th) => {
                const labelMap = { emerald: "Teal", indigo: "Indigo", amber: "Dawn" }
                return (
                  <button
                    key={th}
                    type="button"
                    onClick={() => setVibeTheme(th)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-black transition-colors ${
                      vibeTheme === th
                        ? "bg-emerald-600 text-white"
                        : "bg-white/10 text-slate-300 hover:bg-white/15"
                    }`}
                  >
                    {labelMap[th]}
                  </button>
                )
              })}
            </div>
        <div className="flex items-center gap-1.5 overflow-x-auto bg-slate-900 p-1.5 rounded-xl border border-slate-800">
          {[
            { id: "blitz", label: "⚡ Blitz & Duels" },
            { id: "wars", label: "🏆 College Wars" },
            { id: "games", label: "🎮 Study Games" },
            { id: "focus", label: "🎧 Focus DJ" },
            { id: "wall", label: `💬 Wall (${filteredPosts.length})` },
            { id: "hub", label: "🎡 Daily Spin" },
            { id: "roster", label: "📅 Roster & Budget" },
          ].map((item) => {
            const active = section === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id as VibeSection)}
                className={`rounded-lg py-2 px-1.5 text-xs font-extrabold whitespace-nowrap transition-colors ${
                  active ? "bg-emerald-600 text-white" : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Headline Arena: Friday N&MC Blitz & 2-4 Player Duels */}
      {section === "blitz" && (
        <div className="space-y-3">
          <FridayNmcBlitz />
        </div>
      )}

      {/* Focus DJ: Offline Study Soundscapes & Lock-In Study Timer */}
      {section === "focus" && (() => {
        const mins = String(Math.floor(focusSecondsLeft / 60)).padStart(2, "0")
        const secs = String(focusSecondsLeft % 60).padStart(2, "0")
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-950 p-5 text-white shadow-2xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                    Deep Study Lock-In • +50 XP
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    Campus Focus Pomodoro Timer
                  </h3>
                </div>
                <div className="flex items-center gap-1">
                  {[15, 25, 45].map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setFocusRunning(false)
                        setFocusMinutes(m)
                        setFocusSecondsLeft(m * 60)
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-extrabold ${
                        focusMinutes === m
                          ? "bg-emerald-600 text-white"
                          : "bg-white/10 text-slate-200 hover:bg-white/15"
                      }`}
                    >
                      {m}m
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-900/90 py-6 text-center space-y-1">
                <div className="text-4xl sm:text-5xl font-black tracking-tight tabular-nums text-emerald-300">
                  {mins}:{secs}
                </div>
                <p className="text-xs text-slate-400">
                  {focusRunning ? "Focus mode active — stay locked in!" : "Pick a duration and start a distraction-free block"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFocusRunning((r) => !r)}
                  className="flex-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-slate-950 font-black text-xs sm:text-sm py-2.5 transition-colors"
                >
                  {focusRunning ? "Pause Timer" : "Start Focus Session"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFocusRunning(false)
                    setFocusSecondsLeft(focusMinutes * 60)
                  }}
                  className="rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 text-white font-bold text-xs px-4 py-2.5"
                >
                  Reset
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                    Zero Data • Works Offline
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-slate-900">
                    Ambient Study Soundscapes
                  </h3>
                </div>
                {soundTrack !== "none" && (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-900">
                    Playing
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-600">
                Block out noisy hostel corridors or busy study halls with synthesized background audio generated right on your device:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {[
                  { id: "rain", title: "Hostel Roof Rain", desc: "Soft steady rainfall for reading" },
                  { id: "pad", title: "Library Warm Chord", desc: "Calm harmonic ambient tone" },
                  { id: "breeze", title: "Quiet Night Breeze", desc: "Low-frequency wind masking" },
                  { id: "none", title: "Silence / Off", desc: "Stop background soundscape" },
                ].map((track) => {
                  const active = soundTrack === track.id
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => setSoundTrack(track.id as "none" | "rain" | "pad" | "breeze")}
                      className={`text-left rounded-xl border p-3 transition-all ${
                        active
                          ? "border-emerald-700 bg-slate-100 text-teal-950"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800"
                      }`}
                    >
                      <div className="text-xs font-black">{track.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{track.desc}</div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )
      })()}

      {/* Space 1: Daily Check-In Spin, Campus Artwork & Status Card */}
      {section === "hub" && (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4 sm:p-5 text-white shadow-2xs space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-7 space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-1000/15 border border-teal-400/25 px-2.5 py-0.5 text-[11px] font-bold text-slate-200">
                <span>Daily Check-In</span>
                <span>•</span>
                <span>{formatProgramLabel(user.program || "GENERAL")}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white">
                Check In, Pick Your Mood &amp; Share Your Status Card
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Spin once a day for XP, customize your clinical mood quote, and save or share your status card in one tap.
              </p>

              <div className="flex items-center gap-3 rounded-xl bg-slate-800/90 border border-slate-700 px-3 py-2.5 w-fit">
                <button
                  type="button"
                  disabled={spunToday || spinning}
                  onClick={handleDailySpin}
                  aria-label="Daily Check-In Spin"
                  style={{ transform: `rotate(${spinAngle}deg)`, transition: "transform 500ms ease-out" }}
                  className={`h-11 w-11 shrink-0 rounded-full border-2 flex items-center justify-center text-base font-bold ${
                    spunToday
                      ? "border-emerald-700/40 bg-teal-950 text-emerald-300 cursor-default"
                      : "border-slate-300 bg-slate-1000 text-slate-950 hover:bg-teal-400 cursor-pointer"
                  }`}
                >
                  {spunToday ? "✓" : "↻"}
                </button>
                <div className="space-y-1">
                  <div className="text-xs font-bold text-white">
                    {spinning ? "Checking in..." : spunToday ? "Daily Spin Complete" : "Daily Check-In Spin"}
                  </div>
                  <div className="text-[11px] text-slate-300 tabular-nums">
                    {vibeXp} XP • {xpProgressPct}/100 to Lv.{vibeLevel + 1}
                  </div>
                  <div className="h-1.5 w-28 rounded-full bg-slate-700 overflow-hidden">
                    <div
                      className="h-full bg-teal-400 transition-all duration-300"
                      style={{ width: `${xpProgressPct}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-5">
              <img
                src="/images/vibe/student-vibe.svg"
                alt="Nursing student in clinical scrubs with stethoscope and study card"
                className="w-full h-40 sm:h-44 object-cover rounded-xl border border-slate-700/80"
              />
            </div>
          </div>

          {spinReward && (
            <div className="rounded-xl bg-teal-950/80 border border-emerald-700/30 px-3.5 py-2 text-xs font-bold text-slate-200">
              Daily check-in recorded: {spinReward}
            </div>
          )}

          {/* Mood Selector */}
          <div className="flex flex-wrap gap-2">
            {MOOD_OPTIONS.map((m) => {
              const active = m.id === selectedMoodId
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleSelectMood(m.id)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? "bg-slate-1000 text-slate-950"
                      : "bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700"
                  }`}
                >
                  {m.label}
                </button>
              )
            })}
          </div>

          {/* Status Card Bar */}
          <div className="rounded-xl bg-slate-800/75 border border-slate-700/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-bold text-slate-200">
                {currentMood.badge} • {programCode} Level {user.level || 100}
              </div>
              <p className="text-xs sm:text-sm text-slate-100">&ldquo;{currentMood.quote}&rdquo;</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleDownloadVibeCard}
                className="rounded-lg bg-white hover:bg-slate-100 text-slate-900 px-3 py-2 text-xs font-bold transition-colors"
              >
                Download PNG
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-slate-1000 hover:bg-emerald-600 text-white px-3 py-2 text-xs font-bold transition-colors"
              >
                Share to WhatsApp ↗
              </a>
            </div>
          </div>
          <canvas ref={canvasRef} className="hidden" />
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
            <span className="text-xs text-slate-300">
              Share your tertiary mood tag in class or hostel WhatsApp groups:
            </span>
            <input
              type="text"
              maxLength={80}
              value={customStatusNote}
              onChange={(e) => {
                setCustomStatusNote(e.target.value)
                try {
                  localStorage.setItem("nursify_vibe_note_v1", e.target.value)
                } catch {}
              }}
              placeholder="Add a custom campus note (optional)..."
              className="w-full sm:w-64 rounded-lg border border-white/15 bg-slate-900 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-teal-400"
            />
            <button
              type="button"
              onClick={() => {
                const extra = customStatusNote.trim() ? ` [${customStatusNote.trim()}]` : ""
                const tag = `Nursify Vibe (${programCode} L${user.level || 100}) — ${currentMood.badge}${extra}: "${currentMood.quote}"`
                try {
                  navigator.clipboard?.writeText(tag)
                } catch {}
                setSquadCopied(true)
                setFeedbackMsg("Tertiary Vibe Tag copied!")
                setTimeout(() => setSquadCopied(false), 2000)
              }}
              className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-slate-950 font-black text-xs px-3 py-1.5 transition-colors"
            >
              {squadCopied ? "Copied Tag ✓" : "Copy Vibe Tag"}
            </button>
          </div>
        </div>
      )}

        {/* Space 1B: Interactive Vibe Games, Myth vs Fact, Polls & Would You Rather */}
        {section === "games" && (
          <div className="space-y-4">
            <VibeGamesPanel
          user={user}
          programCode={programCode}
          onEarnXp={(pts) => {
            setVibeXp((prev) => prev + pts)
            setFeedbackMsg(`+${pts} Vibe XP earned from Vibe Games!`)
          }}
        />

            {(() => {
              const item = CAMPUS_WYR_LIST[wyrIndex % CAMPUS_WYR_LIST.length]
              return (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                        Tertiary Student Debate • +15 XP
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-slate-900">
                        Campus &amp; Clinical Would You Rather
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setWyrChoice(null)
                        setWyrIndex((i) => i + 1)
                      }}
                      className="rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-800"
                    >
                      Next Prompt →
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm font-extrabold text-slate-800">{item.prompt}</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (!wyrChoice) {
                          setVibeXp((xp) => xp + 15)
                          setFeedbackMsg("Vote recorded! +15 Vibe XP")
                        }
                        setWyrChoice("A")
                      }}
                      className={`text-left rounded-xl border p-3 text-xs font-bold transition-colors ${
                        wyrChoice === "A"
                          ? "border-emerald-700 bg-slate-100 text-teal-950"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800"
                      }`}
                    >
                      <div>{item.a}</div>
                      {wyrChoice && (
                        <div className="mt-1.5 text-[11px] font-black text-slate-700">{item.pctA}% of students</div>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (!wyrChoice) {
                          setVibeXp((xp) => xp + 15)
                          setFeedbackMsg("Vote recorded! +15 Vibe XP")
                        }
                        setWyrChoice("B")
                      }}
                      className={`text-left rounded-xl border p-3 text-xs font-bold transition-colors ${
                        wyrChoice === "B"
                          ? "border-indigo-500 bg-indigo-50 text-indigo-950"
                          : "border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800"
                      }`}
                    >
                      <div>{item.b}</div>
                      {wyrChoice && (
                        <div className="mt-1.5 text-[11px] font-black text-slate-700">{100 - item.pctA}% of students</div>
                      )}
                    </button>
                  </div>
                </div>
              )
            })()}

            {(() => {
              const tq = VIBE_TRIVIA_CHAIN[triviaIdx % VIBE_TRIVIA_CHAIN.length]
              return (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                        Streak Chain • +20 XP Each
                      </span>
                      <h3 className="text-sm sm:text-base font-black text-slate-900">
                        Rapid Study Trivia Chain
                      </h3>
                    </div>
                    <span className="rounded-full bg-amber-100 border border-amber-300 px-2.5 py-0.5 text-[11px] font-black text-amber-950">
                      Streak: {triviaStreak}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-slate-800">{tq.q}</p>
                  <div className="grid grid-cols-1 gap-2">
                    {tq.options.map((opt, idx) => {
                      const picked = triviaPicked === idx
                      const right = idx === tq.answerIdx
                      let cls = "border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-slate-800"
                      if (triviaPicked !== null) {
                        if (right) cls = "border-emerald-500 bg-emerald-50 text-emerald-950"
                        else if (picked) cls = "border-rose-400 bg-rose-50 text-rose-950"
                        else cls = "border-slate-200 bg-white text-slate-400"
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={triviaPicked !== null}
                          onClick={() => {
                            setTriviaPicked(idx)
                            if (right) {
                              setTriviaStreak((s) => s + 1)
                              setVibeXp((xp) => xp + 20)
                              setFeedbackMsg("Clean hit! +20 Vibe XP added to your streak.")
                            } else {
                              setTriviaStreak(0)
                              setFeedbackMsg("Streak reset—check the quick study note below.")
                            }
                          }}
                          className={`w-full text-left rounded-xl border px-3 py-2 text-xs font-bold transition-colors ${cls}`}
                        >
                          {opt}
                        </button>
                      )
                    })}
                  </div>
                  {triviaPicked !== null && (
                    <div className="rounded-xl bg-slate-900 text-slate-100 p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                      <span className="flex-1">{tq.note}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setTriviaPicked(null)
                          setTriviaIdx((i) => i + 1)
                        }}
                        className="rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-slate-950 font-black px-3 py-1.5 text-xs shrink-0"
                      >
                        Next Trivia →
                      </button>
                    </div>
                  )}
                </div>
              )
            })()}
          </div>
        )}

      {/* Space 2: Campus Confessions & Ward Gist Wall */}
      {section === "wall" && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreatePost}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                Share a Ward Gist or Confession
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

            <div className="grid grid-cols-2 gap-1.5">
              {QUICK_STARTERS.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => setNewBody(s.text)}
                  className="rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-700 text-left truncate"
                >
                  + {s.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setNewCategory(c.key)}
                  className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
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
              placeholder="Write a helpful note, clinical observation, or campus update..."
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-600 focus:outline-none"
            />

            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500">
                {feedbackMsg ? (
                  <span className="font-bold text-teal-800">{feedbackMsg}</span>
                ) : (
                  `${newBody.length}/320 • Respectful community guidelines apply`
                )}
              </span>
              <button
                type="submit"
                disabled={submittingPost || newBody.trim().length < 6}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 px-4 py-2 text-xs sm:text-sm font-bold text-white transition-colors"
              >
                {submittingPost ? "Posting..." : "Publish Post"}
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <span className="text-xs font-bold text-slate-600">
                Open to everyone—no program or level filter needed to jump in.
              </span>
              <button
                type="button"
                onClick={() => setLevelFilter((prev) => (prev === -1 ? 0 : -1))}
                className={`rounded-lg px-2.5 py-1 text-xs font-extrabold transition-colors ${
                  levelFilter === -1
                    ? "bg-teal-700 text-white"
                    : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                }`}
              >
                {levelFilter === -1 ? `My Cohort (${programCode} L${user.level || 100}) ✓` : "My Cohort Only"}
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategoryFilter("ALL")}
                  className={`rounded-lg px-3 py-1 text-xs font-bold ${
                    categoryFilter === "ALL" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
                  }`}
                >
                  All
                </button>
                {CATEGORIES.map((c) => (
                  <button
                    key={c.key}
                    type="button"
                    onClick={() => setCategoryFilter(c.key)}
                    className={`rounded-lg px-3 py-1 text-xs font-bold ${
                      categoryFilter === c.key ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700"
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
                  className={`rounded-lg px-3 py-1 ${
                    sortMode === "recent" ? "bg-teal-700 text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Recent
                </button>
                <button
                  type="button"
                  onClick={() => setSortMode("trending")}
                  className={`rounded-lg px-3 py-1 ${
                    sortMode === "trending" ? "bg-teal-700 text-white" : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  Top Reacted
                </button>
              </div>
            </div>

            {loading ? (
              <div className="py-8 text-center text-sm text-slate-500">Loading campus wall...</div>
            ) : filteredPosts.length === 0 ? (
              <div className="py-8 text-center text-sm text-slate-500">
                No posts in this category yet.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredPosts.map((p) => (
                  <div key={p.id} className="py-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-bold text-slate-800">
                          {p.author_label}
                        </span>
                        <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-semibold text-teal-900">
                          {p.category.replace("_", " ")}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {p.is_mine && (
                          <button
                            type="button"
                            onClick={() => handleDeletePost(p.id)}
                            className="text-[11px] font-semibold text-slate-500 hover:text-rose-600"
                          >
                            Delete
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleReact(p.id, "report")}
                          title="Flag post"
                          className="text-[11px] text-slate-400 hover:text-rose-600"
                        >
                          Flag
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-slate-900 leading-relaxed">{p.body}</p>

                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => handleReact(p.id, "laugh")}
                        className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800"
                      >
                        😂 {p.laugh_count}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReact(p.id, "heart")}
                        className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800"
                      >
                        ❤️ {p.heart_count}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReact(p.id, "pray")}
                        className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800"
                      >
                        🙏 {p.pray_count}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReact(p.id, "fire")}
                        className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800"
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
      )}

      {/* Space 3: Inter-School College Wars & Campus Pulse */}
      {section === "wars" && (
        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-700/30 bg-gradient-to-r from-slate-900 to-teal-950 p-4 text-white flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                Inter-School Pride Boost
              </div>
              <div className="text-sm sm:text-base font-black">
                {user.institution || "Your Nursing & Health College"}
              </div>
              <p className="text-xs text-slate-300">
                Every Blitz sprint, study game, and daily check-in adds points to your school&apos;s national rank.
              </p>
            </div>
            <button
              type="button"
              disabled={schoolRallied}
              onClick={() => {
                setSchoolRallied(true)
                try {
                  localStorage.setItem("nursify_school_rallied_v1", "1")
                } catch {}
                setVibeXp((xp) => xp + 15)
                setFeedbackMsg(`Rallied ${user.institution || "your college"}! +15 Vibe XP`)
              }}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white disabled:opacity-60 text-slate-950 font-black text-xs px-4 py-2.5 transition-colors"
            >
              {schoolRallied ? "School Rallied ✓" : "Rally My School (+15 XP)"}
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-50 via-white to-slate-100 p-4 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-700">
                Featured Inter-College Rivalry
              </span>
              <p className="text-sm font-black text-slate-900">
                Berekum &amp; Yamfo Zone vs. Kintampo &amp; Korle-Bu
              </p>
              <p className="text-xs text-slate-600">
                Top 5 colleges compete weekly on Blitz accuracy, check-ins, and study streaks.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSection("blitz")}
              className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-3.5 py-2 transition-colors"
            >
              Score Points in Blitz →
            </button>
          </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">College Wars</h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
              Campus Standings
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Standings reflect daily check-ins, community posts, and reactions across colleges.
          </p>
          <div className="divide-y divide-slate-100">
            {collegeBoard.map((row, idx) => (
              <div
                key={row.name}
                className={`py-2.5 px-2.5 flex items-center justify-between gap-2 text-xs rounded-lg ${
                  row.isUserSchool ? "bg-slate-100/70 font-extrabold text-teal-950" : "text-slate-800"
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 font-bold text-slate-500">#{idx + 1}</span>
                  <span className="truncate font-semibold">{row.name}</span>
                </div>
                <span className="shrink-0 font-bold tabular-nums text-slate-900">{row.points} pts</span>
              </div>
            ))}
          </div>
        </div>
          <CampusStudyPulse />
        </div>
      )}

      {/* Space 4: Ward Roster & Allowance Planner */}
      {section === "roster" && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">Ward Roster &amp; Allowance</h3>
            <span className="text-[11px] font-semibold text-slate-500">Tap day to cycle</span>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center">
            {DAYS_OF_WEEK.map((d) => {
              const sh = shifts[d] || "Off"
              const pill =
                sh === "Night"
                  ? "bg-slate-900 text-white border-slate-900"
                  : sh === "Afternoon"
                    ? "bg-amber-50 text-amber-950 border-amber-200"
                    : sh === "Morning"
                      ? "bg-slate-100 text-teal-950 border-teal-200"
                      : "bg-slate-50 text-slate-600 border-slate-200"
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => cycleDayShift(d)}
                  className={`rounded-lg border p-1.5 transition-colors ${pill}`}
                >
                  <div className="text-[10px] font-bold">{d}</div>
                  <div className="text-[10px] font-semibold truncate mt-0.5">{sh === "Afternoon" ? "Aft" : sh}</div>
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
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900"
              />
            </label>
            <label className="block text-xs">
              <span className="font-bold text-slate-700">Spent (GHS)</span>
              <input
                type="number"
                min="0"
                value={allowanceSpent}
                onChange={(e) => updateSpent(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-900"
              />
            </label>
          </div>
          <div className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2 text-xs flex items-center justify-between">
            <span className="font-semibold text-slate-600">Remaining Balance:</span>
            <span className={`font-extrabold tabular-nums ${remainingGHS < 0 ? "text-rose-700" : "text-teal-800"}`}>
              GHS {remainingGHS.toFixed(2)}
            </span>
          </div>
        </div>
      )}

      <WhatsAppCommunityBanner compact showWelcomeModal />
    </div>
  )
}

const MYTH_ITEMS = [
  {
    claim: "Myth or Fact: You should always aspirate before giving an intramuscular vaccine at the deltoid or ventrogluteal site.",
    answer: "Myth (for most routine immunizations)",
    detail: "Current clinical guidelines advise against routine aspiration for standard IM vaccinations as it increases pain without proven safety benefit.",
  },
  {
    claim: "Myth or Fact: A normal resting adult pulse rate is typically 60 to 100 beats per minute.",
    answer: "Fact",
    detail: "60–100 bpm is the standard normal resting adult range, though fitness, posture, anxiety, and medications can shift it.",
  },
  {
    claim: "Myth or Fact: Alcohol-based hand rub is effective when hands are visibly soiled with blood or body fluids.",
    answer: "Myth",
    detail: "Visibly soiled hands require soap and running water first because organic matter reduces sanitizer effectiveness.",
  },
]

const POLL_OPTIONS = [
  "Morning Ward + Evening Revision",
  "Afternoon Shift + Early Morning Study",
  "Night Shift + Power Nap & Notes",
  "Weekend Deep Catch-Up Session",
]

function VibeGamesPanel({
  user,
  programCode,
  onEarnXp,
}: {
  user: { full_name?: string; program?: string; level?: number; institution?: string }
  programCode: string
  onEarnXp: (pts: number) => void
}) {
  const [mythIdx, setMythIdx] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [claimedMyth, setClaimedMyth] = useState(false)
  const [selectedPoll, setSelectedPoll] = useState<string>(() => {
    try {
      return localStorage.getItem("nursify_vibe_poll_v1") || ""
    } catch {
      return ""
    }
  })

  const currentMyth = MYTH_ITEMS[mythIdx % MYTH_ITEMS.length]

  function handleReveal() {
    setRevealed(true)
    if (!claimedMyth) {
      setClaimedMyth(true)
      onEarnXp(25)
    }
  }

  function handleNextMyth() {
    setMythIdx((prev) => prev + 1)
    setRevealed(false)
  }

  function handleVote(opt: string) {
    const firstTime = !selectedPoll
    setSelectedPoll(opt)
    try {
      localStorage.setItem("nursify_vibe_poll_v1", opt)
    } catch {}
    if (firstTime) onEarnXp(25)
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">Myth or Fact Quick Check</h3>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-900">+25 XP</span>
        </div>
        <p className="text-sm font-semibold text-slate-900 leading-relaxed">{currentMyth.claim}</p>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleReveal}
            className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 text-xs font-bold"
          >
            {revealed ? `Answer: ${currentMyth.answer}` : "Reveal Answer"}
          </button>
          <button
            type="button"
            onClick={handleNextMyth}
            className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 px-3.5 py-2 text-xs font-bold"
          >
            Next Card →
          </button>
        </div>
        {revealed && (
          <div className="rounded-xl bg-slate-100/80 border border-teal-200/80 p-3 text-xs text-slate-800 leading-relaxed">
            <span className="font-extrabold text-teal-950">{currentMyth.answer}: </span>
            {currentMyth.detail}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-extrabold text-slate-900">Campus Rhythm Poll</h3>
          <span className="text-[11px] font-semibold text-slate-500">
            {programCode} • Level {user.level || 100}
          </span>
        </div>
        <p className="text-xs text-slate-600">
          Which weekly study &amp; rotation rhythm works best for {user.institution || "your campus"}?
        </p>
        <div className="space-y-1.5">
          {POLL_OPTIONS.map((opt) => {
            const picked = selectedPoll === opt
            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleVote(opt)}
                className={`w-full text-left rounded-xl border px-3 py-2 text-xs font-bold transition-colors flex items-center justify-between ${
                  picked
                    ? "bg-slate-100 border-teal-400 text-teal-950"
                    : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800"
                }`}
              >
                <span>{opt}</span>
                {picked && <span className="text-slate-700 font-extrabold">Voted ✓</span>}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
