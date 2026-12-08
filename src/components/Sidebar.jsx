import React from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  User,
  Layers,
  Compass,
  PlusCircle,
  Search,
  Sparkles,
  HeartHandshake,
  Users,
  Briefcase,
  KanbanSquare,
  Bell,
  Settings,
  ShieldCheck,
  FolderKanban,
  UserCog,
  ArrowUpRight,
  Home
} from 'lucide-react';

// Map sidebar item IDs → actual React Router paths
const PATH_MAP = {
  dashboard: '/dashboard',
  matching_results: '/teammates/matches',
  find_teammates: '/teammates',
  compatibility: '/teammates/compatibility',
  explore_projects: '/projects',
  create_project: '/projects/new',
  my_teams: '/teams',
  workspace: '/teams/workspace',
  kanban: '/teams/kanban',
  skills: '/skills',
  profile: '/profile',
  notifications: '/notifications',
  settings: '/settings',
  admin_overview: '/admin',
  admin_users: '/admin/users',
  admin_projects: '/admin/projects',
};

export default function Sidebar({ mobile = false, onNavigate }) {
  const { navigateTo, userRole, isAdmin, unreadNotifCount, workspace } = useApp();
  const location = useLocation();

  const studentNav = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'matching_results', label: 'Matching Results', icon: Sparkles, badge: 'High Fit', badgeColor: 'bg-purple-100 text-purple-700' },
    { id: 'find_teammates', label: 'Find Teammates', icon: Search },
    { id: 'compatibility', label: 'Team Compatibility', icon: HeartHandshake, badge: '94%', badgeColor: 'bg-emerald-100 text-emerald-700' },
    { id: 'explore_projects', label: 'Explore Projects', icon: Compass },
    { id: 'create_project', label: 'Create Project', icon: PlusCircle },
    { id: 'my_teams', label: 'My Teams', icon: Users },
    { id: 'workspace', label: 'Team Workspace', icon: Briefcase, badge: 'Active', badgeColor: 'bg-blue-100 text-blue-700' },
    { id: 'kanban', label: 'Task Kanban', icon: KanbanSquare },
    { id: 'skills', label: 'Skills & Badges', icon: Layers },
    { id: 'profile', label: 'Student Profile', icon: User },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: unreadNotifCount > 0 ? unreadNotifCount : null, badgeColor: 'bg-purple-600 text-white' },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const adminNav = [
    { id: 'admin_overview', label: 'Admin Overview', icon: ShieldCheck },
    { id: 'admin_users', label: 'User Management', icon: UserCog },
    { id: 'admin_projects', label: 'Project Verification', icon: FolderKanban },
  ];

  const go = (view) => {
    navigateTo(view);
    if (onNavigate) onNavigate();
  };

  return (
    <aside
      className={
        mobile
          ? 'w-full bg-white flex flex-col justify-between h-full'
          : 'w-64 bg-white border-r border-slate-200/90 flex flex-col justify-between shrink-0 h-[calc(100vh-4rem)] sticky top-16 overflow-y-auto'
      }
    >
      <div className="p-4 space-y-6">

        {/* Quick Public / Landing Link */}
        <div>
          <button
            onClick={() => go('landing')}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-navy-600 hover:text-purple-700 hover:bg-purple-50/60 transition-colors border border-slate-200/80"
          >
            <span className="flex items-center gap-2">
              <Home className="w-3.5 h-3.5" />
              Public Landing Page
            </span>
            <ArrowUpRight className="w-3 h-3 text-navy-400" />
          </button>
        </div>

        {/* Student Hub Section */}
        <div>
          <div className="px-3 mb-2 text-[10px] font-bold text-navy-400 uppercase tracking-wider">
            Student Platform
          </div>
          <nav className="space-y-0.5">
            {studentNav.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === (PATH_MAP[item.id] || `/${item.id}`);
              return (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${isActive
                      ? 'bg-purple-600 text-white font-semibold shadow-sm shadow-purple-600/20'
                      : 'text-navy-700 hover:bg-slate-100 hover:text-navy-900'
                    }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-navy-500'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : item.badgeColor
                      }`}>
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* University Admin Hub Section */}
        {isAdmin && (
        <div>
          <div className="px-3 mb-2 text-[10px] font-bold text-navy-400 uppercase tracking-wider flex items-center justify-between">
            <span>Admin Center</span>
            <span className="text-[9px] bg-slate-100 text-navy-600 px-1 rounded font-normal">Staff</span>
          </div>
          <nav className="space-y-0.5">
            {adminNav.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === (PATH_MAP[item.id] || `/${item.id}`);
              return (
                <button
                  key={item.id}
                  onClick={() => go(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all ${isActive
                      ? 'bg-navy-900 text-white font-semibold shadow-sm'
                      : 'text-navy-700 hover:bg-slate-100 hover:text-navy-900'
                    }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-navy-500'}`} />
                    <span>{item.label}</span>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
        )}
      </div>

      {/* Bottom Sticky Team Pulse Widget */}
      <div className="p-4 border-t border-slate-100 bg-slate-50/70">
        <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-subtle">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-navy-900 truncate">
              {workspace.teamName}
            </span>
            <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 px-1.5 py-0.5 rounded">
              94% Sync
            </span>
          </div>
          <p className="text-[11px] text-navy-500 mb-2 truncate">
            {workspace.projectTitle}
          </p>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mb-2">
            <div
              className="bg-purple-600 h-full rounded-full transition-all duration-500"
              style={{ width: `${workspace.progress}%` }}
            ></div>
          </div>
          <button
            onClick={() => go('workspace')}
            className="w-full text-center text-[11px] font-semibold text-purple-700 hover:text-purple-900 hover:underline"
          >
            Open Team Room →
          </button>
        </div>
      </div>
    </aside>
  );
}

