// src/App.jsx
// Root app — React Router v6 with protected routes

import React, { Suspense, useState, useEffect } from 'react';
import {
  HashRouter as BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation
} from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Navbar  from './components/Navbar';
import Sidebar from './components/Sidebar';
import Modal   from './components/Modal';
import Toast   from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import { Sparkles, ChevronUp, ChevronDown } from 'lucide-react';
import { useApp } from './context/AppContext';

// ── Pages (direct imports for Vite/Rollup compatibility) ──────────────────
import LandingPage        from './pages/LandingPage';
import LoginPage          from './pages/LoginPage';
import ResetPasswordPage  from './pages/ResetPasswordPage';
import RegisterPage       from './pages/RegisterPage';
import DashboardOverview  from './pages/DashboardOverview';
import StudentProfile     from './pages/StudentProfile';
import SkillsManagement   from './pages/SkillsManagement';
import ExploreProjects    from './pages/ExploreProjects';
import CreateProject      from './pages/CreateProject';
import ProjectDetails     from './pages/ProjectDetails';
import FindTeammates      from './pages/FindTeammates';
import MatchingResults    from './pages/MatchingResults';
import TeamCompatibility  from './pages/TeamCompatibility';
import MyTeams            from './pages/MyTeams';
import TeamWorkspace      from './pages/TeamWorkspace';
import TaskManagement     from './pages/TaskManagement';
import NotificationsPage  from './pages/NotificationsPage';
import SettingsPage       from './pages/SettingsPage';
import AdminOverview      from './pages/AdminOverview';
import AdminUsers         from './pages/AdminUsers';
import AdminProjects      from './pages/AdminProjects';

// ── Page loader fallback ────────────────────────────────────────────────────
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// ── Quick Navigator (floating pill — stays for easy demo) ───────────────────
const ALL_PAGES = [
  { cat: 'Public Pages', pages: [
    { path: '/',                       label: '1. Landing Page' },
    { path: '/login',                  label: '2. Login Page' },
    { path: '/register',               label: '3. Register Page' },
  ]},
  { cat: 'Student Dashboard', pages: [
    { path: '/dashboard',              label: '4. Dashboard Overview' },
    { path: '/profile',                label: '5. Student Profile' },
    { path: '/skills',                 label: '6. Skills Management' },
    { path: '/projects',               label: '7. Explore Projects' },
    { path: '/projects/new',           label: '8. Create Project' },
    { path: '/projects/demo',          label: '9. Project Details' },
    { path: '/teammates',              label: '10. Find Teammates' },
    { path: '/teammates/matches',      label: '11. Matching Results ★' },
    { path: '/teammates/compatibility',label: '12. Team Compatibility ★' },
    { path: '/teams',                  label: '13. My Teams' },
    { path: '/teams/workspace',        label: '14. Team Workspace ★' },
    { path: '/teams/kanban',           label: '15. Task Kanban' },
    { path: '/notifications',          label: '16. Notifications' },
    { path: '/settings',               label: '17. Settings' },
  ]},
  { cat: 'Admin Dashboard', pages: [
    { path: '/admin',                  label: '18. Admin Overview' },
    { path: '/admin/users',            label: '19. User Management' },
    { path: '/admin/projects',         label: '20. Project Management' },
  ]},
];

function QuickNavigator() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { navigateTo } = useApp();

  return (
    <div className="fixed bottom-3 left-3 sm:bottom-4 sm:left-4 z-40 select-none max-w-[calc(100vw-1.5rem)]">
      <div className="bg-navy-900 text-white rounded-2xl shadow-elevated border border-navy-800 overflow-hidden">
        <button
          onClick={() => setOpen(!open)}
          className="px-3.5 py-2 text-xs font-semibold flex items-center gap-2 hover:bg-navy-800 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5 text-purple-400" />
          <span className="hidden sm:inline">20 Pages Navigator</span>
          {open ? <ChevronDown className="w-3.5 h-3.5 text-navy-400" /> : <ChevronUp className="w-3.5 h-3.5 text-navy-400" />}
        </button>
        {open && (
          <div className="p-3 bg-navy-950 border-t border-navy-800 max-h-[60vh] sm:max-h-80 overflow-y-auto w-72 max-w-[calc(100vw-1.5rem)] divide-y divide-navy-800/60 text-xs">
            {ALL_PAGES.map((grp, i) => (
              <div key={i} className="py-2 first:pt-0 last:pb-0">
                <div className="text-[10px] font-bold uppercase tracking-wider text-purple-400 mb-1.5">{grp.cat}</div>
                <div className="space-y-0.5">
                  {grp.pages.map(p => (
                    <button
                      key={p.path}
                      onClick={() => { window.location.hash = '#' + p.path; setOpen(false); }}
                      className={`w-full text-left px-2 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                        location.pathname === p.path
                          ? 'bg-purple-600 text-white font-semibold'
                          : 'text-navy-300 hover:bg-navy-900 hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Layout wrapper ──────────────────────────────────────────────────────────
const PUBLIC_PATHS = ['/', '/login', '/register', '/reset-password'];

function MainLayout() {
  const location = useLocation();
  const isPublic = PUBLIC_PATHS.includes(location.pathname);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close the mobile drawer whenever the route changes
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-navy-900 flex flex-col font-sans">
      <Navbar onMenuClick={() => setSidebarOpen(true)} />
      <Suspense fallback={<PageLoader />}>
        {isPublic ? (
          <main className="flex-1">
            <Routes>
              <Route path="/"        element={<LandingPage />} />
              <Route path="/login"   element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />
            </Routes>
          </main>
        ) : (
          <div className="flex-1 flex max-w-7xl w-full mx-auto">
            <div className="hidden lg:block shrink-0">
              <Sidebar />
            </div>

            {/* Mobile off-canvas navigation */}
            {sidebarOpen && (
              <div className="fixed inset-0 z-50 lg:hidden">
                <div
                  className="absolute inset-0 bg-navy-950/60 backdrop-blur-xs"
                  onClick={() => setSidebarOpen(false)}
                />
                <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] bg-white shadow-dropdown overflow-y-auto">
                  <Sidebar mobile onNavigate={() => setSidebarOpen(false)} />
                </div>
              </div>
            )}

            <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-y-auto">
              <Routes>
                {/* Student */}
                <Route path="/dashboard"               element={<ProtectedRoute><DashboardOverview /></ProtectedRoute>} />
                <Route path="/profile"                 element={<ProtectedRoute><StudentProfile /></ProtectedRoute>} />
                <Route path="/skills"                  element={<ProtectedRoute><SkillsManagement /></ProtectedRoute>} />
                <Route path="/projects"                element={<ProtectedRoute><ExploreProjects /></ProtectedRoute>} />
                <Route path="/projects/new"            element={<ProtectedRoute><CreateProject /></ProtectedRoute>} />
                <Route path="/projects/:id"            element={<ProtectedRoute><ProjectDetails /></ProtectedRoute>} />
                <Route path="/teammates"               element={<ProtectedRoute><FindTeammates /></ProtectedRoute>} />
                <Route path="/teammates/matches"       element={<ProtectedRoute><MatchingResults /></ProtectedRoute>} />
                <Route path="/teammates/compatibility" element={<ProtectedRoute><TeamCompatibility /></ProtectedRoute>} />
                <Route path="/teams"                   element={<ProtectedRoute><MyTeams /></ProtectedRoute>} />
                <Route path="/teams/workspace"         element={<ProtectedRoute><TeamWorkspace /></ProtectedRoute>} />
                <Route path="/teams/kanban"            element={<ProtectedRoute><TaskManagement /></ProtectedRoute>} />
                <Route path="/notifications"           element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
                <Route path="/settings"                element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
                {/* Admin */}
                <Route path="/admin"          element={<ProtectedRoute adminOnly><AdminOverview /></ProtectedRoute>} />
                <Route path="/admin/users"    element={<ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>} />
                <Route path="/admin/projects" element={<ProtectedRoute adminOnly><AdminProjects /></ProtectedRoute>} />
                {/* Fallback */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </main>
          </div>
        )}
      </Suspense>

      <Modal />
      <Toast />
      <QuickNavigator />
    </div>
  );
}

// ── Root ────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <MainLayout />
      </AppProvider>
    </BrowserRouter>
  );
}
