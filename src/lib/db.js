// src/lib/db.js
// Supabase data access + mapping between database rows and the UI's shapes.

import { supabase, isSupabaseConfigured } from './supabase';
import { getInitialsAvatar } from './avatar';

export const dbEnabled = () => Boolean(isSupabaseConfigured && supabase);

const PROFILE_SELECT = `
  id, name, email, role, avatar_url, bio, university, major, year, location, timezone,
  hours_per_week, working_preference, github_url, linkedin_url, portfolio_url,
  interests, preferred_roles, match_rate, created_at,
  skills ( name, level, category, years, verified )
`;

export function mapProfileRow(row) {
  if (!row) return null;
  const name = row.name || (row.email ? row.email.split('@')[0] : 'Student');
  const skills = Array.isArray(row.skills)
    ? row.skills.map(s => ({
        name: s.name,
        level: s.level || 'Intermediate',
        category: s.category || 'Other',
        years: Number(s.years) || 0,
        verified: Boolean(s.verified),
      }))
    : [];
  return {
    id: row.id,
    name,
    email: row.email,
    role: row.role || 'student',
    preferredRole: (row.preferred_roles && row.preferred_roles[0]) || row.role || 'Software Engineer',
    university: row.university || 'University Member',
    major: row.major || 'Computer Science',
    year: row.year || '',
    status: 'Active',
    avatar: row.avatar_url || getInitialsAvatar(name),
    bio: row.bio || '',
    hoursPerWeek: row.hours_per_week ?? 10,
    workingPreference: row.working_preference || 'Hybrid (Sprints + Async)',
    availability: row.hours_per_week ? `${row.hours_per_week} hrs/week` : '10 hrs/week',
    timezone: row.timezone || 'UTC+2 (Cairo)',
    location: row.location || 'Remote',
    matchPercentage: Number(row.match_rate) || 90,
    links: {
      github: row.github_url || '',
      linkedin: row.linkedin_url || '',
      portfolio: row.portfolio_url || '',
    },
    skills,
    interests: row.interests || [],
    preferredRoles: row.preferred_roles || [],
    createdAt: row.created_at,
  };
}

// camelCase UI patch -> profiles columns. Unknown keys are ignored on purpose.
export function profilePatchToRow(patch = {}) {
  const row = {};
  const set = (key, value) => {
    if (value !== undefined) row[key] = value;
  };

  set('name', patch.name);
  set('bio', patch.bio);
  set('university', patch.university);
  set('major', patch.major);
  set('year', patch.year);
  set('location', patch.location);
  set('timezone', patch.timezone);
  set('working_preference', patch.workingPreference);
  if (patch.hoursPerWeek !== undefined) set('hours_per_week', Number(patch.hoursPerWeek) || 0);
  if (Array.isArray(patch.interests)) set('interests', patch.interests);
  if (Array.isArray(patch.preferredRoles)) set('preferred_roles', patch.preferredRoles);
  else if (typeof patch.preferredRole === 'string' && patch.preferredRole) set('preferred_roles', [patch.preferredRole]);
  if (patch.links && typeof patch.links === 'object') {
    set('github_url', patch.links.github);
    set('linkedin_url', patch.links.linkedin);
    set('portfolio_url', patch.links.portfolio);
  }
  if (patch.matchPercentage !== undefined) set('match_rate', String(patch.matchPercentage));
  // Avatar data URLs are generated per browser; they are not stored.
  return row;
}

export async function fetchProfile(userId) {
  if (!dbEnabled() || !userId) return null;
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_SELECT)
    .eq('id', userId)
    .maybeSingle();
  if (error || !data) return null;
  return mapProfileRow(data);
}

export async function fetchDirectory() {
  if (!dbEnabled()) return [];
  const { data, error } = await supabase
    .from('profiles')
    .select(PROFILE_SELECT)
    .order('created_at', { ascending: true });
  if (error || !data) return [];
  return data.map(mapProfileRow);
}

export async function saveProfile(userId, patch) {
  if (!dbEnabled() || !userId) return { error: null };
  const row = profilePatchToRow(patch);
  if (Object.keys(row).length > 0) {
    const { error } = await supabase.from('profiles').update(row).eq('id', userId);
    if (error) return { error };
  }

  // Skills live in their own table: mirror the array the UI holds.
  if (Array.isArray(patch.skills)) {
    const wanted = patch.skills
      .filter(s => s && s.name)
      .map(s => ({
        user_id: userId,
        name: String(s.name).trim(),
        level: s.level || 'Intermediate',
        category: s.category || 'Other',
        years: Number(s.years) || 0,
        verified: Boolean(s.verified),
      }));
    const { data: existing } = await supabase.from('skills').select('id, name').eq('user_id', userId);
    const existingNames = (existing || []).map(s => s.name);
    const wantedNames = wanted.map(s => s.name);
    const toDelete = (existing || []).filter(s => !wantedNames.includes(s.name)).map(s => s.id);
    if (toDelete.length > 0) await supabase.from('skills').delete().in('id', toDelete);
    const toInsert = wanted.filter(s => !existingNames.includes(s.name));
    if (toInsert.length > 0) await supabase.from('skills').insert(toInsert);
  }

  return { error: null };
}

export function mapProjectRow(row) {
  if (!row) return null;
  const lead = row.team_lead || {};
  const milestones = Array.isArray(row.project_milestones)
    ? [...row.project_milestones].sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
    : [];
  const teams = Array.isArray(row.teams) ? row.teams : [];
  const memberCount = teams.reduce((n, t) => n + (Array.isArray(t.team_members) ? t.team_members.length : 0), 0);
  return {
    id: row.id,
    title: row.title,
    summary: row.summary || '',
    category: row.category || 'Software Project',
    type: row.type || 'Collaboration',
    status: row.status || 'Active Recruitment',
    urgency: row.urgency || 'Medium',
    maxMembers: row.max_members || 4,
    deadline: row.deadline || 'Ongoing',
    tags: row.tags || [],
    lookingFor: row.looking_for || [],
    compatibilityScore: row.compatibility_score || 0,
    createdAt: row.created_at,
    teamLead: {
      name: lead.name || 'Project Lead',
      avatar: lead.avatar_url || getInitialsAvatar(lead.name || 'Lead'),
      role: lead.role === 'admin' ? 'Administrator' : 'Project Lead',
    },
    membersCount: memberCount + 1,
    members: lead.name
      ? [{ id: lead.id, name: lead.name, role: 'Project Lead', avatar: lead.avatar_url || getInitialsAvatar(lead.name) }]
      : [],
    milestones: milestones.map(m => ({ name: m.name, done: Boolean(m.done) })),
  };
}

export async function ensureWorkspace() {
  if (!dbEnabled()) return null;
  const { data, error } = await supabase.rpc('ensure_workspace');
  if (error) return null;
  return data || null;
}

export async function fetchBoard(teamId) {
  if (!dbEnabled() || !teamId) return [];
  const { data, error } = await supabase
    .from('kanban_columns')
    .select('id, col_key, title, color, sort_order, tasks ( id, title, tag, priority, comments, sort_order, assignee:profiles ( id, name, avatar_url ) )')
    .eq('team_id', teamId)
    .order('sort_order');
  if (error || !data) return [];
  return data.map(col => ({
    id: col.col_key,
    dbId: col.id,
    title: col.title,
    color: col.color || 'bg-slate-100 text-slate-700',
    tasks: [...(col.tasks || [])]
      .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
      .map(t => ({
        id: t.id,
        title: t.title,
        tag: t.tag || 'Feature',
        priority: t.priority || 'Medium',
        assignee: (t.assignee && t.assignee.name) || 'Unassigned',
        avatar: (t.assignee && t.assignee.avatar_url) || getInitialsAvatar((t.assignee && t.assignee.name) || 'Unassigned'),
        comments: t.comments || 0,
      })),
  }));
}

async function columnIdForKey(teamId, colKey) {
  const { data } = await supabase
    .from('kanban_columns')
    .select('id')
    .eq('team_id', teamId)
    .eq('col_key', colKey)
    .maybeSingle();
  return data ? data.id : null;
}

export async function moveBoardTask(teamId, taskId, targetKey) {
  if (!dbEnabled() || !teamId || !taskId) return { error: null };
  const columnId = await columnIdForKey(teamId, targetKey);
  if (!columnId) return { error: { message: 'column not found' } };
  const { error } = await supabase.from('tasks').update({ column_id: columnId }).eq('id', taskId);
  return { error };
}

export async function addBoardTask(teamId, colKey, taskData, userId) {
  if (!dbEnabled() || !teamId) return { error: null };
  const columnId = await columnIdForKey(teamId, colKey);
  if (!columnId) return { error: { message: 'column not found' } };
  const { error } = await supabase.from('tasks').insert({
    column_id: columnId,
    team_id: teamId,
    title: taskData.title,
    tag: taskData.tag || 'Feature',
    priority: taskData.priority || 'Medium',
    assignee_id: userId || null,
  });
  return { error };
}
