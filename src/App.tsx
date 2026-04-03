import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import EbookViewer from "./pages/EbookViewer";
import VideoPlayer from "./pages/VideoPlayer";
// Student Pages
import StudentLayout from "./pages/student/StudentLayout";
import StudentHome from "./pages/student/StudentHome";
import StudentProfile from "./pages/student/StudentProfile";
import StudentEbooks from "./pages/student/StudentEbooks";
import StudentVideos from "./pages/student/StudentVideos";
import StudentModules from "./pages/student/StudentModules";
import StudentProgress from "./pages/student/StudentProgress";
import StudentProfessional from "./pages/student/StudentProfessional";
import StudentStore from "./pages/student/StudentStore";
import StudentEnrollment from "./pages/student/StudentEnrollment";
import CommunityHub from "./pages/student/CommunityHub";
// Admin Pages
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminEbooks from "./pages/admin/AdminEbooks";
import AdminVideos from "./pages/admin/AdminVideos";
import AdminAds from "./pages/admin/AdminAds";
import AdminTutorRequests from "./pages/admin/AdminTutorRequests";
import AdminModules from "./pages/admin/AdminModules";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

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
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            
            {/* Student Dashboard Routes */}
            <Route path="/dashboard" element={<StudentLayout />}>
              <Route index element={<StudentHome />} />
              <Route path="perfil" element={<StudentEnrollment />} />
              <Route path="ebooks" element={<StudentEbooks />} />
              <Route path="videos" element={<StudentModules />} />
              <Route path="profissionalizantes" element={<StudentProfessional />} />
              <Route path="loja" element={<StudentStore />} />
              <Route path="progresso" element={<StudentProgress />} />
              <Route path="matricula" element={<StudentEnrollment />} />
              <Route path="comunidade" element={<CommunityHub />} />
            </Route>
            
            {/* Content Viewers */}
            <Route path="/ebook/:id" element={<EbookViewer />} />
            <Route path="/video/:id" element={<VideoPlayer />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsers />} />
              <Route path="tutor-requests" element={<AdminTutorRequests />} />
              <Route path="ebooks" element={<AdminEbooks />} />
              <Route path="videos" element={<AdminVideos />} />
              <Route path="modules" element={<AdminModules />} />
              <Route path="ads" element={<AdminAds />} />
            </Route>
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
