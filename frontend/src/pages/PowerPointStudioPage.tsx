import { Link } from "react-router-dom"
import AssignmentStudioPage from "./AssignmentStudioPage"

export default function PowerPointStudioPage() {
    return (
        <div>
            <div className="mx-auto max-w-6xl px-3 pt-3 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/90 px-4 py-2.5 text-xs">
                    <span className="font-semibold text-amber-950">
                        <strong>PowerPoint Mode:</strong> Generate slides directly from any topic below, or import an assignment from Documents Studio.
                    </span>
                    <Link
                        to="/assignments"
                        className="shrink-0 rounded-lg border border-amber-300 bg-white hover:bg-amber-100/70 px-3 py-1.5 font-extrabold text-amber-950 transition"
                    >
                        ← Switch to Documents (PDF &amp; Word)
                    </Link>
                </div>
            </div>
            <AssignmentStudioPage defaultFormatMode="slides" />
        </div>
    )
}
