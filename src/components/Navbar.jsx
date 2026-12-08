
import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';

import {
  Users,
  Search,
  Bell,
  ChevronDown,
  User,
  Settings,
  Layers,
  LogOut,
  ShieldCheck,
  Compass,
  Briefcase,
  Menu,
  X
} from 'lucide-react';

import { getInitialsAvatar } from '../lib/avatar';

export default function Navbar({ onMenuClick }) {
  const {
    navigateTo,
    userRole,
    setUserRole,
    isAdmin,
    user,
    signOut,
    unreadNotifCount,
    notifications,
    markAllNotificationsAsRead,
    handleInviteAction,
    students,
    projects
  } = useApp();

  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target)
      ) {
        setIsSearchOpen(false);
      }

      if (
        notifRef.current &&
        !notifRef.current.contains(event.target)
      ) {
        setIsNotifOpen(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setIsProfileOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Search Students (crash-proof)
  const q = searchQuery.trim().toLowerCase();
  const filteredStudents = q
    ? (students || []).filter(s => {
      const sName = (s.name || '').toLowerCase();
      const sRole = (s.preferredRole || s.role || '').toLowerCase();
      const sSkills = (s.skills || []).map(sk => typeof sk === 'string' ? sk.toLowerCase() : (sk?.name || '').toLowerCase());
      return sName.includes(q) || sRole.includes(q) || sSkills.some(sk => sk.includes(q));
    }).slice(0, 3)
    : [];

  // Search Projects (crash-proof)
  const filteredProjects = q
    ? (projects || []).filter(p => {
      const pTitle = (p.title || '').toLowerCase();
      const pCat = (p.category || '').toLowerCase();
      const pTags = (p.tags || []).map(t => String(t).toLowerCase());
      return pTitle.includes(q) || pCat.includes(q) || pTags.some(t => t.includes(q));
    }).slice(0, 3)
    : [];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">

        {/* Logo & Brand */}
        <div className="flex items-center gap-2 sm:gap-8 min-w-0">

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation menu"
            className="lg:hidden shrink-0 p-2 -ml-1 rounded-xl text-navy-700 hover:bg-slate-100 transition-colors"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div
            onClick={() => navigateTo('landing')}
            className="flex items-center gap-2.5 cursor-pointer group select-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-navy-900 to-purple-700 flex items-center justify-center text-white shadow-md shadow-purple-600/20 group-hover:scale-105 transition-transform">
              <Users className="w-5 h-5 text-white" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-navy-900 whitespace-nowrap">
                  MeetYour<span className="text-purple-600">Team</span>
                </span>

                <span className="hidden sm:inline bg-purple-100 text-purple-700 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase tracking-wider">
                  SaaS
                </span>
              </div>

              <p className="text-[10px] text-navy-400 font-medium hidden sm:block">
                Build the right team.
              </p>
            </div>
          </div>

          {/* Header Navigation */}
          <nav className="hidden md:flex items-center gap-1">

            <button
              onClick={() => navigateTo('explore_projects')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/projects'
                ? 'bg-purple-50 text-purple-700'
                : 'text-navy-600 hover:text-navy-900 hover:bg-slate-100'
                }`}
            >
              <Compass className="w-3.5 h-3.5" />
              Explore Projects
            </button>

            <button
              onClick={() => navigateTo('matching_results')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/teammates/matches'
                ? 'bg-purple-50 text-purple-700'
                : 'text-navy-600 hover:text-navy-900 hover:bg-slate-100'
                }`}
            >
              <Users className="w-3.5 h-3.5" />
              Find Teammates
            </button>

            <button
              onClick={() => navigateTo('workspace')}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${location.pathname === '/teams/workspace'
                ? 'bg-purple-50 text-purple-700'
                : 'text-navy-600 hover:text-navy-900 hover:bg-slate-100'
                }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              Workspace
            </button>

          </nav>
        </div>

        {/* Center: Search Bar */}
        <div
          ref={searchRef}
          className="relative flex-1 max-w-md hidden lg:block"
        >
          <div className="relative">

            <Search className="w-4 h-4 text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2" />

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setIsSearchOpen(true);
              }}
              onFocus={() => setIsSearchOpen(true)}
              placeholder="Search skills, teammates, projects (e.g. React, Python)..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 placeholder-navy-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
            />

            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Autocomplete Dropdown */}
          {isSearchOpen && searchQuery.trim() && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl border border-slate-200 shadow-dropdown overflow-hidden z-50">

              {/* Matching Students */}
              <div className="p-2 border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-navy-400">
                Matching Students
              </div>

              {filteredStudents.length > 0 ? (
                filteredStudents.map(student => (
                  <div
                    key={student.id}
                    onClick={() => {
                      navigateTo('matching_results');
                      setIsSearchOpen(false);
                    }}
                    className="p-2.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div className="flex items-center gap-2.5">

                      <img
                        src={student.avatar}
                        alt=""
                        className="w-7 h-7 rounded-full object-cover"
                      />

                      <div>
                        <div className="text-xs font-semibold text-navy-900">
                          {student.name}
                        </div>

                        <div className="text-[11px] text-purple-700">
                          {student.preferredRole}
                        </div>
                      </div>
                    </div>

                    <span className="text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                      {student.matchPercentage}% match
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-3 text-xs text-navy-400">
                  No students matching "{searchQuery}"
                </div>
              )}

              {/* Matching Projects */}
              <div className="p-2 border-b border-t border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-navy-400">
                Matching Projects
              </div>

              {filteredProjects.length > 0 ? (
                filteredProjects.map(proj => (
                  <div
                    key={proj.id}
                    onClick={() => {
                      navigateTo('project_details', {
                        projectId: proj.id
                      });

                      setIsSearchOpen(false);
                    }}
                    className="p-2.5 hover:bg-slate-50 cursor-pointer flex items-center justify-between transition-colors"
                  >
                    <div>
                      <div className="text-xs font-semibold text-navy-900">
                        {proj.title}
                      </div>

                      <div className="text-[11px] text-navy-500">
                        {proj.category}
                      </div>
                    </div>

                    <span className="text-xs font-semibold text-navy-700">
                      {proj.membersCount}/{proj.maxMembers} spots
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-3 text-xs text-navy-400">
                  No projects matching "{searchQuery}"
                </div>
              )}

            </div>
          )}
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">

          {/* Role Switcher (admins only) */}
          {isAdmin && (<button
            onClick={() => {
              const nextRole =
                userRole === 'student' ? 'admin' : 'student';

              setUserRole(nextRole);

              if (nextRole === 'admin') {
                navigateTo('admin_overview');
              } else {
                navigateTo('dashboard');
              }
            }}
            className={`hidden md:flex px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all items-center gap-1.5 ${userRole === 'admin'
              ? 'bg-navy-900 text-white border-navy-900 shadow-sm'
              : 'bg-purple-50 text-purple-700 border-purple-200 hover:bg-purple-100'
              }`}
            title="Toggle between Student SaaS View and University Admin Dashboard"
          >
            <ShieldCheck className="w-3.5 h-3.5" />

            <span className="hidden sm:inline">Role:</span>

            <span className="capitalize">
              {userRole} View
            </span>
          </button>)}

          {/* Notifications */}
          <div ref={notifRef} className="relative">

            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="relative p-2 rounded-xl text-navy-600 hover:text-navy-900 hover:bg-slate-100 transition-colors focus:outline-none"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />

              {unreadNotifCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-purple-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown */}
            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-1.5rem)] sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-dropdown overflow-hidden z-50 animate-fade-in">

                <div className="p-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">

                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-sm text-navy-900">
                      Notifications
                    </h4>

                    {unreadNotifCount > 0 && (
                      <span className="text-[11px] font-semibold bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full">
                        {unreadNotifCount} new
                      </span>
                    )}
                  </div>

                  <button
                    onClick={markAllNotificationsAsRead}
                    className="text-xs font-medium text-purple-700 hover:text-purple-900"
                  >
                    Mark read
                  </button>

                </div>

                <div className="divide-y divide-slate-100 max-h-[380px] overflow-y-auto">

                  {notifications.map((notif) => (
                    <div
                      key={notif.id}
                      className={`p-3.5 hover:bg-slate-50 transition-colors flex gap-3 ${!notif.read ? 'bg-purple-50/40' : ''
                        }`}
                    >
                      {notif.avatar ? (
                        <img
                          src={notif.avatar}
                          alt=""
                          className="w-9 h-9 rounded-full object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0 font-bold text-xs">
                          MYT
                        </div>
                      )}

                      <div className="flex-1">

                        <div className="flex items-center justify-between">
                          <p className="text-xs font-bold text-navy-900">
                            {notif.title}
                          </p>

                          <span className="text-[10px] text-navy-400">
                            {notif.time}
                          </span>
                        </div>

                        <p className="text-xs text-navy-600 mt-0.5 leading-relaxed">
                          {notif.description}
                        </p>

                        {/* Interactive Invite Buttons */}
                        {notif.actions && (
                          <div className="flex items-center gap-2 mt-2.5">

                            <button
                              onClick={() =>
                                handleInviteAction(notif.id, 'accept')
                              }
                              className="px-2.5 py-1 text-xs font-semibold bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                            >
                              Accept & Join
                            </button>

                            <button
                              onClick={() =>
                                handleInviteAction(notif.id, 'decline')
                              }
                              className="px-2.5 py-1 text-xs font-semibold bg-slate-100 text-navy-600 rounded-md hover:bg-slate-200 transition-colors"
                            >
                              Decline
                            </button>

                          </div>
                        )}

                      </div>
                    </div>
                  ))}

                  {notifications.length === 0 && (
                    <div className="p-6 text-center text-xs text-navy-400">
                      No notifications yet.
                    </div>
                  )}

                </div>

                <div className="p-2.5 bg-slate-50 border-t border-slate-100 text-center">
                  <button
                    onClick={() => {
                      navigateTo('notifications');
                      setIsNotifOpen(false);
                    }}
                    className="text-xs font-semibold text-purple-700 hover:text-purple-900"
                  >
                    View All Notifications
                  </button>
                </div>

              </div>
            )}
          </div>

          {/* User Profile */}
          <div ref={profileRef} className="relative">

            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 transition-colors focus:outline-none"
            >
              <img
                src={user.avatar || getInitialsAvatar(user.name)}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-purple-500/20"
              />

              <div className="text-left hidden xl:block">
                <div className="text-xs font-semibold text-navy-900 leading-tight">
                  {user.name}
                </div>

                <div className="text-[10px] text-purple-700 font-medium leading-tight">
                  {user.university || user.role || 'Member'}
                </div>
              </div>

              <ChevronDown className="w-3.5 h-3.5 text-navy-400" />
            </button>

            {/* Profile Dropdown */}
            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl border border-slate-200 shadow-dropdown overflow-hidden z-50 animate-fade-in py-1">

                <div className="px-4 py-2.5 border-b border-slate-100">
                  <div className="text-xs font-bold text-navy-900">
                    {user.name}
                  </div>

                  <div className="text-[11px] text-navy-500 truncate">
                    {user.email}
                  </div>
                </div>

                {/* Student Profile */}
                <button
                  onClick={() => {
                    navigateTo('profile');
                    setIsProfileOpen(false);
                  }}
                  className="w-full px-4 py-2 text-xs font-medium text-navy-700 hover:bg-slate-50 flex items-center gap-2.5 text-left"
                >
                  <User className="w-4 h-4 text-navy-400" />
                  Student Profile
                </button>

                {/* Skills */}
                <button
                  onClick={() => {
                    navigateTo('skills');
                    setIsProfileOpen(false);
                  }}
                  className="w-full px-4 py-2 text-xs font-medium text-navy-700 hover:bg-slate-50 flex items-center gap-2.5 text-left"
                >
                  <Layers className="w-4 h-4 text-navy-400" />
                  Skills & Endorsements
                </button>

                {/* Settings */}
                <button
                  onClick={() => {
                    navigateTo('settings');
                    setIsProfileOpen(false);
                  }}
                  className="w-full px-4 py-2 text-xs font-medium text-navy-700 hover:bg-slate-50 flex items-center gap-2.5 text-left"
                >
                  <Settings className="w-4 h-4 text-navy-400" />
                  Preferences & Settings
                </button>

                <div className="border-t border-slate-100 my-1"></div>

                {/* Sign Out */}
                <button
                  onClick={async () => {
                    if (signOut) {
                      await signOut();
                    }

                    navigateTo('login');
                    setIsProfileOpen(false);
                  }}
                  className="w-full px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 flex items-center gap-2.5 text-left"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  Sign Out
                </button>

              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
}
