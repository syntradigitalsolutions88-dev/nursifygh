import { useNavigate } from "react-router-dom"
import AppShell from "../components/shell/AppShell"
import VibeHubTab from "../components/VibeHubTab"
import { useAuth } from "../contexts/AuthContext"

const PROGRAM_LABELS: Record<string, string> = {
  RGN: "Registered General Nursing (RGN)",
  RM: "Registered Midwifery (RM)",
  RPN: "Registered Psychiatric Nursing (RPN)",
  CHN: "Community Health Nursing (CHN)",
  NAC: "Nurse Assistant Clinical (NAC)",
  NAP: "Nurse Assistant Preventive (NAP)",
}

function getProgramCode(prog: string): string {
  const up = (prog || "").trim().toUpperCase()
  for (const code of Object.keys(PROGRAM_LABELS)) {
    if (up.includes(code)) return code
  }
  return up || "RGN"
}

function formatProgramLabel(prog: string): string {
  const code = getProgramCode(prog)
  return PROGRAM_LABELS[code] || prog || "Nursing & Health Track"
}

export default function VibeHubPage() {
  const { user } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return null
  }

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-4 pb-20">
        <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-900 px-3 py-1.5 text-xs font-extrabold transition-colors"
            >
              ← Dashboard
            </button>
            <div>
              <h1 className="text-base sm:text-lg font-black text-slate-900">
                Nursify Vibe Hub
              </h1>
              <p className="text-xs text-slate-500">
                {formatProgramLabel(user.program || "")} • Level {user.level || 100}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("/courses")}
            className="rounded-xl bg-teal-600 hover:bg-teal-700 text-white px-3.5 py-2 text-xs font-bold transition-colors"
          >
            Courses →
          </button>
        </div>

        <VibeHubTab
          user={user}
          programCode={getProgramCode(user.program || "")}
          formatProgramLabel={formatProgramLabel}
          onJumpToCourses={() => navigate("/courses")}
          onBackToDashboard={() => navigate("/dashboard")}
        />
      </div>
    </AppShell>
  )
}
