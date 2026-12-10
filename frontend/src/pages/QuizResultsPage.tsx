import { Link, useParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"

import { getQuizAttempt } from "../api/courses"
import { useAuth } from "../contexts/AuthContext"
import { getSubscriptionStatus } from "../api/payments"
import AppShell from "../components/shell/AppShell"
import Badge from "../components/ui/Badge"
import Button from "../components/ui/Button"

export default function QuizResultsPage() {
    const { attemptId } = useParams<{ attemptId: string }>()
    const { user } = useAuth()

    const { data: subStatus } = useQuery({
        queryKey: ["subscription-status"],
        queryFn: getSubscriptionStatus,
        staleTime: 60_000,
    })

    const { data: attempt, isLoading, error, refetch, isFetching } = useQuery({
        queryKey: ["quiz-attempt", attemptId],
        queryFn: () => getQuizAttempt(attemptId!),
        enabled: !!attemptId,
        retry: 2,
    })

    if (isLoading) {
        return (
            <AppShell>
                <div className="text-center py-20 text-gray-500 animate-pulse">
                    Loading results…
                </div>
            </AppShell>
        )
    }

    if (error || !attempt) {
        const status = (error as any)?.response?.status
        const isNotFound = status === 404
        return (
            <AppShell>
                <div className="rounded-xl border border-border bg-white p-8 text-center space-y-4">
                    <h1 className="text-h3 text-danger-700">
                        {isNotFound ? "Results not found" : "Could not load quiz results"}
                    </h1>
                    <p className="text-sm text-on-surface-muted max-w-md mx-auto">
                        {isNotFound
                            ? "This quiz attempt could not be found on your account."
                            : "Please check your internet connection and tap Retry to load your answers and rationales."}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <Button onClick={() => refetch()} loading={isFetching}>
                            Retry
                        </Button>
                        <Link to="/courses">
                            <Button variant="secondary">← Back to Courses</Button>
                        </Link>
                    </div>
                </div>
            </AppShell>
        )
    }

    // If it has 35+ questions, it was a Mock Exam
    const isMockExam = attempt.total_questions >= 35

    const scoreNum = parseFloat(attempt.score_percentage)
    const pageTitle = isMockExam ? "Level Mock Exam Results" : attempt.course_title
    const pageSubtitle = isMockExam ? "Simulated Exam" : attempt.course_code

    const missedAnswers = attempt.answers.filter((a) => !a.is_correct)
    const missedCount = missedAnswers.length
    const firstMissedQuestionId = missedAnswers[0]?.question?.id
    const drillLimit = Math.max(missedCount, 5)

    return (
        <AppShell>
            <div className="max-w-4xl mx-auto space-y-8 pb-36 sm:pb-20">

                {/* Score Header Card */}
                <div className="rounded-3xl bg-[#064e3b] bg-gradient-to-br from-brand-900 to-brand-700 p-8 sm:p-12 !text-white shadow-xl relative overflow-hidden text-center">
                    <div className="relative z-10">
                        <p className="text-brand-200 font-bold tracking-wider uppercase text-xs sm:text-sm mb-2">{pageSubtitle}</p>
                        <h1 className="text-2xl sm:text-3xl font-serif font-bold !text-white mb-6">{pageTitle}</h1>

                        <div className="inline-block rounded-2xl bg-[#022c22]/90 border border-white/20 p-6 sm:p-8">
                            <p className="text-emerald-100 !text-emerald-100 text-sm font-medium mb-1">Your Score</p>
                            <h2 className="text-6xl sm:text-7xl font-black !text-white mb-2">{attempt.score_percentage}%</h2>
                            <p className="text-emerald-50 !text-emerald-50 text-sm">
                                <strong className="text-white">{attempt.correct_answers}</strong> out of <strong className="text-white">{attempt.total_questions}</strong> correct
                            </p>
                        </div>

                        <div className="mt-8 flex flex-wrap justify-center gap-3">
                            <Link to={isMockExam ? "/dashboard" : "/courses"}>
                                <Button variant="secondary" className="!bg-[#065f46] !text-white !border-white/30 hover:!bg-[#047857]">
                                    {isMockExam ? "Back to Dashboard" : "Back to courses"}
                                </Button>
                            </Link>
                            {!isMockExam && missedCount > 0 && firstMissedQuestionId && (
                                <Link to={`/quizzes/${attempt.course_id}?mode=review&focus_question=${firstMissedQuestionId}&limit=${drillLimit}`}>
                                    <Button className="!bg-amber-400 !text-brand-950 hover:!bg-amber-300 whitespace-nowrap font-bold shadow-md">
                                        Drill {missedCount} Missed Question{missedCount === 1 ? "" : "s"} →
                                    </Button>
                                </Link>
                            )}
                            <Link to={isMockExam ? "/mock-exam" : `/quizzes/${attempt.course_id}`}>
                                <Button className="!bg-white !text-gray-900 hover:!bg-gray-100 whitespace-nowrap font-semibold">
                                    {isMockExam ? "Take another Mock Exam" : "Try again"}
                                </Button>
                            </Link>
                        </div>
                    </div>
                </div>

                {(() => {
                    try {
                        const raw = sessionStorage.getItem("nursify_active_challenge")
                        if (!raw) return null
                        const ch = JSON.parse(raw)
                        if (String(ch.courseId) !== String(attempt.course_id) || isNaN(Number(ch.score))) return null
                        const target = Number(ch.score)
                        const won = scoreNum > target
                        const tied = scoreNum === target
                        return (
                            <div className={`rounded-2xl border-2 p-5 text-center shadow-sm ${won ? "border-emerald-400 bg-emerald-50 text-emerald-950" : tied ? "border-amber-400 bg-amber-50 text-amber-950" : "border-indigo-300 bg-indigo-50 text-indigo-950"}`}>
                                <p className="text-xs font-extrabold uppercase tracking-wider">{won ? "🏆 Victory! You Beat the Challenge" : tied ? "🤝 Dead Heat!" : "⚔️ Close Battle!"}</p>
                                <p className="text-lg font-black mt-1">You: {attempt.score_percentage}% vs. {ch.challenger}: {target}%</p>
                                <p className="text-xs mt-1 opacity-90">{won ? `You outscored ${ch.challenger} by ${(scoreNum - target).toFixed(0)}%! Send your score back on WhatsApp.` : `Try again to beat ${ch.challenger}'s ${target}% mark!`}</p>
                            </div>
                        )
                    } catch { return null }
                })()}

                {/* Detailed Breakdown */}
                <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
                        <h2 className="text-2xl font-serif font-bold text-gray-900">Review &amp; Rationales</h2>
                        <div className="flex items-center gap-3">
                            {!isMockExam && missedCount > 0 && firstMissedQuestionId && (
                                <Link
                                    to={`/quizzes/${attempt.course_id}?mode=review&focus_question=${firstMissedQuestionId}&limit=${drillLimit}`}
                                    className="text-xs font-bold text-brand-700 hover:underline"
                                >
                                    Practice {missedCount} missed →
                                </Link>
                            )}
                            <Badge variant={scoreNum >= 50 ? "success" : "danger"}>
                                {scoreNum >= 50 ? "Passed" : "Needs Improvement"}
                            </Badge>
                        </div>
                    </div>

                    {attempt.answers.map((answer, idx) => {
                        const q = answer.question
                        const isCorrect = answer.is_correct

                        return (
                            <div key={q.id} className={`rounded-2xl border-2 p-6 sm:p-8 ${isCorrect ? "border-green-200 bg-green-50/30" : "border-red-200 bg-red-50/30"}`}>

                                <div className="flex items-start gap-4 mb-6">
                                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${isCorrect ? "bg-green-500" : "bg-red-500"}`}>
                                        {isCorrect ? "✓" : "✗"}
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Question {idx + 1}</p>
                                        <h3 className="text-lg font-semibold text-gray-900 leading-relaxed">{q.text}</h3>
                                    </div>
                                </div>

                                <div className="space-y-3 pl-0 sm:pl-12 mb-6">
                                    {q.choices
                                        .slice()
                                        .sort((a: any, b: any) => a.position - b.position)
                                        .map((choice: any) => {
                                            const isTheCorrectAnswer = q.correct_choice_id === choice.id
                                            const isSelected = answer.selected_choice_id === choice.id

                                            let bgClass = "bg-white border-gray-200 text-gray-600"
                                            if (isTheCorrectAnswer) bgClass = "bg-green-100 border-green-400 text-green-900 font-medium"
                                            else if (isSelected && !isTheCorrectAnswer) bgClass = "bg-red-100 border-red-400 text-red-900 opacity-90"

                                            return (
                                                <div key={choice.id} className={`p-4 rounded-xl border ${bgClass} flex items-start gap-3`}>
                                                    <span className="shrink-0 font-mono text-xs opacity-50 mt-1">
                                                        {String.fromCharCode(65 + choice.position)}.
                                                    </span>
                                                    <span className="flex-1 text-sm sm:text-base">{choice.text}</span>

                                                    {isTheCorrectAnswer && <span className="text-[10px] font-bold text-green-700 bg-green-200 px-2 py-1 rounded uppercase tracking-wider mt-0.5">Correct</span>}
                                                    {isSelected && !isTheCorrectAnswer && <span className="text-[10px] font-bold text-red-700 bg-red-200 px-2 py-1 rounded uppercase tracking-wider mt-0.5">Your Answer</span>}
                                                </div>
                                            )
                                        })}
                                </div>

                                {q.rationale && (
                                    <div className="pl-0 sm:pl-12">
                                        <div className="rounded-xl bg-blue-50 border border-blue-100 p-5">
                                            <p className="text-[10px] font-bold text-blue-800 uppercase tracking-wider mb-2">Clinical Rationale</p>
                                            <p className="text-sm text-blue-900 leading-relaxed">
                                                {q.rationale}
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>

                {(() => {
                    const squad = (subStatus as any)?.squad_referral
                    const squadCode: string = squad?.code || ""
                    const myFirst = (user?.full_name || "A classmate").trim().split(" ")[0]
                    const qParams = new URLSearchParams()
                    if (!isMockExam && attempt.course_id) {
                        qParams.set("challenge", String(attempt.score_percentage))
                        qParams.set("by", myFirst)
                        qParams.set("limit", String(attempt.total_questions))
                    }
                    if (squadCode) qParams.set("ref", squadCode)
                    const qsStr = qParams.toString()
                    const inviteUrl = !isMockExam && attempt.course_id
                        ? `${window.location.origin}/quizzes/${attempt.course_id}${qsStr ? `?${qsStr}` : ""}`
                        : `${window.location.origin}/register${qsStr ? `?${qsStr}` : ""}`
                    const shareWhatsApp = () => {
                        const topicLabel = isMockExam ? "an N&MC Mock Exam" : (attempt.course_title || "a nursing quiz")
                        const codeLine = squadCode ? ` Use my Squad code ${squadCode} when registering:` : ""
                        const text = `I just scored ${attempt.score_percentage}% (${attempt.correct_answers}/${attempt.total_questions}) on ${topicLabel} on NursifyGH! 🩺📚 Think you can beat my score?${codeLine} ${inviteUrl}`
                        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer")
                    }
                    return (
                        <div className="mt-8 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50/70 to-white p-5 sm:p-6 shadow-sm space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-extrabold text-emerald-950">
                                        Challenge a Classmate &amp; Earn 7 Free Pro Days
                                    </p>
                                    <p className="text-xs text-emerald-800 mt-0.5">
                                        {squadCode ? (
                                            <>
                                                Share your score with your Squad link (<span className="font-mono font-bold">{squadCode}</span>). When 3 classmates join &amp; finish 1 drill, you unlock 7 days Pro free!
                                            </>
                                        ) : (
                                            "Send your score to your nursing study group on WhatsApp and challenge them to beat it."
                                        )}
                                    </p>
                                </div>
                                {squad && (
                                    <span className="shrink-0 self-start sm:self-center rounded-full bg-emerald-100 border border-emerald-300 px-3 py-1 text-xs font-extrabold text-emerald-900">
                                        {squad.slots_filled ?? 0}/3 Squad Friends
                                    </span>
                                )}
                            </div>
                            <button
                                type="button"
                                onClick={shareWhatsApp}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3.5 font-bold text-white hover:bg-[#20bd5a] transition-colors shadow-md shadow-[#25D366]/20"
                            >
                                <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
                                Challenge a Classmate on WhatsApp
                            </button>
                        </div>
                    )
                })()}
            </div>
        </AppShell>
    )
}
