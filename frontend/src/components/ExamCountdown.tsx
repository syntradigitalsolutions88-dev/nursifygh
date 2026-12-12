import { useState } from "react"
import { useAuth } from "../contexts/AuthContext"
import { getRegulatoryCouncilCode, isAlliedHealthProgram } from "../types/api"
import { api } from "../api/client"

export default function ExamCountdown() {
    const { user, setUser } = useAuth()
    const isAlliedHealth = Boolean(user?.program && isAlliedHealthProgram(user.program)) && !(user?.is_staff || user?.is_superuser)
    const [examDate, setExamDate] = useState(user?.exam_date || "")
    const [isEditing, setIsEditing] = useState(!user?.exam_date)
    const [saving, setSaving] = useState(false)

    const daysLeft = examDate
        ? Math.ceil((new Date(examDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24))
        : null

    const isPastDate = daysLeft !== null && daysLeft <= 0

    const handleSave = async () => {
        if (!examDate) return
        setSaving(true)
        try {
            const res = await api.patch("/accounts/me/", { exam_date: examDate })
            if (setUser) setUser(res.data)
            setIsEditing(false)
        } catch (err) {
            console.error("Failed to save exam date", err)
            alert("Failed to save date. Please try again.")
        } finally {
            setSaving(false)
        }
    }

    if (isEditing) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3">
                <div>
                    <div className="flex items-center justify-between">
                        <span className="rounded-full bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 text-[11px] font-bold text-teal-800">
                            N&amp;MC Exam Target
                        </span>
                        {user?.exam_date && (
                            <button
                                type="button"
                                onClick={() => setIsEditing(false)}
                                className="text-xs font-semibold text-slate-400 hover:text-slate-600"
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                    <p className="mt-2 text-sm font-bold text-slate-900">
                        Set your target exam date
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Keep a live countdown visible on your study dashboard.
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    <input
                        type="date"
                        value={examDate}
                        onChange={(e) => setExamDate(e.target.value)}
                        className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                    />
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving || !examDate}
                        className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-bold text-white disabled:opacity-50 transition-colors shrink-0"
                    >
                        {saving ? "Saving..." : "Save"}
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3">
            <div>
                <div className="flex items-center justify-between gap-2">
                    <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${
                            isPastDate
                                ? "bg-amber-50 border-amber-200 text-amber-800"
                                : "bg-teal-50 border-teal-200/80 text-teal-800"
                        }`}
                    >
                        {isPastDate ? "Target Date Reached" : isAlliedHealth && user?.program ? `${getRegulatoryCouncilCode(user.program)} Exam Countdown` : "N&MC Exam Countdown"}
                    </span>
                    <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="text-xs font-bold text-teal-700 hover:text-teal-900"
                    >
                        {isPastDate ? "Update Date" : "Edit"}
                    </button>
                </div>

                {isPastDate ? (
                    <div className="mt-2">
                        <p className="text-base font-bold text-slate-900">
                            Set your next sitting date
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                            Previous target:{" "}
                            {new Date(examDate).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                            })}
                        </p>
                    </div>
                ) : (
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-3xl font-black tracking-tight text-slate-900">
                                {daysLeft}
                            </span>
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                                {daysLeft === 1 ? "Day Left" : "Days Left"}
                            </span>
                        </div>
                        <span className="text-xs font-medium text-slate-500">
                            {new Date(examDate).toLocaleDateString("en-GB", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                            })}
                        </span>
                    </div>
                )}
            </div>

            <div className="pt-1">
                {isPastDate ? (
                    <button
                        type="button"
                        onClick={() => setIsEditing(true)}
                        className="rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-800 transition-colors"
                    >
                        Set New Exam Date →
                    </button>
                ) : (
                    <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                            className="h-full rounded-full bg-teal-600 transition-all"
                            style={{
                                width: `${Math.max(10, Math.min(100, 100 - (daysLeft || 0)))}%`,
                            }}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}
