import { useEffect } from "react"
import api from "../api/client"
import { Link } from "react-router-dom"
import AppShell from "../components/shell/AppShell"
import SnapToStudyPack from "../components/SnapToStudyPack"

export default function StudyPackPage() {
    useEffect(() => {
        const k = "nursify_feat_ping_SNAP_STUDY_PACK"
        try {
            const last = Number(sessionStorage.getItem(k) || "0")
            if (Date.now() - last < 15 * 60 * 1000) return
            sessionStorage.setItem(k, String(Date.now()))
        } catch {}
        api.post("/accounts/telemetry/event/", {
            event_type: "PAGE_VISIT",
            feature_key: "SNAP_STUDY_PACK",
            feature_label: "Snap-to-Study-Pack Generator",
            route_path: "/study-pack",
        }).catch(() => {})
    }, [])

    return (
        <AppShell>
      <div className="max-w-4xl mx-auto mb-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 relative h-32 sm:h-40">
        <img
          src="/images/features/snap-study-notes.jpg"
          onError={(e) => { e.currentTarget.style.display = "none" }}
          alt="Student scanning handwritten lecture notes"
          className="h-full w-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-950/45 to-transparent flex items-end p-4">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-300">Vision &amp; Doc AI</span>
            <h2 className="text-base sm:text-lg font-black text-white">Snap Any Handout into Notes, Slides &amp; MCQs</h2>
          </div>
        </div>
      </div>
            <div className="mx-auto max-w-4xl space-y-4 pb-10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-700 shadow-2xs transition-colors"
                    >
                        <span>← Back to Dashboard</span>
                    </Link>
                    <span className="text-xs font-semibold text-slate-500">
                        Vision &amp; Document Study Generator
                    </span>
                </div>

                <SnapToStudyPack />
            </div>
        </AppShell>
    )
}
