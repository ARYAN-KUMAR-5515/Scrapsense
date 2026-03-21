import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import RequestCreatePage from './pages/RequestCreatePage';
import RequestDetailPage from './pages/RequestDetailPage';
import CollectorDashboardPage from './pages/CollectorDashboardPage';
import CollectorSetupPage from './pages/CollectorSetupPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected — USER */}
          <Route element={<ProtectedRoute role="USER" />}>
            <Route element={<AppLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/requests/new" element={<RequestCreatePage />} />
              <Route path="/requests/:id" element={<RequestDetailPage />} />
            </Route>
          </Route>

          {/* Protected — COLLECTOR */}
          <Route element={<ProtectedRoute role="COLLECTOR" />}>
            <Route element={<AppLayout />}>
              <Route path="/collector" element={<CollectorDashboardPage />} />
              <Route path="/collector/setup" element={<CollectorSetupPage />} />
              <Route path="/requests/:id" element={<RequestDetailPage />} />
            </Route>
          </Route>

          {/* Root redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
