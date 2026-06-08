import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./layout/AdminLayout";
import AuthGuard from "./layout/AuthGuard";
import LandingPage from "./pages/LandingPage";
import {
  Dashboard,
  Examinations,
  TeacherManagement,
  ExaminationCenters,
  DistributionControl,
  LeakInvestigation,
  AuditIntelligence,
  ComingSoon,
  Login,
} from "./pages/admin";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Landing Page */}
        <Route path="/" element={<LandingPage />} />

        {/* Public Admin Routes */}
        <Route path="/admin/login" element={<Login />} />

        {/* Protected Admin Routes */}
        <Route path="/admin" element={<AuthGuard />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="examinations" element={<Examinations />} />
            <Route path="examinations/:examId" element={<Examinations />} />
            <Route path="teachers" element={<TeacherManagement />} />
            <Route path="centers" element={<ExaminationCenters />} />
            <Route path="distribution" element={<DistributionControl />} />
            <Route path="leaks" element={<LeakInvestigation />} />
            <Route path="audit" element={<AuditIntelligence />} />
            <Route path="analytics" element={<ComingSoon title="Analytics" />} />
            <Route path="settings" element={<ComingSoon title="System Settings" />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
