import { useState } from "react"
import {
    loadQuestionFlags,
    updateQuestionFlagStatus,
    type QuestionFlagItem,
} from "../utils/questionFlags"

export default function AdminFlagTriageQueue() {
    const [flags, setFlags] = useState<QuestionFlagItem[]>(() => loadQuestionFlags())
    const [filter, setFilter] = useState<"OPEN" | "ALL">("OPEN")

    const visibleFlags = filter === "OPEN" ? flags.filter((f) => f.status === "OPEN") : flags
    const openCount = flags.filter((f) => f.status === "OPEN").length

    async function handleAction(item: QuestionFlagItem, status: "RESOLVED" | "UNPUBLISHED") {
        const next = await updateQuestionFlagStatus(item.id, item.questionId, status)
        setFlags(next)
    }

    return (
        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-on-surface">
                            Question Quality &amp; Flag Triage Queue
                        </h2>
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                            {openCount} Open
                        </span>
                    </div>
                    <p className="text-xs text-on-surface-muted mt-0.5">
                        Review student-reported typos, ambiguous keys, or duplicates and resolve or unpublish in one click.
                    </p>
                </div>

                <div className="flex gap-1.5">
                    <button
                        type="button"
                        onClick={() => setFilter("OPEN")}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            filter === "OPEN"
                                ? "bg-brand-primary text-white"
                                : "border border-border bg-white text-on-surface"
                        }`}
                    >
                        Open ({openCount})
                    </button>
                    <button
                        type="button"
                        onClick={() => setFilter("ALL")}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                            filter === "ALL"
                                ? "bg-brand-primary text-white"
                                : "border border-border bg-white text-on-surface"
                        }`}
                    >
                        All ({flags.length})
                    </button>
                </div>
            </div>

            {visibleFlags.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border bg-surface-subtle p-6 text-center text-xs text-on-surface-muted">
                    No {filter === "OPEN" ? "open " : ""}flagged questions right now. When students tap &ldquo;Report Issue&rdquo; during a quiz, items appear here automatically.
                </div>
            ) : (
                <div className="space-y-3">
                    {visibleFlags.map((item) => (
                        <div
                            key={item.id}
                            className="rounded-xl border border-border bg-surface-subtle p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                            <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded bg-red-100 px-2 py-0.5 text-[11px] font-bold text-red-800">
                                        {item.reason}
                                    </span>
                                    <span className="text-xs font-mono text-on-surface-muted">
                                        Course: {item.courseId} • Q#{item.questionId}
                                    </span>
                                    <span className="text-[11px] text-on-surface-muted">
                                        by {item.reportedBy}
                                    </span>
                                </div>
                                <p className="text-sm font-medium text-on-surface">{item.questionText}</p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                {item.status === "OPEN" ? (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => handleAction(item, "RESOLVED")}
                                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                                        >
                                            ✓ Mark Fixed
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleAction(item, "UNPUBLISHED")}
                                            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
                                        >
                                            Unpublish
                                        </button>
                                    </>
                                ) : (
                                    <span className="rounded-full bg-gray-200 px-2.5 py-1 text-[11px] font-bold text-gray-700">
                                        {item.status}
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    )
}
