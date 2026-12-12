import { useEffect } from "react"
import { Route, Routes, useLocation, Link } from "react-router-dom"

import ProtectedRoute from "./components/ProtectedRoute"
import TelemetryTracker from "./components/TelemetryTracker"
import PaywallGate from "./components/PaywallGate"
import AboutPage from "./pages/AboutPage"
import AdminCommissionsPage from "./pages/AdminCommissionsPage"
import AdminNotificationsPage from "./pages/AdminNotificationsPage"
import AdminStudentActivityPage from "./pages/AdminStudentActivityPage"
import AdminControlCenterPage from "./pages/AdminControlCenterPage"
import AmbassadorPage from "./pages/AmbassadorPage"
import AnalyticsPage from "./pages/AnalyticsPage"
import StudyPlannerPage from "./pages/StudyPlannerPage"
import CbtSimulatorPage from "./pages/CbtSimulatorPage"
import TheoryPracticalPage from "./pages/TheoryPracticalPage"
import AiTutorPage from "./pages/AiTutorPage"
import VibeHubPage from "./pages/VibeHubPage"
import StudyPackPage from "./pages/StudyPackPage"
import AssignmentStudioPage from "./pages/AssignmentStudioPage"
import AppContactPage from "./pages/AppContactPage"
import AppHelpPage from "./pages/AppHelpPage"
import CarePlanDetailPage from "./pages/CarePlanDetailPage"
import CarePlanTranscriptionPage from "./pages/CarePlanTranscriptionPage"
import CarePlansPage from "./pages/CarePlansPage"
import CasesPage from "./pages/CasesPage"
import CheckoutCallbackPage from "./pages/CheckoutCallbackPage"
import ClinicalsPage from "./pages/ClinicalsPage"
import ContactPage from "./pages/ContactPage"
import CoursesPage from "./pages/CoursesPage"
import DashboardPage from "./pages/DashboardPage"
import ForgotPasswordPage from "./pages/ForgotPasswordPage"
import HelpArticlePage from "./pages/HelpArticlePage"
import HelpCenterPage from "./pages/HelpCenterPage"
import LandingPage from "./pages/LandingPage"
import LeaderboardPage from "./pages/LeaderboardPage"
import LoginPage from "./pages/LoginPage"
import MockExamPage from "./pages/MockExamPage"
import MySubmissionsPage from "./pages/MySubmissionsPage"
import NcpBuilderPage from "./pages/NcpBuilderPage"
import PastPaperUploadPage from "./pages/PastPaperUploadPage"
import PharmacologyPage from "./pages/PharmacologyPage"
import AlliedLabPage from "./pages/AlliedLabPage"
import ReferenceAtlasPage from "./pages/ReferenceAtlasPage"
import PrivacyPage from "./pages/PrivacyPage"
import ProfilePage from "./pages/ProfilePage"
import PublicLibraryPage from "./pages/PublicLibraryPage"
import PublicPlanDetailPage from "./pages/PublicPlanDetailPage"
import QuizPage from "./pages/QuizPage"
import QuizResultsPage from "./pages/QuizResultsPage"
import RegisterPage from "./pages/RegisterPage"
import ResetPasswordPage from "./pages/ResetPasswordPage"
import RevisionPage from "./pages/RevisionPage"
import SharedPlanPage from "./pages/SharedPlanPage"
import SubscribePage from "./pages/SubscribePage"
import TermsPage from "./pages/TermsPage"

import { useAuth } from "./contexts/AuthContext"
import { getProgramLabel, hasClinicalPractice, isNursingProgram } from "./types/api"
function AssignmentLockedGate({ children }: { children: React.ReactNode }) {
  void children
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full rounded-2xl border border-amber-300 bg-white p-6 shadow-lg text-center space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black text-amber-900">
          Coming Soon • All Courses
        </span>
        <h1 className="text-xl font-black text-slate-900">
          Assignment &amp; Academic Studio
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          Assignment Studio is currently undergoing final preparation before release. Once available, it will support <strong>all tertiary courses and all academic assignment types—not restricted to care plans</strong>—complete with structured cover pages and submission-ready exports.
        </p>
        <div className="flex flex-col gap-2 pt-1">
          <a
            href="/dashboard"
            className="w-full rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-sm py-2.5 transition-colors"
          >
            ← Back to Dashboard
          </a>

        </div>
      </div>
    </div>
  )
}

function ScrollManager() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" })
        return
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior })
  }, [pathname, hash])
  return null
}

function ProgramGate({
  allow,
  feature,
  children,
}: {
  allow: (program?: string | null) => boolean
  feature: string
  children: React.ReactNode
}) {
  const { user } = useAuth()
  const isStaff = Boolean(user?.is_staff || user?.is_superuser)

  if (isStaff || allow(user?.program)) {
    return <>{children}</>
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">
          {feature} is not part of your programme track
        </h2>
        <p className="text-sm text-slate-600">
          Your account is registered under{" "}
          <strong>{getProgramLabel(user?.program)}</strong>. This module is
          curated for Nursing &amp; Midwifery (or clinical) tracks.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
          <Link
            to="/courses"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
          >
            Go to My Courses
          </Link>
          <Link
            to="/assignments"
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            Assignment Studio
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <TelemetryTracker />
      <Routes>
        {/* Public marketing + support */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/help" element={<HelpCenterPage />} />
        <Route path="/help/:slug" element={<HelpArticlePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />

        {/* Auth */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        {/* Public share links */}
        <Route path="/shared/:token" element={<SharedPlanPage />} />
        <Route path="/checkout/callback" element={<CheckoutCallbackPage />} />

        {/* Dashboard */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/subscribe" element={<ProtectedRoute><SubscribePage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/support" element={<ProtectedRoute><AppHelpPage /></ProtectedRoute>} />
        <Route path="/support/contact" element={<ProtectedRoute><AppContactPage /></ProtectedRoute>} />
        <Route path="/my-submissions" element={<ProtectedRoute><MySubmissionsPage /></ProtectedRoute>} />

        {/* Ambassador Program */}
        <Route path="/ambassador" element={<ProtectedRoute><AmbassadorPage /></ProtectedRoute>} />

        {/* Admin Console */}
        <Route path="/admin-commissions" element={<ProtectedRoute><AdminCommissionsPage /></ProtectedRoute>} />
        <Route path="/admin-notifications" element={<ProtectedRoute><AdminNotificationsPage /></ProtectedRoute>} />
        <Route path="/admin-activity" element={<ProtectedRoute><AdminStudentActivityPage /></ProtectedRoute>} />
        <Route path="/admin-control" element={<ProtectedRoute><AdminControlCenterPage /></ProtectedRoute>} />

        {/* Phase 2 Intelligent Learning Modules */}
        <Route path="/analytics" element={
          <ProtectedRoute>
            <PaywallGate feature="Personal Performance Analytics" description="Track quiz scores, spaced-repetition recall, and clinical weak areas.">
              <AnalyticsPage />
            </PaywallGate>
          </ProtectedRoute>
        } />

        <Route path="/study-planner" element={
          <ProtectedRoute>
            <PaywallGate feature="Smart Study Planner" description="Plan exam countdowns, ward/CHPS rotation prep, and daily study blocks.">
              <StudyPlannerPage />
            </PaywallGate>
          </ProtectedRoute>
        } />

        <Route path="/cbt-simulator" element={
          <ProtectedRoute>
            <PaywallGate feature="CBT Examination Simulator" description="Timed nursing & midwifery CBT practice exams with flagging and rationales.">
              <CbtSimulatorPage />
            </PaywallGate>
          </ProtectedRoute>
        } />

        <Route path="/assignments" element={
          <ProtectedRoute>
            <PaywallGate feature="Assignment & Academic Studio" description="Generate print-ready term papers, NANDA care plans, and clinical case studies formatted to your school's exact cover page and citation standards.">
              <AssignmentLockedGate><AssignmentStudioPage /></AssignmentLockedGate>
            </PaywallGate>
          </ProtectedRoute>
        } />

        <Route path="/ai-tutor" element={
          <ProtectedRoute>
            <AiTutorPage />
          </ProtectedRoute>
        } />

        <Route path="/vibe-hub" element={
          <ProtectedRoute>
            <VibeHubPage />
          </ProtectedRoute>
        } />

        <Route path="/study-pack" element={<ProtectedRoute><StudyPackPage /></ProtectedRoute>} />

        {/* Phase 1 Core Learning Modules */}
        <Route path="/revision" element={
          <ProtectedRoute>
            <RevisionPage />
          </ProtectedRoute>
        } />

        <Route path="/cases" element={
          <ProtectedRoute>
            <ProgramGate allow={hasClinicalPractice} feature="Clinical Case Studies">
              <PaywallGate feature="Clinical Case Studies" description="Progressive Ghanaian patient scenarios with vitals, clinical priorities, and rationales.">
              <CasesPage />
            </PaywallGate>
            </ProgramGate>
          </ProtectedRoute>
        } />

        <Route path="/allied-lab" element={
          <ProtectedRoute>
            <AlliedLabPage />
          </ProtectedRoute>
        } />

        <Route path="/reference-atlas" element={
          <ProtectedRoute>
            <ReferenceAtlasPage />
          </ProtectedRoute>
        } />

        <Route path="/pharmacology" element={
          <ProtectedRoute>
            <ProgramGate allow={hasClinicalPractice} feature="Pharmacology & Drug Calculations">
              <PaywallGate feature="Pharmacology & Drug Calculations" description="Nursing drug monographs and deterministic dosage/IV drip calculations.">
              <PharmacologyPage />
            </PaywallGate>
            </ProgramGate>
          </ProtectedRoute>
        } />

        {/* Courses & Quizzes */}
        <Route path="/courses" element={
          <ProtectedRoute>
            <CoursesPage />
          </ProtectedRoute>
        } />

        <Route path="/quizzes/:courseId" element={
          <ProtectedRoute>
            <QuizPage />
          </ProtectedRoute>
        } />

        <Route path="/courses/:courseId/upload" element={
          <ProtectedRoute>
            <PaywallGate feature="Upload Past Paper" description="Upload a photo of any N&MC past paper and turn it into practice questions.">
              <PastPaperUploadPage />
            </PaywallGate>
          </ProtectedRoute>
        } />

        <Route path="/quizzes/results/:attemptId" element={
          <ProtectedRoute>
            <QuizResultsPage />
          </ProtectedRoute>
        } />

        {/* Mock Exam */}
        <Route path="/mock-exam" element={
          <ProtectedRoute>
            <PaywallGate feature="Mock Exam Simulator" description="Take 60-minute, 50-question exams with auto-grading and timer.">
              <MockExamPage />
            </PaywallGate>
          </ProtectedRoute>
        } />

        {/* Leaderboard (Accessible to all logged-in students including Free & Expired accounts) */}
        <Route path="/leaderboard" element={
          <ProtectedRoute>
            <LeaderboardPage />
          </ProtectedRoute>
        } />

        {/* Clinicals */}
        <Route path="/clinicals" element={
          <ProtectedRoute>
            <ProgramGate allow={hasClinicalPractice} feature="Clinical Tracker">
              <PaywallGate feature="Clinical Tracker" description="Log procedures with hospital, ward, and supervisor - ready for your N&MC booklet.">
              <ClinicalsPage />
            </PaywallGate>
            </ProgramGate>
          </ProtectedRoute>
        } />

        {/* Care Plans */}
        <Route path="/careplans" element={
          <ProtectedRoute>
            <ProgramGate allow={isNursingProgram} feature="Care Plans">
              <PaywallGate feature="Care Plans" description="Build NANDA-based care plans with AI assistance and SMART goals.">
              <CarePlansPage />
            </PaywallGate>
            </ProgramGate>
          </ProtectedRoute>
        } />

        <Route path="/careplans/new" element={
          <ProtectedRoute>
            <ProgramGate allow={isNursingProgram} feature="Create Care Plan">
              <PaywallGate feature="Create Care Plan" description="Use AI Autofill to draft a complete NCP in seconds.">
              <NcpBuilderPage />
            </PaywallGate>
            </ProgramGate>
          </ProtectedRoute>
        } />

        <Route path="/careplans/:planId" element={
          <ProtectedRoute>
            <ProgramGate allow={isNursingProgram} feature="Care Plan Detail">
              <PaywallGate feature="Care Plan Detail" description="View, edit, and share your NANDA care plans.">
              <CarePlanDetailPage />
            </PaywallGate>
            </ProgramGate>
          </ProtectedRoute>
        } />

        <Route path="/careplans/:planId/transcription" element={
          <ProtectedRoute>
            <ProgramGate allow={isNursingProgram} feature="N&MC Transcription View">
              <PaywallGate feature="N&MC Transcription View" description="Print-ready N&MC licensure format for your clinical booklet.">
              <CarePlanTranscriptionPage />
            </PaywallGate>
            </ProgramGate>
          </ProtectedRoute>
        } />

        {/* Library */}
        <Route path="/library" element={
          <ProtectedRoute>
            <ProgramGate allow={isNursingProgram} feature="Community Library">
              <PaywallGate feature="Community Library" description="Browse and copy care plans shared by other nursing students.">
              <PublicLibraryPage />
            </PaywallGate>
            </ProgramGate>
          </ProtectedRoute>
        } />

        <Route path="/library/:planId" element={
          <ProtectedRoute>
            <ProgramGate allow={isNursingProgram} feature="Shared Care Plan">
              <PaywallGate feature="Shared Care Plan" description="View detailed NCPs from the community library.">
              <PublicPlanDetailPage />
            </PaywallGate>
            </ProgramGate>
          </ProtectedRoute>
        } />
                      <Route path="/theory-practical" element={
          <ProtectedRoute>
            <ProgramGate allow={isNursingProgram} feature="Theory & Practical OSCE Simulator">
              <PaywallGate feature="Theory & Practical OSCE Simulator" description="Practice N&MC theory and practical stations with AI examiner grading.">
              <TheoryPracticalPage />
            </PaywallGate>
            </ProgramGate>
          </ProtectedRoute>
        } />
            </Routes>
    </>
  )
}
