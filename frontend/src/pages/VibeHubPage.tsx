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
