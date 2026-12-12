import { useEffect } from "react"
import api from "../api/client"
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
  HIM: "Health Information Management (HIM)",
  DCE: "Disease Control & Epidemiology (DCE)",
  HP: "Health Promotion (HP)",
  NUT: "Nutrition & Dietetics (NUT)",
  MLS: "Medical Laboratory Science (MLS)",
  CMH: "Community Mental Health (CMH)",
  PA: "Physician Assistantship (PA)",
}

function getProgramCode(prog: string): string {
  const up = (prog || "").trim().toUpperCase()
  for (const code of Object.keys(PROGRAM_LABELS)) {
    if (up.includes(code)) return code
  }
  return up || "HEALTH"
}

function formatProgramLabel(prog: string): string {
  const code = getProgramCode(prog)
  return PROGRAM_LABELS[code] || prog || "Nursing & Health Track"
}

export default function VibeHubPage() {
  useEffect(() => {
    const k = "nursify_feat_ping_VIBE_STUDY_HUB"
    try {
      const last = Number(sessionStorage.getItem(k) || "0")
      if (Date.now() - last < 15 * 60 * 1000) return
      sessionStorage.setItem(k, String(Date.now()))
    } catch {}
    api.post("/accounts/telemetry/event/", {
      event_type: "PAGE_VISIT",
      feature_key: "VIBE_STUDY_HUB",
      feature_label: "Vibe Study Hub",
      route_path: "/vibe-hub",
    }).catch(() => {})
  }, [])

  const { user } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return null
  }

  return (
    <AppShell>
      <div className="max-w-5xl mx-auto space-y-4 pb-24">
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
