import { useEffect, useState } from "react"
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"

import { getSmartQuizQuestions, submitQuiz } from "../api/courses"
import { useAuth } from "../contexts/AuthContext"
import AppShell from "../components/shell/AppShell"
import GhanaQuickRefDrawer from "../components/GhanaQuickRefDrawer"
import PaywallGate from "../components/PaywallGate"
import Button from "../components/ui/Button"
import { reportQuestionIssue, type FlagReason } from "../utils/questionFlags"
import { addMistakeFlashcard } from "../utils/flashcardDeck"
import type { QuizSubmitRequest } from "../types/api"

export default function QuizPage() {
    const { courseId } = useParams<{ courseId: string }>()
    const [searchParams] = useSearchParams()
    const { user } = useAuth()

    const mode = searchParams.get("mode") || undefined
    const focusQuestion = searchParams.get("focus_question") || undefined
    const challengeScore = searchParams.get("challenge") || undefined
    const challengerName = searchParams.get("by") || "A classmate"
    const limitParam = parseInt(searchParams.get("limit") || "", 10)
    const isReviewMode = mode === "review" || Boolean(focusQuestion)

    const [questionCount, setQuestionCount] = useState<number | "all">(
        !isNaN(limitParam) && limitParam > 0 ? limitParam : 10
    )
    const [hasStarted, setHasStarted] = useState(false)

    const { data: questionData, isLoading, isError, error } = useQuery({
        queryKey: ["quiz-questions", courseId, mode ?? "default", focusQuestion ?? "none"],
        queryFn: () => getSmartQuizQuestions(courseId!, { mode, focusQuestion }),
        enabled: !!user && !!courseId,
        retry: (failureCount, err: any) => {
            const code = err?.response?.status
            if (code === 401 || code === 403) return false
            return failureCount < 2
        },
    })

    useEffect(() => {
        const total = questionData?.questions?.length ?? 0
        if (total > 0 && !isNaN(limitParam) && limitParam > 0) {
            setQuestionCount(limitParam >= total ? "all" : limitParam)
        }
    }, [questionData, limitParam])

    useEffect(() => {
        if (courseId && challengeScore) {
            try { sessionStorage.setItem("nursify_active_challenge", JSON.stringify({ courseId, score: parseFloat(challengeScore), challenger: challengerName })) } catch {}
        }
    }, [courseId, challengeScore, challengerName])

    if (!user) return null

    if (isLoading) {
        return (
            <AppShell>
                <div className="rounded-xl border border-border bg-white p-8 text-center animate-pulse">
                    <p className="text-on-surface-muted">Loading quiz…</p>
                </div>
            </AppShell>
        )
    }

    if (isError) {
        const errStatus = (error as any)?.response?.status
        const errData = (error as any)?.response?.data
        if (errStatus === 403) {
            return (
                <AppShell>
                    <PaywallGate
                        feature={
                            errData?.course_code
                                ? `N&MC Focus · ${errData.course_code}`
                                : "N&MC Focus Licensure Drills"
                        }
                        description={
                            errData?.detail ||
                            "Unlock all 600+ high-yield scenario questions across all 13 N&MC, AHPC & MDC programmes with full rationales."
                        }
                    >
                        {null}
                    </PaywallGate>
                </AppShell>
            )
        }
        return (
            <AppShell>
                <div className="rounded-xl border border-dashed border-border bg-surface-subtle p-8 text-center">
                    <p className="text-body-sm font-medium text-on-surface">
                        Could not load quiz questions
                    </p>
                    <p className="mt-1 text-xs text-on-surface-muted">
                        Please check your connection and try again.
                    </p>
                    <div className="mt-4">
                        <Link to="/courses">
                            <Button variant="secondary" size="sm">← Back to courses</Button>
                        </Link>
                    </div>
                </div>
            </AppShell>
        )
    }

    const questions = questionData?.questions ?? []
    const unseenCount = questionData?.unseen_count ?? 0
    const missedCount = questionData?.missed_count ?? 0

    if (!questions || questions.length === 0) {
        return (
            <AppShell>
                <div className="rounded-xl border border-dashed border-border bg-surface-subtle p-8 text-center">
                    <p className="text-body-sm font-medium text-on-surface">
                        No questions available yet
                    </p>
                    <p className="mt-1 text-xs text-on-surface-muted">
                        This course's questions are coming soon.
                    </p>
                    <div className="mt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                        <Link to="/courses">
                            <Button variant="secondary" size="sm">← Back to courses</Button>
                        </Link>
                        <Link to={`/courses/${courseId}/upload`}>
                            <Button size="sm">📸 Upload past paper</Button>
                        </Link>
                    </div>
                </div>
            </AppShell>
        )
    }

    const isPro = Boolean(user.has_active_subscription || user.is_staff || user.is_superuser)
    const dailyMcqLimit = Number((questionData as any)?.daily_mcq_limit ?? 15)
    const dailyMcqRemaining = isPro ? questions.length : Math.max(0, Number((questionData as any)?.daily_mcq_remaining ?? dailyMcqLimit))
    const totalQuestions = questions.length
    const maxSelectable = isPro ? totalQuestions : Math.min(totalQuestions, dailyMcqRemaining)

    if (!isPro && dailyMcqRemaining <= 0) {
        return (
            <AppShell>
                <div className="max-w-lg mx-auto rounded-2xl border border-amber-200 bg-white p-6 text-center space-y-4 shadow-sm">
                    <p className="text-xs font-bold uppercase tracking-wider text-amber-700">
                        Daily Free Limit Reached
                    </p>
                    <h1 className="text-xl font-bold text-gray-900">
                        You have used today&apos;s {dailyMcqLimit} free MCQs
                    </h1>
                    <p className="text-sm text-gray-600 leading-relaxed">
                        Your free quota resets tomorrow. Upgrade from GHS 12 (7-day), GHS 30 (30-day), or GHS 80 (120-day Semester Pass) for unlimited daily MCQs plus all 600+ N&amp;MC Focus licensure drills.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-1">
                        <Link to="/subscribe">
                            <Button size="md">Unlock Unlimited — From GHS 12 →</Button>
                        </Link>
                        <Link to="/courses">
                            <Button variant="secondary" size="md">← Back to courses</Button>
                        </Link>
                    </div>
                </div>
            </AppShell>
        )
    }
    const selectedCount = questionCount === "all" ? maxSelectable : Math.min(questionCount, maxSelectable)

    if (hasStarted && (isPro || dailyMcqRemaining > 0)) {
        return <QuizInProgress questions={questions.slice(0, selectedCount)} courseId={courseId!} isReviewMode={isReviewMode} />
    }

    const presets = [5, 10, 20, 30, 50].filter((n) => n < maxSelectable)
    if (maxSelectable > 0) presets.push(maxSelectable === questionCount ? 0 : maxSelectable)
    const uniquePresets = Array.from(new Set(presets)).filter((n) => n > 0).slice(0, 4)

    return (
        <AppShell>
            <div className="max-w-2xl mx-auto space-y-6">
                <Link
                    to={isReviewMode ? "/dashboard" : "/courses"}
                    className="inline-flex items-center gap-1 text-xs text-on-surface-muted hover:text-brand-700 font-medium"
                >
                    ← {isReviewMode ? "Back to dashboard" : "Back to courses"}
                </Link>

                <div>
                    {challengeScore && (
                        <div className="mb-3 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-950">
                            🏆 Head-to-Head Battle vs. {challengerName}: Beat their {challengeScore}% score on this quiz!
                        </div>
                    )}
                    <p className="text-[11px] font-bold text-brand-700 uppercase tracking-wider">
                        {isReviewMode ? "Daily Review Drill" : "Practice Quiz"}
                    </p>
                    <h1 className="mt-1 text-3xl font-serif font-bold text-gray-900">
                        {maxSelectable} question{maxSelectable === 1 ? "" : "s"} available
                    </h1>
                    <p className="mt-2 text-sm text-on-surface-muted">
                        {isReviewMode
                            ? "Your previously missed questions are queued first so you can turn weak spots into mastery."
                            : "Choose how many questions you want to practice. New questions are prioritized first."}
                    </p>
                </div>

                {isReviewMode && missedCount > 0 && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-4 flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5 text-amber-700">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-amber-950">
                                {missedCount} unmastered missed question{missedCount === 1 ? "" : "s"} queued first
                            </p>
                            <p className="text-xs text-amber-900 mt-0.5">
                                {focusQuestion
                                    ? "The question you selected from your Daily Review Queue is #1, followed by your remaining missed items."
                                    : "Your most frequently missed items appear first, padded with fresh questions to complete your drill."}
                            </p>
                        </div>
                    </div>
                )}

                {/* Unseen badge */}
                {!isReviewMode && unseenCount > 0 && (
                    <div className="rounded-xl border border-brand-200 bg-gradient-to-br from-brand-50 to-brand-100/50 p-4 flex items-start gap-3">
                        <div className="flex-shrink-0 mt-0.5">
                            <svg className="w-5 h-5 text-brand-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-brand-900">
                                {unseenCount} new question{unseenCount === 1 ? "" : "s"} waiting for you
                            </p>
                            <p className="text-xs text-brand-800 mt-0.5">
                                We'll prioritize fresh questions so you never see repeats until you've covered them all.
                            </p>
                        </div>
                    </div>
                )}

                {/* Past Paper Upload Card */}
                <div className="rounded-xl border border-dashed border-border bg-surface-subtle p-4">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-sm font-medium text-on-surface">Have a past paper photo?</p>
                            <p className="text-xs text-on-surface-muted mt-0.5">
                                Upload it and AI will extract the questions for this course.
                            </p>
                        </div>
                        <Link to={`/courses/${courseId}/upload`}>
                            <Button variant="secondary" size="sm">📸 Upload</Button>
                        </Link>
                    </div>
                </div>

                {!isPro && (<div className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${dailyMcqRemaining > 0 ? "border-amber-300 bg-amber-50/80 text-amber-950" : "border-rose-300 bg-rose-50 text-rose-950"}`}><div><p className="text-sm font-bold">{dailyMcqRemaining > 0 ? `Free Daily Practice: ${dailyMcqRemaining} of ${dailyMcqLimit} MCQs remaining today` : `You've used all ${dailyMcqLimit} free practice MCQs for today`}</p><p className="text-xs opacity-90 mt-0.5">{dailyMcqRemaining > 0 ? "Complete this drill for instant rationales, or unlock Pro for unlimited questions." : "Resets tomorrow — or unlock unlimited drills & CBT mocks now."}</p></div><Link to="/subscribe" className="shrink-0"><Button size="sm">Unlock Pro →</Button></Link></div>)}
                <div className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 space-y-6 shadow-sm">
                    <div>
                        <p className="text-lg font-bold text-gray-900">How many questions?</p>
                        <p className="mt-1 text-xs text-gray-500">
                            Pick a quick preset or enter a custom number.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {uniquePresets.map((n) => {
                            const isActive = (n === maxSelectable ? questionCount === "all" : questionCount === n)
                            return (
                                <button
                                    key={n}
                                    type="button"
                                    onClick={() => setQuestionCount(n === maxSelectable ? "all" : n)}
                                    className={`rounded-xl border-2 p-4 text-center transition-all ${isActive
                                            ? "border-brand-500 bg-brand-50 shadow-sm"
                                            : "border-gray-200 bg-white hover:border-brand-300 hover:bg-gray-50"
                                        }`}
                                >
                                    <p className={`text-xl font-bold ${isActive ? "text-brand-800" : "text-gray-700"}`}>
                                        {n === maxSelectable ? "All" : n}
                                    </p>
                                    <p className={`mt-0.5 text-[10px] uppercase tracking-wider font-semibold ${isActive ? "text-brand-600" : "text-gray-400"}`}>
                                        {n === maxSelectable ? "Every Q" : "questions"}
                                    </p>
                                </button>
                            )
                        })}
                    </div>

                    <div className="pt-4 border-t border-gray-100">
                        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                            Or enter a custom amount (1-{maxSelectable}):
                        </label>
                        <input
                            type="number"
                            min={1}
                            max={maxSelectable}
                            value={questionCount === "all" ? maxSelectable : questionCount}
                            onChange={(e) => {
                                const v = parseInt(e.target.value)
                                if (isNaN(v)) return
                                const clamped = Math.max(1, Math.min(v, maxSelectable))
                                setQuestionCount(clamped === maxSelectable ? "all" : clamped)
                            }}
                            className="mt-3 w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-3 text-lg font-semibold focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
                        />
                    </div>
                </div>

                <div className="rounded-2xl border border-brand-200 bg-brand-50 p-6 shadow-sm">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <p className="text-base font-bold text-brand-900">
                                {isReviewMode ? "Ready for your review drill?" : "Ready to practice?"}
                            </p>
                            <p className="mt-1 text-sm text-brand-800 font-medium">
                                {selectedCount} question{selectedCount === 1 ? "" : "s"} · ~{Math.ceil(selectedCount * 1.2)} min
                            </p>
                        </div>
                        <Button
                            size="lg"
                            className="w-full sm:w-auto bg-brand-700 hover:bg-brand-800 text-white shadow-md shadow-brand-500/20"
                            onClick={() => setHasStarted(true)}
                        >
                            {isReviewMode ? "Start review drill →" : "Start practice →"}
                        </Button>
                    </div>
                </div>
            </div>
        </AppShell>
    )
}

// The actual quiz-taking component
function QuizInProgress({
    questions,
    courseId,
    isReviewMode,
}: {
    questions: any[]
    courseId: string
    isReviewMode: boolean
}) {
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const [flaggingQId, setFlaggingQId] = useState<string | null>(null)
    const [flaggedMap, setFlaggedMap] = useState<Record<string, string>>({})
    const [answers, setAnswers] = useState<Record<string, string>>({})
    const [submitError, setSubmitError] = useState<string | null>(null)
    const [quickRefOpen, setQuickRefOpen] = useState(false)

    const submitMutation = useMutation({
        mutationFn: submitQuiz,
        onSuccess: async (result) => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["daily-review-queue"] }),
                queryClient.invalidateQueries({ queryKey: ["weak-areas"] }),
                queryClient.invalidateQueries({ queryKey: ["quiz-history"] }),
                queryClient.invalidateQueries({ queryKey: ["quiz-questions", courseId] }),
            ])
            navigate(`/quizzes/results/${result.id}`)
        },
        onError: (err: any) => {
            const detail = err?.response?.data
            if (detail && typeof detail === "object") {
                const messages = Object.entries(detail).map(
                    ([key, val]) => `${key}: ${Array.isArray(val) ? val.join(", ") : val}`
                )
                setSubmitError(messages.join(" · "))
            } else {
                setSubmitError("Failed to submit quiz. Please try again.")
            }
        },
    })

    const maxSelectable = questions.length
    const answeredCount = Object.keys(answers).length
    const canSubmit = answeredCount > 0 && !submitMutation.isPending

    function getChoices(q: any): { id: string; text: string; position: number }[] {
        const raw = q.choices ?? q.options ?? []
        if (!Array.isArray(raw)) return []
        return raw
            .map((c: any, idx: number) => ({
                id: String(c.id ?? c.key ?? idx),
                text: c.text ?? c.label ?? c.value ?? String(c),
                position: typeof c.position === "number" ? c.position : idx,
            }))
            .sort((a, b) => a.position - b.position)
    }

    function getQuestionText(q: any): string {
        return q.text ?? q.question_text ?? q.prompt ?? ""
    }

    function handleSubmit() {
        setSubmitError(null)
        const payload: QuizSubmitRequest = {
            course_id: courseId,
            answers: questions.map((q) => ({
                question_id: String(q.id),
                choice_id: answers[String(q.id)] ?? null,
            })),
        }
        for (const q of questions.slice(0, 5)) {
            const chosenId = answers[String(q.id)]
            const opts = getChoices(q)
            const chosenOpt = opts.find((o) => o.id === chosenId)
            addMistakeFlashcard({
                id: `quiz-q-${q.id}`,
                program: `Course ${courseId || ''}`,
                topic: 'Quiz Practice Drill',
                front: getQuestionText(q),
                back: chosenOpt ? `Your selected choice: ${chosenOpt.text}` : 'Review the correct priority option in the course bank.',
                rationale: (q as { rationale?: string }).rationale || 'Practice active recall and verify the priority nursing step.',
            })
        }
        submitMutation.mutate(payload)
    }

    return (
        <AppShell>
            <div className="max-w-4xl lg:max-w-7xl mx-auto pb-40 lg:pb-16">
                {/* Sticky Progress Header */}
                <div className="sticky top-[60px] lg:top-[72px] z-20 bg-white/95 backdrop-blur-md border border-gray-200 py-3 px-4 mb-8 -mx-4 sm:mx-0 sm:rounded-xl sm:shadow-sm flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <Link to={isReviewMode ? "/dashboard" : "/courses"} className="text-gray-400 hover:text-gray-700 hidden sm:block">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                        </Link>
                        <div>
                            <p className="text-[10px] font-bold text-brand-600 uppercase tracking-wider">
                                {isReviewMode ? "Missed-Question Review" : "Practice Exam"}
                            </p>
                            <p className="text-sm font-bold text-gray-900">{answeredCount} of {maxSelectable} answered</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <a
                            href={`https://wa.me/?text=${encodeURIComponent(`I am drilling ${maxSelectable} NMC questions on Nursify GH! Try beating my score: https://nursifygh.vercel.app/quizzes/${courseId}?challenge=80&by=Classmate`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hidden sm:inline-flex items-center rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                        >
                            📲 Challenge Group
                        </a>
                        <button
                            type="button"
                            onClick={() => setQuickRefOpen(true)}
                            className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-100 transition-colors"
                        >
                            Ghana Quick Ref
                        </button>
                        <div className="w-24 sm:w-44 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-brand-500 transition-all duration-300"
                                style={{ width: `${(answeredCount / maxSelectable) * 100}%` }}
                            />
                        </div>
                    </div>
                </div>

                {/* Questions List */}
                <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[minmax(0,1fr)_330px] lg:gap-7 lg:items-start">
                <div className="space-y-6 min-w-0">
                    {questions.map((q, i) => {
                        const choices = getChoices(q)
                        const selectedChoiceId = answers[String(q.id)]

                        return (
                            <div id={`quiz-q-${i + 1}`} key={String(q.id)} className="scroll-mt-28 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
                                <div className="flex gap-4 mb-6">
                                    <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-brand-50 text-brand-700 font-bold text-sm border border-brand-100">
                                        {i + 1}
                                    </span>
                                    <h3 className="text-lg font-semibold text-gray-900 leading-relaxed mt-1">
                                        {getQuestionText(q)}
                                    </h3>
                                </div>

                                <div className="space-y-3 pl-0 sm:pl-12">
                                    {choices.map((choice) => {
                                        const isSelected = selectedChoiceId === choice.id
                                        return (
                                            <label
                                                key={choice.id}
                                                className={`flex items-start p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${isSelected
                                                        ? "border-brand-500 bg-brand-50/50 shadow-sm"
                                                        : "border-gray-200 bg-white hover:border-brand-300 hover:bg-gray-50"
                                                    }`}
                                            >
                                                <div className="flex items-center h-5 mt-0.5">
                                                    <input
                                                        type="radio"
                                                        name={`question-${q.id}`}
                                                        checked={isSelected}
                                                        onChange={() => setAnswers((prev) => ({ ...prev, [String(q.id)]: choice.id }))}
                                                        className="w-5 h-5 text-brand-600 border-gray-300 focus:ring-brand-500"
                                                    />
                                                </div>
                                                <span className={`ml-3 text-sm sm:text-base ${isSelected ? "text-brand-900 font-medium" : "text-gray-700"}`}>
                                                    {choice.text}
                                                </span>
                                            </label>
                                        )
                                    })}
                                </div>
                                <div className="mt-3 pt-2.5 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                                    {flaggedMap[String(q.id)] ? (
                                        <span className="text-emerald-700 font-semibold">✓ Flagged ({flaggedMap[String(q.id)]}) - sent to admin review queue</span>
                                    ) : flaggingQId === String(q.id) ? (
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="text-gray-500 font-medium">Select issue:</span>
                                            {(["Typo / Grammar", "Ambiguous Answer Key", "Duplicate Question", "Out of NMC Syllabus"] as FlagReason[]).map((reason) => (
                                                <button
                                                    key={reason}
                                                    type="button"
                                                    onClick={async () => {
                                                        await reportQuestionIssue({
                                                            questionId: String(q.id),
                                                            courseId: String(courseId || ""),
                                                            questionText: String((q as { text?: string; stem?: string }).text || (q as { stem?: string }).stem || "Quiz Question"),
                                                            reason,
                                                            reportedBy: "Student",
                                                        })
                                                        setFlaggedMap((prev) => ({ ...prev, [String(q.id)]: reason }))
                                                        setFlaggingQId(null)
                                                    }}
                                                    className="rounded-md border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-100"
                                                >
                                                    {reason}
                                                </button>
                                            ))}
                                            <button type="button" onClick={() => setFlaggingQId(null)} className="text-gray-400 hover:text-gray-600 px-1">Cancel</button>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setFlaggingQId(String(q.id))}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100 transition-colors"
                                        >
                                            ⚑ Report Issue
                                        </button>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>

                {/* Sticky Desktop Question Navigator & Quick Submit Sidebar */}
                <aside className="hidden lg:block lg:sticky lg:top-24 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                        <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                                Question Navigator
                            </p>
                            <p className="text-sm font-extrabold text-gray-900 mt-0.5">
                                {answeredCount} of {maxSelectable} Answered
                            </p>
                        </div>
                        <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700">
                            {Math.round((answeredCount / Math.max(1, maxSelectable)) * 100)}%
                        </span>
                    </div>

                    <div className="grid grid-cols-5 gap-2 max-h-[340px] overflow-y-auto pr-1">
                        {questions.map((q, idx) => {
                            const isAnswered = Boolean(answers[String(q.id)])
                            const isFlagged = Boolean(flaggedMap[String(q.id)])
                            return (
                                <button
                                    key={String(q.id)}
                                    type="button"
                                    onClick={() => {
                                        document.getElementById(`quiz-q-${idx + 1}`)?.scrollIntoView({ behavior: "smooth", block: "start" })
                                    }}
                                    className={`h-9 w-full rounded-lg text-xs font-bold transition ${
                                        isFlagged
                                            ? "border-2 border-amber-500 bg-amber-50 text-amber-900"
                                            : isAnswered
                                            ? "border border-emerald-300 bg-emerald-50 text-emerald-900"
                                            : "border border-gray-200 bg-gray-50 text-gray-600 hover:border-brand-400 hover:text-brand-700"
                                    }`}
                                >
                                    {idx + 1}
                                </button>
                            )
                        })}
                    </div>

                    <div className="pt-2 border-t border-gray-100 space-y-2">
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={submitMutation.isPending || answeredCount === 0}
                            className="w-full rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 px-4 py-2.5 text-sm font-extrabold text-white shadow-xs transition-colors"
                        >
                            {submitMutation.isPending ? "Grading..." : `Submit Quiz (${answeredCount}/${maxSelectable})`}
                        </button>
                        <button
                            type="button"
                            onClick={() => setQuickRefOpen(true)}
                            className="w-full rounded-xl border border-brand-200 bg-brand-50/70 hover:bg-brand-100 px-3 py-2 text-xs font-bold text-brand-800 transition-colors"
                        >
                            Open Ghana Clinical Quick Ref
                        </button>
                    </div>
                </aside>
                </div>

                {submitError && (
                    <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
                        <p className="text-sm font-medium text-red-800">{submitError}</p>
                    </div>
                )}

                {/* Sticky Submit Bar */}
                <div className="fixed bottom-16 lg:bottom-0 inset-x-0 z-30 bg-white border-t border-gray-200 p-4 lg:pl-60 print:hidden shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
                    <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div className="text-center sm:text-left">
                            <p className="text-sm font-bold text-gray-900">
                                {answeredCount === maxSelectable ? "All questions answered!" : `${maxSelectable - answeredCount} questions remaining`}
                            </p>
                            <p className="text-xs text-gray-500 hidden sm:block">
                                {answeredCount === maxSelectable ? "Click submit to see your score and rationales." : "You can still change your answers."}
                            </p>
                        </div>

                        <button
                            onClick={handleSubmit}
                            disabled={!canSubmit}
                            className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-bold text-sm shadow-sm transition-all ${canSubmit
                                    ? "bg-brand-700 hover:bg-brand-800 text-white shadow-brand-500/20 shadow-lg"
                                    : "bg-gray-200 text-gray-400 cursor-not-allowed"
                                }`}
                        >
                            {submitMutation.isPending ? "Submitting…" : "Submit quiz →"}
                        </button>
                    </div>
                </div>
            </div>

            <GhanaQuickRefDrawer open={quickRefOpen} onClose={() => setQuickRefOpen(false)} />
        </AppShell>
    )
}
