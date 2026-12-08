// src/context/AppContext.jsx
// Central app state — Supabase-backed when configured, local fallback otherwise.

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useProjects } from '../hooks/useProjects';
import { useNotifications } from '../hooks/useNotifications';
import {
  COMPATIBILITY_DATA,
  WORKSPACE_DATA,
  ADMIN_DATA,
  CURRENT_USER,
} from '../data/mockData';
import { rankStudents } from '../lib/matchingAlgorithm';
import { getRealUsers, saveRealProject } from '../lib/realDataStore';
import { getInitialsAvatar } from '../lib/avatar';
import {
  dbEnabled, fetchDirectory, fetchAdminDirectory, mapProjectRow, ensureWorkspace,
  fetchBoard, moveBoardTask, addBoardTask,
} from '../lib/db';

const AppContext = createContext();

export function AppProvider({ children }) {
  const navigate = useNavigate();

  // ── Real Auth ─────────────────────────────────────────────
  const {
    session, profile, loading, isAuthenticated, isAdmin,
    signUp, signIn, requestPasswordReset, signOut, updateProfile,
    isSupabaseConfigured
  } = useAuth();

  const live = dbEnabled();
  const userId = session?.user?.id;

  // ── Real Projects ─────────────────────────────────────────
  const {
    projects: dbProjects, loading: projLoading, createProject: createProjectDB,
    sendInvitation: sendInvitationDB, refetch: refetchProjects
  } = useProjects();

  // ── Real Notifications ────────────────────────────────────
  const {
    notifications, unreadCount: unreadNotifCount,
    markAllRead: markAllNotificationsAsRead,
    handleInviteAction
  } = useNotifications(userId);

  // ── Member directory ──────────────────────────────────────
  const [directory, setDirectory] = useState(() => (live ? [] : getRealUsers()));

  const loadDirectory = useCallback(async () => {
    if (!live) { setDirectory(getRealUsers()); return; }
    const users = await fetchDirectory();
    setDirectory(users);
  }, [live]);

  useEffect(() => { loadDirectory(); }, [loadDirectory, isAuthenticated]);

  // ── Sprint board (persisted in Supabase) ──────────────────
  const [teamId, setTeamId] = useState(null);
  const [board, setBoard] = useState([]);

  const loadBoard = useCallback(async () => {
    if (!live || !userId) { setBoard([]); return; }
    const id = await ensureWorkspace();
    if (!id) { setBoard([]); return; }
    setTeamId(id);
    setBoard(await fetchBoard(id));
  }, [live, userId]);

  useEffect(() => { loadBoard(); }, [loadBoard]);

  // ── UI State ──────────────────────────────────────────────
  const [realProjects, setRealProjects] = useState([]);
  const [workspace, setWorkspace] = useState(WORKSPACE_DATA);
  const [invitedStudents, setInvitedStudents] = useState([]);
  const [toast, setToast] = useState(null);
  const [activeModal, setActiveModal] = useState(null);
  const [modalData, setModalData] = useState(null);

  // Projects: database rows when live, locally saved ones otherwise.
  const projects = live
    ? dbProjects.map(mapProjectRow)
    : (realProjects.length > 0 ? realProjects : []);

  // Board columns: database when live and loaded, demo columns otherwise.
  const kanbanColumns = board.length > 0 ? board : WORKSPACE_DATA.kanbanColumns;
  const liveWorkspace = { ...workspace, kanbanColumns };

  // ── Computed ──────────────────────────────────────────────
  const user = {
    ...CURRENT_USER,
    ...(profile || {}),
    name: profile?.name || session?.user?.user_metadata?.full_name || (session?.user?.email ? session.user.email.split('@')[0] : CURRENT_USER.name),
    email: profile?.email || session?.user?.email || CURRENT_USER.email,
    avatar: profile?.avatar || getInitialsAvatar(profile?.name || session?.user?.user_metadata?.full_name || 'User'),
    role: profile?.role || (isAdmin ? 'admin' : CURRENT_USER.role),
    university: profile?.university || CURRENT_USER.university,
    major: profile?.major || CURRENT_USER.major,
    year: profile?.year || CURRENT_USER.year,
    bio: profile?.bio || CURRENT_USER.bio,
    hoursPerWeek: profile?.hoursPerWeek || CURRENT_USER.hoursPerWeek,
    workingPreference: profile?.workingPreference || CURRENT_USER.workingPreference,
    links: {
      ...CURRENT_USER.links,
      ...(profile?.links || {})
    },
    skills: Array.isArray(profile?.skills) && profile.skills.length > 0
      ? profile.skills.map(s => typeof s === 'string' ? { name: s, level: 'Intermediate', category: 'Frontend', verified: false } : s)
      : CURRENT_USER.skills,
    interests: Array.isArray(profile?.interests) && profile.interests.length > 0
      ? profile.interests
      : CURRENT_USER.interests,
    preferredRoles: Array.isArray(profile?.preferredRoles) && profile.preferredRoles.length > 0
      ? profile.preferredRoles
      : CURRENT_USER.preferredRoles,
  };

  // Real directory of students (excluding self)
  const studentsList = directory.filter(u => u.id !== user.id);
  const rankedStudents = rankStudents(user, studentsList.length > 0 ? studentsList : directory);

  // Account emails are only readable by admins, through the admin_directory view.
  const [adminEmails, setAdminEmails] = useState({});
  useEffect(() => {
    let active = true;
    if (!isAdmin || !live) { setAdminEmails({}); return () => { active = false; }; }
    fetchAdminDirectory().then(rows => {
      if (active) setAdminEmails(Object.fromEntries(rows.map(r => [r.id, r.email])));
    });
    return () => { active = false; };
  }, [isAdmin, live]);

  // Dynamic Admin Directory based on real registered users
  const adminData = {
    ...ADMIN_DATA,
    totalUsers: directory.length,
    users: directory.map(u => ({
      id: u.id,
      name: u.name,
      email: adminEmails[u.id] || '',
      university: u.university || 'Registered Campus Student',
      major: u.major || 'Computer Science',
      role: u.role === 'admin' ? 'System Administrator' : (u.preferredRole || 'Student Member'),
      status: u.status || 'Active',
      projectsCount: projects.filter(p => p.teamLead?.name === u.name).length,
      joinedDate: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Recently',
      avatar: u.avatar || getInitialsAvatar(u.name)
    }))
  };

  // ── Helpers ───────────────────────────────────────────────
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ── Navigation (React Router) ─────────────────────────────
  const navigateTo = (view, params = {}) => {
    const routes = {
      landing:          '/',
      login:            '/login',
      register:         '/register',
      dashboard:        '/dashboard',
      profile:          '/profile',
      skills:           '/skills',
      explore_projects: '/projects',
      create_project:   '/projects/new',
      project_details:  params.projectId ? `/projects/${params.projectId}` : '/projects',
      find_teammates:   '/teammates',
      matching_results: '/teammates/matches',
      compatibility:    '/teammates/compatibility',
      my_teams:         '/teams',
      workspace:        '/teams/workspace',
      kanban:           '/teams/kanban',
      notifications:    '/notifications',
      settings:         '/settings',
      admin_overview:   '/admin',
      admin_users:      '/admin/users',
      admin_projects:   '/admin/projects',
    };
    navigate(routes[view] || '/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ── Actions ───────────────────────────────────────────────
  const sendInvitation = async (student) => {
    if (invitedStudents.includes(student.id)) {
      showToast(`Already invited ${student.name}`, 'info');
      return;
    }
    setInvitedStudents(prev => [...prev, student.id]);
    showToast(`Invitation sent to ${student.name}!`, 'success');
    if (userId) {
      const { error } = await sendInvitationDB(userId, student.id, null);
      if (error) showToast(`Invitation could not be saved: ${error.message}`, 'info');
    }
  };

  const createProject = async (projectData) => {
    if (live && userId) {
      const { data, error } = await createProjectDB(projectData, userId);
      if (error) {
        showToast(`Project could not be saved: ${error.message}`, 'info');
        return;
      }
      await refetchProjects();
      showToast(`Project "${projectData.title}" published!`, 'success');
      navigateTo('project_details', { projectId: data.id });
      return;
    }

    const saved = saveRealProject(projectData, user);
    setRealProjects(prev => [saved, ...prev]);
    showToast(`Project "${projectData.title}" published!`, 'success');
    navigateTo('project_details', { projectId: saved.id });
  };

  // Kanban — optimistic UI, persisted to the user's team in Supabase
  const moveTask = (taskId, targetColumnId) => {
    setWorkspace(prev => {
      let movedTask = null;
      const updated = prev.kanbanColumns.map(col => {
        const found = col.tasks.find(t => t.id === taskId);
        if (found) { movedTask = { ...found }; return { ...col, tasks: col.tasks.filter(t => t.id !== taskId) }; }
        return col;
      });
      if (!movedTask) return prev;
      return {
        ...prev,
        kanbanColumns: updated.map(col =>
          col.id === targetColumnId ? { ...col, tasks: [...col.tasks, movedTask] } : col
        )
      };
    });

    if (live && teamId) {
      moveBoardTask(teamId, taskId, targetColumnId).then(({ error }) => {
        if (error) {
          showToast('Task move did not save. Reloading the board.', 'info');
          loadBoard();
        }
      });
    }
    showToast('Task moved!', 'info');
  };

  const addTask = async (columnId, taskData) => {
    const newTask = {
      id: `task_${Date.now()}`,
      title: taskData.title,
      tag: taskData.tag || 'Feature',
      priority: taskData.priority || 'Medium',
      assignee: taskData.assignee || user.name,
      avatar: user.avatar,
      comments: 0,
    };

    setWorkspace(prev => ({
      ...prev,
      kanbanColumns: prev.kanbanColumns.map(col =>
        col.id === columnId ? { ...col, tasks: [newTask, ...col.tasks] } : col
      )
    }));
    closeModal();

    if (live && teamId) {
      const { error } = await addBoardTask(teamId, columnId, taskData, userId);
      if (error) {
        showToast('Task did not save. Reloading the board.', 'info');
      } else {
        await loadBoard();
      }
    }
    showToast(`Task "${taskData.title}" created!`, 'success');
  };

  const openModal  = (type, data = null) => { setActiveModal(type); setModalData(data); };
  const closeModal = ()                   => { setActiveModal(null); setModalData(null); };

  const userRole = isAdmin ? 'admin' : 'student';

  return (
    <AppContext.Provider value={{
      // Auth
      session, user, loading, isAuthenticated, isAdmin, userRole,
      isSupabaseConfigured, signUp, signIn, requestPasswordReset, signOut, updateProfile,
      // Legacy compat
      setUserRole: () => {},
      setUser: updateProfile,
      // Data
      students: rankedStudents,
      projects,
      workspace: liveWorkspace,
      compatibilityData: COMPATIBILITY_DATA,
      notifications,
      unreadNotifCount,
      adminData,
      invitedStudents,
      // Actions
      sendInvitation,
      moveTask,
      addTask,
      createProject,
      markAllNotificationsAsRead,
      handleInviteAction,
      // Navigation
      navigateTo,
      currentView: '', // kept for legacy components that read it
      viewParams: {},
      // UI
      toast, showToast,
      activeModal, modalData, openModal, closeModal,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
}
