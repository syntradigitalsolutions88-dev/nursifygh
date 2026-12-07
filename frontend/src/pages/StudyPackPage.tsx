import { Link } from "react-router-dom"
import AppShell from "../components/shell/AppShell"
import SnapToStudyPack from "../components/SnapToStudyPack"

export default function StudyPackPage() {
    return (
        <AppShell>
            <div className="mx-auto max-w-4xl space-y-4 pb-10">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <Link
                        to="/dashboard"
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
