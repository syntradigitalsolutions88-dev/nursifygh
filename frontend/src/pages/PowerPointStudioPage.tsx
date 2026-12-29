import { Link } from "react-router-dom"
import AssignmentStudioPage from "./AssignmentStudioPage"

export default function PowerPointStudioPage() {
    return (
        <div className="space-y-4">
            <div className="mx-auto max-w-6xl px-3 pt-4 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 via-white to-teal-50 p-4 shadow-2xs">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-amber-600 px-2.5 py-0.5 text-xs font-black uppercase tracking-wide text-white">
                                PowerPoint Studio
                            </span>
                            <span className="text-xs font-bold text-slate-600">
                                16:9 Widescreen Decks • Slide Pictures • Speaker Notes
                            </span>
                        </div>
                        <h1 className="text-lg font-black text-slate-900">
                            Presentation &amp; Seminar Slide Dashboard
                        </h1>
                        <p className="text-xs text-slate-700">
                            <strong>Option 1 (Slides Only):</strong> Enter your seminar topic or lecture notes below and generate a PowerPoint deck directly without creating a Word or PDF paper.{" "}
                            <strong>Option 2 (From an Assignment):</strong> Write your assignment in Documents Studio and click <em>Turn Assignment into PowerPoint Slides</em> to bring it here automatically.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Link
                            to="/assignments"
                            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-extrabold text-slate-800 hover:bg-slate-50"
                        >
                            ← Documents Dashboard (PDF &amp; Word)
                        </Link>
                    </div>
                </div>
            </div>
            <AssignmentStudioPage defaultFormatMode="slides" />
        </div>
    )
}
