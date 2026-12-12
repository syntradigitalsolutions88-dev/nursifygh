import { useState } from "react"
import { Link } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { getSmartQuizQuestions, listCourses, requestCoursePermission, searchCourses } from "../api/courses"
import { listOfflinePacks, saveOfflineCoursePack } from "../utils/offlineExamPack"
import { useAuth } from "../contexts/AuthContext"
import AppShell from "../components/shell/AppShell"
import NmcFocusHub from "../components/NmcFocusHub"
import Button from "../components/ui/Button"
import EmptyState from "../components/ui/EmptyState"
import { isAlliedHealthProgram, type Course } from "../types/api"

export default function CoursesPage() {
  const { user } = useAuth()
  const [selectedSemester, setSelectedSemester] = useState("ALL")
  const [search, setSearch] = useState("")
  const [catalogQuery, setCatalogQuery] = useState("")
  const [requestNotice, setRequestNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null)
  const queryClient = useQueryClient()

  const { data: courses, isLoading, error } = useQuery({
    queryKey: ["courses"],
    queryFn: listCourses,
    enabled: !!user,
  })

  const { data: catalogResults = [], isFetching: isSearchingCatalog } = useQuery({
    queryKey: ["course-catalog-search", catalogQuery.trim()],
    queryFn: () => searchCourses(catalogQuery),
    enabled: !!user && catalogQuery.trim().length >= 2,
  })

  const requestPermissionMutation = useMutation({
    mutationFn: (courseId: string) => requestCoursePermission(courseId, "Student requested course permission"),
    onSuccess: async (data) => {
      setRequestNotice({
        type: "ok",
        text: data?.message || "Permission request sent. Waiting for admin approval.",
      })
      await queryClient.invalidateQueries({ queryKey: ["courses"] })
      await queryClient.invalidateQueries({ queryKey: ["course-catalog-search"] })
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.error || "Could not submit permission request."
      setRequestNotice({ type: "err", text: msg })
    },
  })

  if (!user) return null
  const isPro = Boolean(user.has_active_subscription || user.is_staff || user.is_superuser)
  const isAlliedHealth = isAlliedHealthProgram(user.program)

  const allCourses = courses ?? []
  const curriculumCourses = allCourses.filter((c) => c.category !== "N&MC Focus")
  const focusQuestionCount = allCourses
    .filter((c) => c.category === "N&MC Focus")
    .reduce((sum, c) => sum + c.question_count, 0)

  const grouped = groupBySemester(curriculumCourses)
  const q = search.trim().toLowerCase()
  const visibleGroups = q
    ? grouped
        .map((g) => ({
          ...g,
          courses: g.courses.filter(
            (c) =>
              c.title.toLowerCase().includes(q) ||
              c.code.toLowerCase().includes(q)
          ),
        }))
        .filter((g) => g.courses.length > 0)
    : selectedSemester === "ALL"
      ? grouped
      : grouped.filter((g) => g.semester === selectedSemester)

  const totalQuestions = allCourses.reduce((sum, c) => sum + c.question_count, 0)
  const courseCount = curriculumCourses.length
  const readyCourses = curriculumCourses.filter((c) => c.question_count > 0).length

  return (
    <AppShell>
      <div className="space-y-6 max-w-6xl mx-auto pb-10 w-full min-w-0 overflow-x-hidden">
        <header>
          <p className="text-xs font-bold text-brand-700 uppercase tracking-wider">
            Your Curriculum
          </p>
          <h1 className="mt-1 text-h1">{user.level_display} Courses</h1>
          <p className="mt-1 text-body-sm text-on-surface-muted">
            {user.program_display} · {courseCount} courses available
          </p>
        </header>
        {!isPro && (
          <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-amber-50 to-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div><p className="text-xs font-extrabold text-amber-950">Free Daily Practice Active · 15 N&amp;MC MCQs/day with instant rationales</p><p className="text-xs text-amber-800 mt-0.5">Pick any course below to take a practice quiz, or unlock unlimited drills &amp; 50-Q CBT mocks anytime.</p></div>
            <Link to="/subscribe" className="shrink-0"><Button size="sm">Unlock Pro →</Button></Link>
          </div>
        )}

        {!isLoading && courses && (
          <div className="grid gap-3 sm:grid-cols-3">
            <StatCard
              label="Total Courses"
              value={courseCount}
              hint={`${readyCourses} ready · ${courseCount - readyCourses} coming soon`}
            />
            <StatCard
              label="Total Questions"
              value={totalQuestions.toLocaleString()}
              hint={!isAlliedHealth && focusQuestionCount > 0 ? `Includes ${focusQuestionCount} N&MC Focus MCQs (all 6 cadres)` : "More added every week"}
              accent
            />
            <StatCard
              label="Your Level"
              value={user.level_display}
              hint="All courses for your level"
            />
          </div>
        )}

        {isLoading && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="rounded-xl border border-border bg-white p-5 animate-pulse h-28" />
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-xl border border-red-200 bg-danger-50 p-4">
            <p className="text-sm text-danger-700">Failed to load courses. Please try again.</p>
          </div>
        )}

        {!isLoading && courses && courses.length === 0 && (
          <EmptyState
            title="No courses yet"
            description={`No courses available for ${user.level_display} ${user.program_display} yet.`}
          />
        )}

        {!isLoading && !isAlliedHealth && <NmcFocusHub courses={courses ?? []} />}

                            <div className="rounded-2xl border-2 border-brand-200 bg-gradient-to-br from-brand-50/80 via-white to-amber-50/40 p-4 sm:p-5 shadow-xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <span>Course Finder &amp; Access Request</span>
                </div>
                <h2 className="mt-1.5 text-base font-extrabold text-on-surface">
                  Don&apos;t see your course in {user.level_display}? Search &amp; request permission
                </h2>
                <p className="text-xs text-on-surface-muted">
                  Type at least 2 characters of a course code or title to search across courses. Extra courses require admin approval before they are added.
                </p>
              </div>
              <span className="self-start sm:self-center shrink-0 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-900">
                Max 5 extra/pending requests
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 max-w-xl">
              <input
                type="text"
                value={catalogQuery}
                onChange={(e) => {
                  setCatalogQuery(e.target.value)
                  if (requestNotice) setRequestNotice(null)
                }}
                placeholder="Type code or title (e.g., BIO, Epidemiology, Pharmacology)..."
                className="flex-1 rounded-xl border border-brand-300 bg-white px-3.5 py-2.5 text-sm font-medium text-on-surface focus:border-brand-600 focus:outline-none"
              />
              {catalogQuery.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setCatalogQuery("")}
                  className="rounded-xl border border-border bg-white px-3 py-2 text-xs font-bold text-on-surface-muted hover:text-on-surface"
                >
                  Clear
                </button>
              )}
            </div>

            {requestNotice && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                  requestNotice.type === "ok"
                    ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                    : "border-red-200 bg-red-50 text-red-800"
                }`}
              >
                {requestNotice.text}
              </div>
            )}

            {catalogQuery.trim().length >= 2 && (
              <div className="space-y-2 pt-1">
                {isSearchingCatalog ? (
                  <p className="text-xs font-medium text-on-surface-muted">Searching catalog...</p>
                ) : catalogResults.length === 0 ? (
                  <p className="text-xs text-on-surface-muted">
                    No published courses matched &ldquo;{catalogQuery.trim()}&rdquo;.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {catalogResults.map((item) => {
                      const isAdded = allCourses.some((c) => String(c.id) === String(item.id)) || Boolean(item.is_added)
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-3.5 shadow-2xs"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-brand-700">{item.code}</p>
                            <p className="text-sm font-bold text-on-surface truncate">{item.title}</p>
                            <p className="text-[11px] text-on-surface-muted">
                              {item.program_display} · {item.level_display} · {item.question_count} Qs
                            </p>
                          </div>
                          {isAdded || item.request_status === "APPROVED" ? (
                            <span className="shrink-0 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-700">
                              Permitted &amp; Added
                            </span>
                          ) : item.request_status === "PENDING" ? (
                            <span className="shrink-0 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800">
                              Pending Permission
                            </span>
                          ) : item.request_status === "REJECTED" ? (
                            <span className="shrink-0 rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-xs font-bold text-red-700">
                              Not Permitted
                            </span>
                          ) : (
                            <Button
                              size="sm"
                              disabled={requestPermissionMutation.isPending}
                              onClick={() => requestPermissionMutation.mutate(String(item.id))}
                            >
                              Request Permission
                            </Button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {!isLoading && grouped.length > 0 && (
          <div className="space-y-6">
            <div className="border-b border-border overflow-x-auto">
              <div className="flex gap-1 min-w-max">
                <button
                  type="button"
                  onClick={() => setSelectedSemester("ALL")}
                  className={`relative px-4 py-3 rounded-t-lg text-sm font-medium whitespace-nowrap ${
                    selectedSemester === "ALL"
                      ? "text-brand-700"
                      : "text-on-surface-muted hover:text-on-surface"
                  }`}
                >
                  All Semesters
                  <span className="ml-2 rounded-full bg-brand-100 px-2 py-0.5 text-xs font-bold text-brand-700">
                    {courseCount}
                  </span>
                </button>
                {grouped.map((g) => (
                  <button
                    key={g.semester}
                    type="button"
                    onClick={() => setSelectedSemester(g.semester)}
                    className={`relative px-4 py-3 rounded-t-lg text-sm font-medium whitespace-nowrap ${
                      selectedSemester === g.semester
                        ? "text-brand-700"
                        : "text-on-surface-muted hover:text-on-surface"
                    }`}
                  >
                    {g.label}
                    <span className="ml-2 rounded-full bg-surface-subtle px-2 py-0.5 text-xs font-bold text-on-surface-muted">
                      {g.courses.length}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="relative max-w-md">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search courses across semesters..."
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm"
              />
            </div>

            {visibleGroups.length === 0 ? (
              <div className="rounded-xl border border-border bg-white p-8 text-center">
                <p className="text-sm text-on-surface-muted">No courses match your search.</p>
              </div>
            ) : (
              <div className="space-y-8">
                {visibleGroups.map((group) => (
                  <section key={group.semester} className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2">
                      <h2 className="text-base font-bold text-on-surface">{group.label}</h2>
                      <span className="text-xs font-semibold text-brand-700 bg-brand-50 px-2.5 py-1 rounded-full shrink-0">
                        {group.courses.length} courses · {group.courses.reduce((s, c) => s + c.question_count, 0).toLocaleString()} Questions
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {group.courses.map((course) => (
                        <CourseCard
                          key={course.id}
                          course={course}
                          isAdmin={Boolean((user as { is_superuser?: boolean }).is_superuser)}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  )
}

function StatCard({
  label,
  value,
  hint,
  accent = false,
}: {
  label: string
  value: number | string
  hint: string
  accent?: boolean
}) {
  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <p className="text-[10px] font-bold text-on-surface-muted uppercase tracking-wider">{label}</p>
      <p className={`mt-1 text-2xl font-black ${accent ? "text-brand-700" : "text-on-surface"}`}>
        {value}
      </p>
      <p className="text-xs text-on-surface-muted mt-0.5">{hint}</p>
    </div>
  )
}

function CourseCard({ course, isAdmin }: { course: Course; isAdmin?: boolean }) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [savedIds, setSavedIds] = useState<Record<string, number>>(() => Object.fromEntries(listOfflinePacks().map((p) => [p.courseId, p.questionCount])))

  const hasContent = course.question_count > 0
  const className = `group block w-full min-w-0 rounded-xl border p-4 sm:p-5 transition-all ${
    hasContent
      ? "border-border bg-white hover:border-brand-400 hover:shadow-md cursor-pointer"
      : "border-dashed border-border bg-surface-subtle/50 cursor-default"
  }`

  const inner = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className={`text-xs font-bold tracking-wide ${hasContent ? "text-brand-600" : "text-on-surface-muted"}`}>
          {course.code}
        </span>
        {hasContent ? (
          <span className="inline-flex items-center rounded-full bg-brand-50 border border-brand-200 px-2.5 py-0.5 text-xs font-bold text-brand-700">
            {course.question_count} Questions
          </span>
        ) : (
          <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
            Soon
          </span>
        )}
      </div>

      <h3 className="mt-1.5 text-h4 line-clamp-2 group-hover:text-brand-700 transition-colors">
        {course.title}
      </h3>
      <p className="mt-1 text-xs text-on-surface-muted">{course.category_display}</p>

      {isAdmin && (
        <div className="mt-2 flex flex-wrap gap-1">
          <span className="bg-gray-100 text-gray-700 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold">
            {course.program_display}
          </span>
          <span className="bg-gray-100 text-gray-700 text-[10px] px-1.5 py-0.5 rounded uppercase font-bold">
            {course.level_display}
          </span>
        </div>
      )}

      {hasContent ? (
        <div className="mt-4 flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-brand-600 group-hover:text-brand-700">Practice now -&gt;</span>
          <button
            type="button"
            onClick={async (e) => {
              e.preventDefault()
              e.stopPropagation()
              setDownloadingId(String(course.id))
              try {
                const res = await getSmartQuizQuestions(String(course.id))
                saveOfflineCoursePack({
                  courseId: String(course.id),
                  courseCode: course.code,
                  courseTitle: course.title,
                  questions: res.questions || [],
                })
                setSavedIds((prev) => ({ ...prev, [String(course.id)]: (res.questions || []).length }))
              } finally {
                setDownloadingId(null)
              }
            }}
            className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:border-brand-500 hover:text-brand-700"
          >
            {downloadingId === String(course.id)
              ? "Caching..."
              : savedIds[String(course.id)]
              ? `✓ Offline (${savedIds[String(course.id)]})`
              : "⬇ Save Offline"}
          </button>
        </div>
      ) : (
        <p className="mt-4 text-xs font-medium text-on-surface-muted">
          Content arriving this semester
        </p>
      )}
    </>
  )

  return hasContent ? (
    <Link to={`/quizzes/${course.id}`} className={className}>
      {inner}
    </Link>
  ) : (
    <div className={className}>{inner}</div>
  )
}

function groupBySemester(courses: Course[]) {
  const map = new Map<string, { label: string; semester: string; courses: Course[] }>()
  for (const course of courses) {
    const groupKey = `${course.program_display} - ${course.level_display} (${course.semester_display})`
    if (!map.has(groupKey)) {
      map.set(groupKey, { label: groupKey, semester: groupKey, courses: [] })
    }
    map.get(groupKey)!.courses.push(course)
  }
  return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label))
}
