import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import AppShell from "../components/shell/AppShell"
import api from "../api/client"

interface LoginRow {
  id: number
  user_name: string
  user_email: string
  program: string
  ip_address: string
  logged_in_at: string | null
}

interface ActionRow {
  id: number
  user_name: string
  user_email: string
  program: string
  action_type: string
  feature_key?: string
  route_path?: string
  summary: string
  created_at: string | null
}

interface FeatureLeaderboardRow {
  feature_key: string
  feature_label: string
  total_visits: number
  unique_students: number
  last_visited_at: string | null
}

interface ActivityPayload {
  total_students: number
  installed_count: number
  not_installed_count: number
  filtered_students_count: number
  program_breakdown: { program: string; count: number }[]
  feature_leaderboard: FeatureLeaderboardRow[]
  nac_nap_courses: {
    code: string
    title: string
    program: string
    level: number
    semester: string
    question_count: number
  }[]
  nac_nap_total_questions: number
  students: {
    id: number
    full_name: string
    email: string
    phone_number: string
    program: string
    level: number
    institution: string
    is_active: boolean
    has_paid?: boolean
    app_installed: boolean
    app_installed_at: string | null
    app_install_platform: string
    last_seen_at: string | null
    last_login: string | null
    date_joined: string
    visit_count: number
    top_feature: string
  }[]
  recent_attempts: {
    id: number
    student_name: string
    student_email: string
    program: string
    level: number
    course_code: string
    course_title: string
    score: number | string | null
    created_at: string | null
  }[]
  login_history?: LoginRow[]
  user_actions?: ActionRow[]
}

export default function AdminStudentActivityPage() {
  const [data, setData] = useState<ActivityPayload | null>(null)
  const [program, setProgram] = useState("")
  const [installFilter, setInstallFilter] = useState<"" | "installed" | "not_installed">("")
  const [studentSort, setStudentSort] = useState<"recent" | "most_visits" | "install_status">("recent")
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  async function loadActivity(nextProgram = program, nextQuery = query, nextInstall = installFilter) {
    setLoading(true)
    setError("")
    try {
      const res = await api.get("/accounts/admin/student-activity/", {
        params: {
          ...(nextProgram ? { program: nextProgram } : {}),
          ...(nextInstall ? { install_status: nextInstall } : {}),
          ...(nextQuery.trim() ? { q: nextQuery.trim() } : {}),
        },
      })
      setData(res.data)
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.response?.data?.error || "Failed to load student activity.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadActivity()
  }, [])

  const logins = data?.login_history || []
  const actions = data?.user_actions || []
  const leaderboard = data?.feature_leaderboard || []
  const maxFeatureVisits = leaderboard.length > 0 ? Math.max(...leaderboard.map((f) => f.total_visits), 1) : 1

  const sortedStudents = [...(data?.students || [])].sort((a, b) => {
    if (studentSort === "most_visits") {
      if ((b.visit_count || 0) !== (a.visit_count || 0)) {
        return (b.visit_count || 0) - (a.visit_count || 0)
      }
    } else if (studentSort === "install_status") {
      if (Number(Boolean(b.app_installed)) !== Number(Boolean(a.app_installed))) {
        return Number(Boolean(b.app_installed)) - Number(Boolean(a.app_installed))
      }
      if ((b.visit_count || 0) !== (a.visit_count || 0)) {
        return (b.visit_count || 0) - (a.visit_count || 0)
      }
    }
    const aTime = new Date(a.last_seen_at || a.last_login || a.date_joined || 0).getTime()
    const bTime = new Date(b.last_seen_at || b.last_login || b.date_joined || 0).getTime()
    return bTime - aTime
  })

  const [cleaningLog, setCleaningLog] = useState(false)

  async function handleLogCleanup(action: string, id?: number, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return
    setCleaningLog(true)
    try {
      await api.post("/accounts/admin/student-activity/", id ? { action, id } : { action })
      await loadActivity()
    } catch {
      alert("Could not remove log entry. Please try again.")
    } finally {
      setCleaningLog(false)
    }
  }

  const installRate =
    data && data.total_students > 0 ? Math.round((data.installed_count / data.total_students) * 100) : 0

  function exportActivityCsv() {
    if (!data?.students?.length) return
    const esc = (val: unknown) => `"${String(val ?? "").replace(/"/g, '""')}"`
    const headers = [
      "Full Name",
      "Email",
      "Phone",
      "Program",
      "Level",
      "Institution",
      "App Installed",
      "Device Platform",
      "Installed At",
      "Most Visited Feature",
      "Total Page Visits",
      "Last Active",
    ]
    const rows = sortedStudents.map((st) => [
      st.full_name,
      st.email,
      st.phone_number,
      st.program,
      st.level || "",
      st.institution,
      st.app_installed ? "INSTALLED" : "BROWSER_ONLY",
      st.app_install_platform,
      st.app_installed_at || "",
      st.top_feature,
      st.visit_count,
      st.last_seen_at || st.last_login || "",
    ])
    const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `nursifygh_app_installs_activity_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">App Installs, Feature Usage &amp; Student Activity</h1>
            <p className="text-sm text-slate-600">
              See who installed the NursifyGH app on their phone, which features students visit most, and live student activity.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/admin-control" className="px-3 py-2 text-sm font-semibold rounded-lg bg-brand-700 text-white hover:bg-brand-800">
              Control Center
            </Link>
            <Link to="/admin-commissions" className="px-3 py-2 text-sm font-medium rounded-lg border border-slate-300 hover:bg-slate-50">
              Commissions &amp; Payouts
            </Link>
            <Link to="/admin-notifications" className="px-3 py-2 text-sm font-medium rounded-lg border border-slate-300 hover:bg-slate-50">
              Notifications &amp; Feedback
            </Link>
            {data && data.students.length > 0 && (
              <button
                type="button"
                onClick={exportActivityCsv}
                className="px-3 py-2 text-sm font-semibold rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
              >
                Export CSV
              </button>
            )}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            loadActivity(program, query, installFilter)
          }}
          className="flex flex-wrap gap-3 bg-white p-4 rounded-xl border border-slate-200"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search student name, email, phone, device, or college..."
            className="flex-1 min-w-[220px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <select
            value={installFilter}
            onChange={(e) => {
              const val = e.target.value as "" | "installed" | "not_installed"
              setInstallFilter(val)
              loadActivity(program, query, val)
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white font-medium"
          >
            <option value="">All App Install Statuses</option>
            <option value="installed">App Installed on Phone</option>
            <option value="not_installed">Not Installed (Browser Only)</option>
          </select>
          <select
            value={program}
            onChange={(e) => {
              const val = e.target.value
              setProgram(val)
              loadActivity(val, query, installFilter)
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">All Programs</option>
            <option value="GENERAL">RGN (General)</option>
            <option value="MIDWIFERY">RM (Midwifery)</option>
            <option value="PSYCHIATRIC">RPN (Psychiatric)</option>
            <option value="COMMUNITY">CHN (Community Health)</option>
            <option value="NAC">NAC (Nurse Assistant Clinical)</option>
            <option value="NAP">NAP (Nurse Assistant Preventive)</option>
          </select>
          <button type="submit" className="px-4 py-2 bg-brand-700 text-white rounded-lg text-sm font-semibold">
            Filter
          </button>
        </form>

        {error && <div className="p-4 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
        {loading && !data ? (
          <div className="p-6 text-sm text-slate-500">Loading student activity &amp; install stats...</div>
        ) : data ? (
          <>
            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="text-xs font-medium text-slate-500 uppercase">Registered Students</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{data.total_students}</div>
                <div className="text-xs text-slate-500 mt-0.5">Showing {data.filtered_students_count} matching</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = installFilter === "installed" ? "" : "installed"
                  setInstallFilter(next)
                  loadActivity(program, query, next)
                }}
                className={`text-left bg-white p-4 rounded-xl border transition-all ${
                  installFilter === "installed" ? "border-emerald-600 ring-2 ring-emerald-200" : "border-slate-200 hover:border-emerald-400"
                }`}
              >
                <div className="text-xs font-medium text-emerald-700 uppercase">App Installed (Home Screen)</div>
                <div className="text-2xl font-bold text-emerald-700 mt-1">
                  {data.installed_count} <span className="text-sm font-semibold text-slate-500">({installRate}%)</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Click to filter installed users</div>
              </button>
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  const next = installFilter === "not_installed" ? "" : "not_installed"
                  setInstallFilter(next)
                  loadActivity(program, query, next)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    const next = installFilter === "not_installed" ? "" : "not_installed"
                    setInstallFilter(next)
                    loadActivity(program, query, next)
                  }
                }}
                className={`cursor-pointer text-left bg-white p-4 rounded-xl border transition-all ${
                  installFilter === "not_installed" ? "border-amber-600 ring-2 ring-amber-200" : "border-slate-200 hover:border-amber-400"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-medium text-amber-800 uppercase">Not Installed (Browser Only)</div>
                  {data.not_installed_count > 0 && (
                    <Link
                      to="/admin-commissions?outreach=not_installed"
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-md bg-amber-100 hover:bg-amber-200 px-2 py-0.5 text-[10px] font-extrabold text-amber-950"
                    >
                      Outreach →
                    </Link>
                  )}
                </div>
                <div className="text-2xl font-bold text-amber-700 mt-1">{data.not_installed_count}</div>
                <div className="text-xs text-slate-500 mt-0.5">Click to filter browser-only users</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="text-xs font-medium text-slate-500 uppercase">Top Visited Feature</div>
                <div className="text-lg font-bold text-brand-800 mt-1 truncate">
                  {leaderboard[0]?.feature_label || "Tracking active"}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {leaderboard[0] ? `${leaderboard[0].total_visits} visits · ${leaderboard[0].unique_students} students` : "Visits log as students browse"}
                </div>
              </div>
            </div>

            {/* Most Visited Features Leaderboard */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-900">Where Students Visit Most (Feature Popularity)</span>
                  <p className="text-xs text-slate-500">
                    Ranked by total student visits and unique learners across NursifyGH tools.
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-600">
                  {leaderboard.reduce((acc, item) => acc + item.total_visits, 0)} total tracked visits
                </span>
              </div>
              {leaderboard.length === 0 ? (
                <div className="p-5 text-sm text-slate-500">
                  No feature visits logged yet — as students open Quizzes, CBT Simulator, AI Tutor, Care Plans, or Clinicals, their visits appear here automatically.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {leaderboard.map((item, idx) => {
                    const pct = Math.max(Math.round((item.total_visits / maxFeatureVisits) * 100), 4)
                    return (
                      <div key={item.feature_key} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">
                              {idx + 1}
                            </span>
                            <span className="font-semibold text-sm text-slate-900">{item.feature_label}</span>
                            <span className="text-xs text-slate-500">
                              ({item.unique_students} {item.unique_students === 1 ? "student" : "students"})
                            </span>
                          </div>
                          <div className="h-2 w-full max-w-xl bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-brand-700 rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-xs shrink-0">
                          <span className="font-extrabold text-slate-900">{item.total_visits} visits</span>
                          <span className="text-slate-500">
                            Last: {item.last_visited_at ? new Date(item.last_visited_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—"}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Registered Students with App Install Status & Top Feature */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">
                  Students — App Install Status &amp; Feature Activity ({data.filtered_students_count})
                </span>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                    <span className="px-2 text-[11px] font-semibold text-slate-500">Sort:</span>
                    {(
                      [
                        ["recent", "Recently Active"],
                        ["most_visits", "Most Page Visits"],
                        ["install_status", "App Install Status"],
                      ] as const
                    ).map(([sVal, sLbl]) => (
                      <button
                        key={sVal}
                        type="button"
                        onClick={() => setStudentSort(sVal)}
                        className={`rounded-md px-2.5 py-1 font-bold transition-colors ${
                          studentSort === sVal
                            ? "bg-white text-slate-900 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {sLbl}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                  {(
                    [
                      ["", "All"],
                      ["installed", `Installed (${data.installed_count})`],
                      ["not_installed", `Not Installed (${data.not_installed_count})`],
                    ] as const
                  ).map(([val, lbl]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => {
                        setInstallFilter(val)
                        loadActivity(program, query, val)
                      }}
                      className={`rounded-lg px-2.5 py-1 font-bold ${
                        installFilter === val ? "bg-brand-700 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {lbl}
                    </button>
                  ))}
                  </div>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Student</th>
                      <th className="py-2.5 px-4">Program / Level</th>
                      <th className="py-2.5 px-4">App Install Status</th>
                      <th className="py-2.5 px-4">Most Visited Feature</th>
                      <th className="py-2.5 px-4">Last Active</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {sortedStudents.map((st) => (
                      <tr key={st.id} className="hover:bg-slate-50/70">
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-slate-900">{st.full_name}</div>
                          <div className="text-xs text-slate-500">
                            {st.email} {st.phone_number ? `· ${st.phone_number}` : ""}
                          </div>
                        </td>
                        <td className="py-2.5 px-4 text-xs">
                          <div className="font-semibold text-slate-800">
                            {st.program || "-"} {st.level ? `· L${st.level}` : ""}
                          </div>
                          <div className="text-slate-500">{st.institution || "—"}</div>
                        </td>
                        <td className="py-2.5 px-4">
                          {st.app_installed ? (
                            <div>
                              <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                                Installed{st.app_install_platform ? ` · ${st.app_install_platform}` : ""}
                              </span>
                              {st.app_installed_at && (
                                <div className="text-[11px] text-slate-500 mt-0.5">
                                  {new Date(st.app_installed_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                                </div>
                              )}
                            </div>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                              Not Installed (Browser)
                            </span>
                          )}
                        </td>
                        <td className="py-2.5 px-4 text-xs">
                          <div className="font-semibold text-slate-900">{st.top_feature}</div>
                          <div className="text-slate-500">{st.visit_count} page visits</div>
                        </td>
                        <td className="py-2.5 px-4 text-xs text-slate-500">
                          {st.last_seen_at
                            ? new Date(st.last_seen_at).toLocaleString()
                            : st.last_login
                              ? new Date(st.last_login).toLocaleString()
                              : "Never"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Live Feature & Action Stream */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">Live Student Visits &amp; Actions Log</span>
                {actions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={cleaningLog}
                      onClick={() => handleLogCleanup("clear_staff_activity")}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                    >
                      Remove Admin Activity
                    </button>
                    <button
                      type="button"
                      disabled={cleaningLog}
                      onClick={() => handleLogCleanup("clear_all_activity", undefined, "Clear all user activity logs?")}
                      className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                    >
                      Clear All
                    </button>
                  </div>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Student</th>
                      <th className="py-2.5 px-4">Event</th>
                      <th className="py-2.5 px-4">Feature / Page Visited</th>
                      <th className="py-2.5 px-4">When</th>
                      <th className="py-2.5 px-3 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {actions.map((a) => (
                      <tr key={a.id}>
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-slate-900">{a.user_name}</div>
                          <div className="text-xs text-slate-500">{a.program || "-"}</div>
                        </td>
                        <td className="py-2.5 px-4 text-xs font-bold text-brand-800">{a.action_type}</td>
                        <td className="py-2.5 px-4 text-slate-800">{a.summary}</td>
                        <td className="py-2.5 px-4 text-xs text-slate-500">
                          {a.created_at ? new Date(a.created_at).toLocaleString() : "-"}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            disabled={cleaningLog}
                            onClick={() => handleLogCleanup("delete_activity", a.id)}
                            className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                            title="Delete this activity entry"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {actions.length === 0 && (
                      <tr><td colSpan={5} className="py-4 px-4 text-slate-500">No user actions recorded yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Login History */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">Recent User Logins</span>
                {logins.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={cleaningLog}
                      onClick={() => handleLogCleanup("clear_staff_logins")}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                    >
                      Remove Admin Logins
                    </button>
                    <button
                      type="button"
                      disabled={cleaningLog}
                      onClick={() => handleLogCleanup("clear_all_logins", undefined, "Clear all recorded login history?")}
                      className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                    >
                      Clear All
                    </button>
                  </div>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-4">User</th>
                      <th className="py-2.5 px-4">Program</th>
                      <th className="py-2.5 px-4">IP Address</th>
                      <th className="py-2.5 px-4">Logged In At</th>
                      <th className="py-2.5 px-3 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {logins.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-slate-900">{l.user_name}</div>
                          <div className="text-xs text-slate-500">{l.user_email}</div>
                        </td>
                        <td className="py-2.5 px-4">{l.program || "-"}</td>
                        <td className="py-2.5 px-4 text-xs text-slate-500">{l.ip_address || "-"}</td>
                        <td className="py-2.5 px-4 text-xs text-slate-500">
                          {l.logged_in_at ? new Date(l.logged_in_at).toLocaleString() : "-"}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            disabled={cleaningLog}
                            onClick={() => handleLogCleanup("delete_login", l.id)}
                            className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                            title="Delete this login entry"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {logins.length === 0 && (
                      <tr><td colSpan={5} className="py-4 px-4 text-slate-500">No login events recorded yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Quiz Attempts */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 font-semibold text-slate-900">
                Recent Quiz Attempts
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Student</th>
                      <th className="py-2.5 px-4">Program</th>
                      <th className="py-2.5 px-4">Course</th>
                      <th className="py-2.5 px-4">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recent_attempts.map((att) => (
                      <tr key={att.id}>
                        <td className="py-2.5 px-4">{att.student_name}</td>
                        <td className="py-2.5 px-4">{att.program || "-"}</td>
                        <td className="py-2.5 px-4">{att.course_code ? `${att.course_code} — ${att.course_title}` : "-"}</td>
                        <td className="py-2.5 px-4">{att.score ?? "-"}</td>
                      </tr>
                    ))}
                    {data.recent_attempts.length === 0 && (
                      <tr><td colSpan={4} className="py-4 px-4 text-slate-500">No quiz attempts found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </AppShell>
  )
}
