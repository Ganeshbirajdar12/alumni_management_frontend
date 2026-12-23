import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { store } from './store/store';
import LandingPage from './pages/LandingPage';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import VerifyEmailPage from './pages/auth/VerifyEmailPage';
import Dashboard from './pages/Dashboard';
import ProfilePage from './pages/ProfilePage';
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageAdminsPage from './pages/admin/ManageAdminsPage';
import ManageUsersPage from './pages/admin/ManageUsersPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';
import AdminPromotionsPage from './pages/AdminPromotionsPage';
import EventsPage from './pages/events/EventsPage';
import EventDetailPage from './pages/events/EventDetailPage';
import CreateEventPage from './pages/events/CreateEventPage';
import EditEventPage from './pages/events/EditEventPage';
import MyEventsPage from './pages/events/MyEventsPage';
import ManageAttendancePage from './pages/events/ManageAttendancePage';
import DirectoryPage from './pages/directory/DirectoryPage';
import AlumniProfilePage from './pages/directory/AlumniProfilePage';
import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import ChatWidget from './components/chat/ChatWidget';
import SessionTimeoutManager from './components/auth/SessionTimeoutManager';

const AppLayout = () => (
  <div className="app-shell">
    <Navbar />
    <main className="app-main">
      <Outlet />
    </main>
    <Footer />
    <ChatWidget />
  </div>
);

function App() {
  return (
    <Provider store={store}>
      <Router>
        <SessionTimeoutManager />
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: '#fff',
              color: '#1e293b',
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
              borderRadius: '12px',
              padding: '14px 18px',
              fontWeight: 500,
            },
          }}
        />
        <Routes>
          {/* Public Landing & Auth */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />

          {/* Authenticated App Shell */}
          <Route element={<AppLayout />}>
            {/* User */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

            {/* Events */}
            <Route path="/events" element={<ProtectedRoute><EventsPage /></ProtectedRoute>} />
            <Route
              path="/events/create"
              element={
                <ProtectedRoute allowedRoles={['ROLE_ALUMNI', 'ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}>
                  <CreateEventPage />
                </ProtectedRoute>
              }
            />
            <Route path="/events/:id" element={<ProtectedRoute><EventDetailPage /></ProtectedRoute>} />
            <Route path="/events/:id/edit" element={<ProtectedRoute><EditEventPage /></ProtectedRoute>} />
            <Route path="/events/:id/attendance" element={<ProtectedRoute><ManageAttendancePage /></ProtectedRoute>} />
            <Route path="/my-events" element={<ProtectedRoute><MyEventsPage /></ProtectedRoute>} />

            {/* Directory */}
            <Route path="/directory" element={<ProtectedRoute><DirectoryPage /></ProtectedRoute>} />
            <Route path="/directory/:id" element={<ProtectedRoute><AlumniProfilePage /></ProtectedRoute>} />

            {/* Admin + Super Admin */}
            <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}><AdminDashboard /></ProtectedRoute>} />
            <Route path="/admin/promotions" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}><AdminPromotionsPage /></ProtectedRoute>} />
            <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['ROLE_ADMIN', 'ROLE_SUPER_ADMIN']}><ManageUsersPage /></ProtectedRoute>} />

            {/* Super Admin only */}
            <Route path="/admin/team" element={<ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN']}><ManageAdminsPage /></ProtectedRoute>} />
            <Route path="/admin/audit-logs" element={<ProtectedRoute allowedRoles={['ROLE_SUPER_ADMIN']}><AuditLogsPage /></ProtectedRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </Provider>
  );
}

export default App;
