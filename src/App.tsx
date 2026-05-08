import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AnimatePresence } from "framer-motion";
import type { ReactElement } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import RequireRole from "@/components/auth/RequireRole";
import Auth from "./pages/Auth";
import VideoPlayer from "./pages/VideoPlayer";
// Student Pages
import StudentLayout from "./pages/student/StudentLayout";
import StudentHome from "./pages/student/StudentHome";
import StudentProgress from "./pages/student/StudentProgress";
import StudentEnrollment from "./pages/student/StudentEnrollment";
import CommunityHub from "./pages/student/CommunityHub";
import CommunityChannel from "./pages/student/CommunityChannel";
import StudentCourses from "./pages/student/StudentCourses";
import StudentCourseDetail from "./pages/student/StudentCourseDetail";
// Admin Pages
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminTutorRequests from "./pages/admin/AdminTutorRequests";
import AdminCourses from "./pages/admin/AdminCourses";
import AdminCourseForm from "./pages/admin/AdminCourseForm";
import AdminCourseDetail from "./pages/admin/AdminCourseDetail";
import AdminModuleForm from "./pages/admin/AdminModuleForm";
import AdminLessons from "./pages/admin/AdminLessons";
import AdminLessonForm from "./pages/admin/AdminLessonForm";
import TutorLayout from "./pages/tutor/TutorLayout";
import TutorHome from "./pages/tutor/TutorHome";
import TutorCourses from "./pages/tutor/TutorCourses";
import TutorCourseDetail from "./pages/tutor/TutorCourseDetail";
import TutorModules from "./pages/tutor/TutorModules";
import TutorLessons from "./pages/tutor/TutorLessons";
import TutorLessonForm from "./pages/tutor/TutorLessonForm";
import TutorUpload from "./pages/tutor/TutorUpload";
import TutorProfile from "./pages/tutor/TutorProfile";
import AdminCommunity from "./pages/admin/AdminCommunity";
import AdminCommunityCategories from "./pages/admin/AdminCommunityCategories";
import AdminCommunityChannels from "./pages/admin/AdminCommunityChannels";
import NotFound from "./pages/NotFound";
import { PageTransition } from "@/components/motion/PageTransition";

const queryClient = new QueryClient();

function GuestOnly({ children }: { children: ReactElement }) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (user) return <Navigate to="/escola" replace />;
  return children;
}

function RequireAuth({ children }: { children: ReactElement }) {
  const { user, loading, isProfileActive } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (!isProfileActive) return <Navigate to="/login" replace />;
  return children;
}

function AppRoutes() {
  const location = useLocation();
  const routeGroupKey =
    location.pathname.startsWith("/escola/aula") || location.pathname.startsWith("/escola/curso")
      ? location.pathname
      : location.pathname.startsWith("/escola")
      ? "/escola"
      : location.pathname.startsWith("/admin")
      ? "/admin"
      : location.pathname;

  return (
    <AnimatePresence mode="wait" initial={false}>
      <Routes location={location} key={routeGroupKey}>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route
          path="/login"
          element={
            <GuestOnly>
              <PageTransition>
                <Auth />
              </PageTransition>
            </GuestOnly>
          }
        />
        <Route
          path="/cadastro"
          element={
            <GuestOnly>
              <PageTransition>
                <Auth />
              </PageTransition>
            </GuestOnly>
          }
        />

        {/* Student School Routes */}
        <Route
          path="/escola"
          element={
            <RequireAuth>
              <StudentLayout />
            </RequireAuth>
          }
        >
          <Route index element={<StudentHome />} />
          <Route path="perfil" element={<StudentEnrollment />} />
          <Route path="cursos" element={<StudentCourses />} />
          <Route path="progresso" element={<StudentProgress />} />
          <Route path="comunidade" element={<CommunityHub />} />
          <Route path="comunidade/canal/:channelId" element={<CommunityChannel />} />
        </Route>

        {/* Course/Lesson Viewers */}
        <Route
          path="/escola/curso/:courseId"
          element={
            <RequireAuth>
              <PageTransition>
                <StudentCourseDetail />
              </PageTransition>
            </RequireAuth>
          }
        />
        <Route
          path="/escola/aula/:lessonId"
          element={
            <RequireAuth>
              <PageTransition>
                <VideoPlayer />
              </PageTransition>
            </RequireAuth>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <RequireAuth>
              <AdminLayout />
            </RequireAuth>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="cursos" element={<AdminCourses />} />
          <Route path="cursos/novo" element={<AdminCourseForm />} />
          <Route path="cursos/:courseId" element={<Navigate to="conteudo" replace />} />
          <Route path="cursos/:courseId/conteudo" element={<AdminCourseDetail />} />
          <Route path="cursos/:courseId/modulos" element={<AdminModuleForm />} />
          <Route path="modulos/:moduleId/aulas" element={<AdminLessons />} />
          <Route path="aulas" element={<Navigate to="/admin/cursos" replace />} />
          <Route path="aulas/:lessonId" element={<AdminLessonForm />} />
          <Route path="usuarios" element={<AdminUsers />} />
          <Route path="tutores" element={<AdminTutorRequests />} />
          <Route path="comunidade" element={<AdminCommunity />} />
          <Route path="comunidade/categorias" element={<AdminCommunityCategories />} />
          <Route path="comunidade/canais" element={<AdminCommunityChannels />} />
        </Route>

        <Route
          path="/tutor"
          element={
            <RequireAuth>
              <RequireRole role="tutor">
                <TutorLayout />
              </RequireRole>
            </RequireAuth>
          }
        >
          <Route index element={<TutorHome />} />
          <Route path="cursos" element={<TutorCourses />} />
          <Route path="curso/:courseId" element={<TutorCourseDetail />} />
          <Route path="curso/:courseId/modulos" element={<TutorModules />} />
          <Route path="modulo/:moduleId/aulas" element={<TutorLessons />} />
          <Route path="aula/nova" element={<TutorLessonForm />} />
          <Route path="aula/:lessonId" element={<TutorLessonForm />} />
          <Route path="upload" element={<TutorUpload />} />
          <Route path="perfil" element={<TutorProfile />} />
        </Route>

        <Route path="*" element={<PageTransition><NotFound /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
