import { useState } from "react"
import { Link } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import {
  applySchoolCoursePreset,
  browseMyProgramLevel,
  getSchoolCoursePreset,
  getSmartQuizQuestions,
  listCourses,
  removeCourseFromMyCourses,
  requestCoursePermission,
  searchCourses,
  submitMissingCourseRequest,
  type CourseWithMeta,
} from "../api/courses"
import { listOfflinePacks, saveOfflineCoursePack } from "../utils/offlineExamPack"
import { useAuth } from "../contexts/AuthContext"
import AppShell from "../components/shell/AppShell"
import NmcFocusHub from "../components/NmcFocusHub"
import Button from "../components/ui/Button"
import EmptyState from "../components/ui/EmptyState"
import { isAlliedHealthProgram, type Course } from "../types/api"

const COHK_HIM_200_CODES = [
  "HIM-211",
  "HIM-212",
  "HIM-213",
  "HIM-214",
  "HIM-215",
  "BCOH 203",
  "HIM-232",
  "HIM-233",
  "HIM-234",
]
const COHK_HIM_200_ORDER = new Map(COHK_HIM_200_CODES.map((code, idx) => [code, idx]))

const COHK_HP_200_ORDER = new Map<string, number>([
  ["GH-PHM201", 0],
  ["PTP-211", 0],
  ["HP-214", 1],
  ["GH-SOC201", 2],
  ["DCE-114", 2],
  ["GH-IMM201", 3],
  ["MLS-216", 3],
  ["GH-DSC201", 4],
  ["DCE-111", 4],
  ["HP-215", 5],
  ["GH-SGL201", 6],
  ["BCOH 203", 6],
  ["HP-216", 7],
])

function isCohkHim200Course(code: string): boolean {
  return COHK_HIM_200_ORDER.has(code.trim().toUpperCase())
}

function isCohkHp200Course(code: string): boolean {
  return COHK_HP_200_ORDER.has(code.trim().toUpperCase())
}

const COHK_CMH_200_CODES = [
  "CMH-215",
  "CMH-216",
  "CMH-217",
  "CMH-218",
  "CMH-219",
  "CMH-231",
  "CMH-232",
]
const COHK_CMH_200_ORDER = new Map(COHK_CMH_200_CODES.map((code, idx) => [code, idx]))

function isCohkCmh200Course(code: string): boolean {
  return COHK_CMH_200_ORDER.has(code.trim().toUpperCase())
}

const COHK_DCE_100_CODES = [
  "HAP-111",
  "CMS-111",
  "DCE-126",
  "DCE-113",
  "DCE-116",
  "GH-ILT101",
  "DCE-117",
  "MIP-111",
  "DCE-115",
  "DCE-111",
]
const COHK_DCE_100_ORDER = new Map(COHK_DCE_100_CODES.map((code, idx) => [code, idx]))

function isCohkDce100Course(code: string): boolean {
  return COHK_DCE_100_ORDER.has(code.trim().toUpperCase())
}

function sortCohkFirst<T extends { code: string }>(
  list: T[],
  orderMap: Map<string, number> = COHK_HIM_200_ORDER
): T[] {
  return [...list].sort((a, b) => {
    const ia = orderMap.get(a.code.trim().toUpperCase())
    const ib = orderMap.get(b.code.trim().toUpperCase())
    if (ia !== undefined && ib !== undefined) return ia - ib
    if (ia !== undefined) return -1
    if (ib !== undefined) return 1
    return a.code.localeCompare(b.code)
  })
}

export default function CoursesPage() {
  const { user } = useAuth()
  const [selectedSemester, setSelectedSemester] = useState("ALL")
  const [search, setSearch] = useState("")
  const [catalogQuery, setCatalogQuery] = useState("")
  const [requestNotice, setRequestNotice] = useState<{ type: "ok" | "err"; text: string } | null>(null)
  const [browseLevel, setBrowseLevel] = useState<string>("")
  const [showHidden, setShowHidden] = useState(false)
  const [missingOpen, setMissingOpen] = useState(false)
  const [customizeOpen, setCustomizeOpen] = useState(false)
  const [missingCode, setMissingCode] = useState("")
  const [missingTitle, setMissingTitle] = useState("")
  const queryClient = useQueryClient()

  const { data: courses, isLoading, error } = useQuery({
    queryKey: ["courses"],
    queryFn: listCourses,
    enabled: !!user,
  })

  const { data: schoolPreset } = useQuery({
    queryKey: ["school-course-preset"],
    queryFn: getSchoolCoursePreset,
    enabled: !!user,
  })

  const { data: catalogResults = [], isFetching: isSearchingCatalog } = useQuery({
    queryKey: ["course-catalog-search", catalogQuery.trim(), browseLevel],
    queryFn: () =>
      catalogQuery.trim().length >= 2
        ? searchCourses(catalogQuery)
        : browseMyProgramLevel(browseLevel),
    enabled: !!user && (catalogQuery.trim().length >= 2 || Boolean(browseLevel)),
  })

  const refreshCourseState = async () => {
    await queryClient.invalidateQueries({ queryKey: ["courses"] })
    await queryClient.invalidateQueries({ queryKey: ["course-catalog-search"] })
    await queryClient.invalidateQueries({ queryKey: ["school-course-preset"] })
  }

  const requestPermissionMutation = useMutation({
    mutationFn: (courseId: string) => requestCoursePermission(courseId, "Student matched school curriculum"),
    onSuccess: async (data) => {
      setRequestNotice({
        type: "ok",
        text: data?.message || (data?.is_added ? "Course added to your list." : "Permission request sent for cross-program course."),
      })
      await refreshCourseState()
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.error || "Could not update course."
      setRequestNotice({ type: "err", text: msg })
    },
  })

  const removeOrHideMutation = useMutation({
    mutationFn: (courseId: string) => removeCourseFromMyCourses(courseId),
    onSuccess: async (data) => {
      setRequestNotice({
        type: "ok",
        text: data?.message || "Course list updated.",
      })
      await refreshCourseState()
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.error || "Could not remove course."
      setRequestNotice({ type: "err", text: msg })
    },
  })

  const applyPresetMutation = useMutation({
    mutationFn: () => applySchoolCoursePreset(),
    onSuccess: async (data) => {
      setRequestNotice({ type: "ok", text: data.message })
      await refreshCourseState()
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.error || "Could not apply school preset."
      setRequestNotice({ type: "err", text: msg })
    },
  })

  const missingCourseMutation = useMutation({
    mutationFn: () =>
      submitMissingCourseRequest({
        course_title: (missingTitle || catalogQuery).trim(),
        course_code: missingCode.trim(),
        search_query: catalogQuery.trim(),
      }),
    onSuccess: (data) => {
      setRequestNotice({ type: "ok", text: data.message })
      setMissingCode("")
      setMissingTitle("")
      setMissingOpen(false)
    },
    onError: (err: any) => {
      const msg = err?.response?.data?.error || "Could not submit missing course request."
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

  const progUpper = user.program?.toUpperCase()
  const levelNum = Number(user.level)
  const isHim200 = progUpper === "HIM" && levelNum === 200
  const isHp200 = progUpper === "HP" && levelNum === 200
  const isCmh200 = progUpper === "CMH" && levelNum === 200
  const isDce100 = progUpper === "DCE" && levelNum === 100
  const cohkCourses = isHim200
    ? sortCohkFirst(curriculumCourses.filter((c) => isCohkHim200Course(c.code)), COHK_HIM_200_ORDER)
    : isHp200
      ? sortCohkFirst(curriculumCourses.filter((c) => isCohkHp200Course(c.code)), COHK_HP_200_ORDER)
      : isCmh200
        ? sortCohkFirst(curriculumCourses.filter((c) => isCohkCmh200Course(c.code)), COHK_CMH_200_ORDER)
        : isDce100
          ? sortCohkFirst(curriculumCourses.filter((c) => isCohkDce100Course(c.code)), COHK_DCE_100_ORDER)
          : []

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
    : selectedSemester === "COHK_200_S1"
      ? cohkCourses.length > 0
        ? [{ label: "COHK Level 200 — Semester 1 Courses", semester: "COHK_200_S1", courses: cohkCourses }]
        : []
      : selectedSemester === "ALL"
        ? grouped
        : grouped.filter((g) => g.semester === selectedSemester)

  const totalQuestions = allCourses.reduce((sum, c) => sum + c.question_count, 0)
  const courseCount = curriculumCourses.length
  const readyCourses = curriculumCourses.filter((c) => c.question_count > 0).length

  return (
    <AppShell>
      <div className="space-y-6 max-w-7xl mx-auto pb-10 w-full min-w-0 overflow-x-hidden">
        <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-brand-700 uppercase tracking-wider">
              Your Curriculum
            </p>
            <h1 className="mt-1 text-h1">{user.level_display} Courses</h1>
            <p className="mt-1 text-body-sm text-on-surface-muted">
              {user.program_display} · {courseCount} main semester courses
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!isAlliedHealth && (
              <a
                href="#nmc-focus-hub"
                className="rounded-xl border border-brand-200 bg-brand-50 hover:bg-brand-100 px-3 py-2 text-xs font-extrabold text-brand-800"
              >
                N&amp;MC Focus Hub ↓
              </a>
            )}
            <button
              type="button"
              onClick={() => setCustomizeOpen((v) => !v)}
              className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
            >
              {customizeOpen ? "Hide Course Customizer" : "+ Add / Customize Courses"}
            </button>
          </div>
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
              hint={!isAlliedHealth && focusQuestionCount > 0 ? `Includes ${focusQuestionCount} N&MC Focus MCQs (all 6 N&MC cadres)` : "More added every week"}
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

        {customizeOpen && (
          <div className="rounded-2xl border-2 border-brand-200 bg-gradient-to-br from-brand-50/80 via-white to-teal-50/40 p-4 sm:p-5 shadow-xs space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full bg-brand-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                  <span>Customize My Courses</span>
                </div>
                <h2 className="mt-1.5 text-base font-extrabold text-on-surface">
                  Different course list at your school? Adjust {user.level_display} in seconds
                </h2>
                <p className="text-xs text-on-surface-muted">
                  Add any <strong>{user.program}</strong> course from another level <strong>instantly</strong> (no waiting), or hide courses your school teaches next year. Only cross-program courses need approval.
                </p>
              </div>
              {schoolPreset && schoolPreset.hidden_courses.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowHidden((v) => !v)}
                  className="self-start sm:self-center shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-brand-500 hover:text-brand-700"
                >
                  {showHidden ? "Close" : "Hidden Courses"} ({schoolPreset.hidden_courses.length})
                </button>
              )}
            </div>

            {schoolPreset &&
              schoolPreset.customizing_peer_count > 0 &&
              (schoolPreset.suggested_adds.length > 0 || schoolPreset.suggested_hides.length > 0) && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-teal-300 bg-teal-50/90 p-3.5">
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-teal-900">
                      School Match: {schoolPreset.institution_label}
                    </p>
                    <p className="text-xs text-teal-800 mt-0.5">
                      {schoolPreset.customizing_peer_count} classmate{schoolPreset.customizing_peer_count === 1 ? "" : "s"} in {user.program} {user.level_display} adjusted this list
                      {schoolPreset.suggested_adds.length > 0 ? ` (+${schoolPreset.suggested_adds.length} added` : " ("}
                      {schoolPreset.suggested_adds.length > 0 && schoolPreset.suggested_hides.length > 0 ? ", " : ""}
                      {schoolPreset.suggested_hides.length > 0 ? `${schoolPreset.suggested_hides.length} hidden)` : ")"}.
                    </p>
                  </div>
                  <Button
                    size="sm"
                    disabled={applyPresetMutation.isPending}
                    onClick={() => applyPresetMutation.mutate()}
                  >
                    {applyPresetMutation.isPending ? "Applying..." : "Apply School List"}
                  </Button>
                </div>
              )}

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-on-surface-muted mr-1">
                Quick-add {user.program} courses from:
              </span>
              {["100", "200", "300", "400"]
                .filter((lvl) => lvl !== String(user.level))
                .map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setCatalogQuery("")
                      setBrowseLevel((cur) => (cur === lvl ? "" : lvl))
                      if (requestNotice) setRequestNotice(null)
                    }}
                    className={`rounded-full px-3 py-1 text-xs font-bold border transition ${
                      browseLevel === lvl
                        ? "bg-brand-700 text-white border-brand-700"
                        : "bg-white text-on-surface border-border hover:border-brand-400"
                    }`}
                  >
                    Level {lvl}
                  </button>
                ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2 max-w-xl">
              <input
                type="text"
                value={catalogQuery}
                onChange={(e) => {
                  const val = e.target.value
                  setCatalogQuery(val)
                  if (val.trim().length > 0 && browseLevel) setBrowseLevel("")
                  if (requestNotice) setRequestNotice(null)
                }}
                placeholder="Search any code or title (e.g., Haematology, BIO, Med Term)..."
                className="flex-1 rounded-xl border border-brand-300 bg-white px-3.5 py-2.5 text-sm font-medium text-on-surface focus:border-brand-600 focus:outline-none"
              />
              {(catalogQuery.trim().length > 0 || browseLevel) && (
                <button
                  type="button"
                  onClick={() => {
                    setCatalogQuery("")
                    setBrowseLevel("")
                  }}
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

            {showHidden && schoolPreset && schoolPreset.hidden_courses.length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                <p className="text-xs font-bold text-slate-700">Hidden default courses (restore anytime):</p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {schoolPreset.hidden_courses.map((hc) => (
                    <div key={hc.id} className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-800">{hc.code}</p>
                        <p className="text-xs text-slate-600 truncate">{hc.title}</p>
                      </div>
                      <Button
                        size="sm"
                        disabled={requestPermissionMutation.isPending}
                        onClick={() => requestPermissionMutation.mutate(String(hc.id))}
                      >
                        Restore
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(catalogQuery.trim().length >= 2 || Boolean(browseLevel)) && (
              <div className="space-y-2 pt-1">
                {isSearchingCatalog ? (
                  <p className="text-xs font-medium text-on-surface-muted">Loading courses...</p>
                ) : catalogResults.length === 0 ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-2.5">
                    <p className="text-xs font-semibold text-amber-950">
                      {browseLevel
                        ? `No published ${user.program} Level ${browseLevel} courses found.`
                        : `We don't have "${catalogQuery.trim()}" in the catalog yet.`}
                    </p>
                    {!browseLevel && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={missingCode}
                          onChange={(e) => setMissingCode(e.target.value)}
                          placeholder="Course code (optional, e.g. MLS 204)"
                          className="sm:w-48 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={missingTitle || catalogQuery}
                          onChange={(e) => setMissingTitle(e.target.value)}
                          placeholder="Exact course title at your school"
                          className="flex-1 rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <Button
                          size="sm"
                          disabled={missingCourseMutation.isPending || (missingTitle || catalogQuery).trim().length < 2}
                          onClick={() => missingCourseMutation.mutate()}
                        >
                          {missingCourseMutation.isPending ? "Sending..." : "Request Missing Course"}
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {catalogResults.map((item) => {
                      const isAdded = Boolean(item.is_added) || allCourses.some((c) => String(c.id) === String(item.id))
                      const isInstant = Boolean(item.instant_add || item.same_program || item.is_hidden)
                      return (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-border bg-white p-3.5 shadow-2xs"
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <p className="text-xs font-extrabold text-brand-700">{item.code}</p>
                              {item.same_program ? (
                                <span className="rounded bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                  Instant Add
                                </span>
                              ) : (
                                <span className="rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                                  Cross-program
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-bold text-on-surface truncate mt-0.5">{item.title}</p>
                            <p className="text-[11px] text-on-surface-muted">
                              {item.program_display} · {item.level_display} · {item.question_count} Qs
                            </p>
                          </div>
                          {isAdded ? (
                            <span className="shrink-0 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-700">
                              In Your List
                            </span>
                          ) : item.request_status === "PENDING" ? (
                            <span className="shrink-0 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-bold text-amber-800">
                              Pending
                            </span>
                          ) : item.request_status === "REJECTED" && !isInstant ? (
                            <span className="shrink-0 rounded-lg bg-red-50 border border-red-200 px-2.5 py-1 text-xs font-bold text-red-700">
                              Not Permitted
                            </span>
                          ) : (
                            <Button
                              size="sm"
                              disabled={requestPermissionMutation.isPending}
                              onClick={() => requestPermissionMutation.mutate(String(item.id))}
                            >
                              {item.is_hidden ? "Restore" : isInstant ? "+ Add" : "Request"}
                            </Button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
                {!isSearchingCatalog && !browseLevel && catalogResults.length > 0 && (
                  <div className="pt-1.5">
                    {!missingOpen ? (
                      <button
                        type="button"
                        onClick={() => {
                          setMissingTitle(catalogQuery.trim())
                          setMissingOpen(true)
                        }}
                        className="text-xs font-bold text-brand-700 hover:underline"
                      >
                        Didn&apos;t see your exact course? Tell us to add it →
                      </button>
                    ) : (
                      <div className="rounded-xl border border-slate-200 bg-white p-3 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={missingCode}
                          onChange={(e) => setMissingCode(e.target.value)}
                          placeholder="Code (optional)"
                          className="sm:w-36 rounded-lg border border-border px-3 py-1.5 text-xs"
                        />
                        <input
                          type="text"
                          value={missingTitle}
                          onChange={(e) => setMissingTitle(e.target.value)}
                          placeholder="Exact course title"
                          className="flex-1 rounded-lg border border-border px-3 py-1.5 text-xs"
                        />
                        <div className="flex gap-1.5">
                          <Button
                            size="sm"
                            disabled={missingCourseMutation.isPending || missingTitle.trim().length < 2}
                            onClick={() => missingCourseMutation.mutate()}
                          >
                            {missingCourseMutation.isPending ? "Sending..." : "Submit"}
                          </Button>
                          <button
                            type="button"
                            onClick={() => setMissingOpen(false)}
                            className="rounded-lg border border-border px-2.5 py-1 text-xs font-bold text-on-surface-muted"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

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
                {cohkCourses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedSemester("COHK_200_S1")}
                    className={`relative px-4 py-3 rounded-t-lg text-sm font-bold whitespace-nowrap ${
                      selectedSemester === "COHK_200_S1"
                        ? "text-indigo-700"
                        : "text-on-surface-muted hover:text-on-surface"
                    }`}
                  >
                    COHK Sem 1
                    <span className="ml-2 rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-700">
                      {cohkCourses.length}
                    </span>
                  </button>
                )}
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
                          course={course as CourseWithMeta}
                          isAdmin={Boolean((user as { is_superuser?: boolean }).is_superuser)}
                          isCohkBadge={(isHim200 && isCohkHim200Course(course.code)) || (isHp200 && isCohkHp200Course(course.code)) || (isCmh200 && isCohkCmh200Course(course.code)) || (isDce100 && isCohkDce100Course(course.code))}
                          onRemoveOrHide={(cid) => removeOrHideMutation.mutate(cid)}
                          isRemoving={removeOrHideMutation.isPending}
                        />
                      ))}
                    </div>
                  </section>
                ))}
              </div>
            )}
          </div>
        )}

        {!isLoading && !isAlliedHealth && (
          <div id="nmc-focus-hub" className="pt-2">
            <NmcFocusHub courses={courses ?? []} />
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

function CourseCard({
  course,
  isAdmin,
  isCohkBadge,
  onRemoveOrHide,
  isRemoving,
}: {
  course: CourseWithMeta
  isAdmin?: boolean
  isCohkBadge?: boolean
  onRemoveOrHide?: (courseId: string) => void
  isRemoving?: boolean
}) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null)
  const [savedIds, setSavedIds] = useState<Record<string, number>>(() => Object.fromEntries(listOfflinePacks().map((p) => [p.courseId, p.questionCount])))

  const hasContent = course.question_count > 0
  const className = `group block w-full min-w-0 rounded-xl border p-4 sm:p-5 transition-all ${
    hasContent
      ? "border-border bg-white hover:border-brand-400 hover:shadow-md cursor-pointer"
      : "border-dashed border-border bg-surface-subtle/50 cursor-default"
  }`

  const isExtra = Boolean(course.is_extra)
  const canAdjust = Boolean(onRemoveOrHide) && course.category !== "N&MC Focus"

  const inner = (
    <>
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`text-xs font-bold tracking-wide ${hasContent ? "text-brand-600" : "text-on-surface-muted"}`}>
            {course.code}
          </span>
          {isCohkBadge && (
            <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
              COHK · Sem 1
            </span>
          )}
          {isExtra && (
            <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-2 py-0.5 text-[10px] font-bold text-teal-800">
              Added · {course.level_display}
            </span>
          )}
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
        {canAdjust && (
          <button
            type="button"
            disabled={isRemoving}
            title={isExtra ? "Remove this added course" : "Hide if your school teaches this in another level"}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onRemoveOrHide?.(String(course.id))
            }}
            className="shrink-0 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-bold text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
          >
            {isExtra ? "Remove" : "Hide"}
          </button>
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
  return Array.from(map.values())
    .map((group) => ({ ...group, courses: sortCohkFirst(group.courses) }))
    .sort((a, b) => a.label.localeCompare(b.label))
}
