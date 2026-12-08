// src/lib/realDataStore.js
// Local-only preview store. It is used only when the build has no Supabase
// keys (npm run dev without env); the live site keeps everything in Supabase.

import { getInitialsAvatar } from './avatar';

const USERS_STORAGE_KEY = 'myt_real_users_v2';
const PROJECTS_STORAGE_KEY = 'myt_real_projects_v2';

export function getRealUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRealUser(userData) {
  try {
    const users = getRealUsers();
    const existingIndex = users.findIndex(u =>
      (userData.id && u.id === userData.id) ||
      (userData.email && u.email && u.email.toLowerCase() === userData.email.toLowerCase())
    );

    const newUser = {
      id: userData.id || `usr_${Date.now()}`,
      name: userData.name || (userData.email ? userData.email.split('@')[0] : 'Student'),
      email: userData.email,
      role: 'student',
      preferredRole: userData.preferredRole || 'Software Engineer',
      university: userData.university || 'University Member',
      major: userData.major || 'Computer Science',
      year: userData.year || "Senior (Class of '25)",
      status: 'Active',
      avatar: userData.avatar || getInitialsAvatar(userData.name || 'Student'),
      bio: userData.bio || 'New member on MeetYourTeam ready to collaborate.',
      hoursPerWeek: Number(userData.hoursPerWeek) || 15,
      workingPreference: userData.workingPreference || 'Hybrid (Sprints + Async)',
      availability: userData.availability || '10-15 hrs/week',
      location: userData.location || 'Remote',
      timezone: userData.timezone || 'UTC',
      matchPercentage: userData.matchPercentage || 90,
      links: userData.links || { github: '', linkedin: '', portfolio: '' },
      skills: Array.isArray(userData.skills) && userData.skills.length > 0
        ? userData.skills.map(s => typeof s === 'string' ? { name: s, level: 'Intermediate', category: 'Frontend', verified: false } : s)
        : [],
      interests: userData.interests || [],
      preferredRoles: userData.preferredRoles || [userData.preferredRole || 'Developer'],
      createdAt: userData.createdAt || new Date().toISOString()
    };

    if (existingIndex >= 0) {
      users[existingIndex] = { ...users[existingIndex], ...newUser };
    } else {
      users.push(newUser);
    }

    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
    return newUser;
  } catch (e) {
    console.error('Failed to save user:', e);
    return userData;
  }
}

export function getRealProjects() {
  try {
    const raw = localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveRealProject(projectData, creatorUser) {
  try {
    const projects = getRealProjects();
    const newProj = {
      id: projectData.id || `proj_${Date.now()}`,
      title: projectData.title,
      category: projectData.category || 'Software Project',
      type: projectData.type || 'Collaboration',
      status: 'Active Recruitment',
      summary: projectData.summary || 'New team project created by student.',
      teamLead: {
        name: creatorUser?.name || 'Lead Creator',
        avatar: creatorUser?.avatar || getInitialsAvatar(creatorUser?.name || 'Lead'),
        role: 'Project Lead'
      },
      membersCount: 1,
      maxMembers: Number(projectData.maxMembers) || 4,
      compatibilityScore: 95,
      deadline: projectData.deadline || 'Ongoing',
      urgency: projectData.urgency || 'Medium',
      lookingFor: projectData.lookingFor || ['Developers', 'Designers'],
      tags: projectData.tags || ['Web', 'Mobile'],
      milestones: [
        { name: 'Initial Project Kickoff', done: true },
        { name: 'Core Feature Implementation', done: false }
      ],
      members: [
        {
          id: creatorUser?.id || 'lead',
          name: creatorUser?.name || 'Lead',
          role: 'Project Lead',
          avatar: creatorUser?.avatar || getInitialsAvatar(creatorUser?.name || 'Lead')
        }
      ],
      createdAt: new Date().toISOString()
    };

    projects.unshift(newProj);
    localStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    return newProj;
  } catch (e) {
    console.error('Failed to save project:', e);
    return projectData;
  }
}
