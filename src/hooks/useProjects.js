// src/hooks/useProjects.js
// Projects — Supabase when configured, mock data as fallback

import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { MOCK_PROJECTS } from '../data/mockData';

const PROJECT_SELECT = `
  *,
  team_lead:profiles(id, name, avatar_url, role),
  project_milestones(id, name, done, sort_order),
  teams(id, team_members(id))
`;

export function useProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading]   = useState(true);

  const fetchProjects = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setProjects(MOCK_PROJECTS);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('projects')
      .select(PROJECT_SELECT)
      .order('created_at', { ascending: false });

    if (!error && data) setProjects(data);
    setLoading(false);
  }, []);

  useEffect(() => { fetchProjects(); }, [fetchProjects]);

  const createProject = async (projectData, userId) => {
    if (!isSupabaseConfigured) {
      const newProj = {
        id: `proj_${Date.now()}`,
        ...projectData,
        status: 'Active Recruitment',
        membersCount: 1,
        compatibilityScore: 92,
        members: [],
      };
      setProjects(prev => [newProj, ...prev]);
      return { data: newProj, error: null };
    }

    const { data: proj, error } = await supabase
      .from('projects')
      .insert({
        title: projectData.title,
        summary: projectData.summary,
        category: projectData.category,
        type: projectData.type,
        status: 'Active Recruitment',
        urgency: projectData.urgency,
        max_members: Number(projectData.maxMembers) || 4,
        deadline: projectData.deadline,
        tags: projectData.tags || [],
        looking_for: projectData.lookingFor || [],
        team_lead_id: userId,
      })
      .select()
      .single();

    if (error) return { data: null, error };

    // Starter milestones for the new project
    await supabase.from('project_milestones').insert([
      { project_id: proj.id, name: 'Initial Project Kickoff', done: true,  sort_order: 0 },
      { project_id: proj.id, name: 'Core Feature Implementation', done: false, sort_order: 1 },
    ]);

    // The project's team, with the creator on it and a sprint board ready
    const { data: team, error: teamError } = await supabase
      .from('teams')
      .insert({ project_id: proj.id, name: projectData.title })
      .select()
      .single();

    if (team && !teamError) {
      await supabase.from('team_members').insert({ team_id: team.id, user_id: userId, role: 'Lead' });
      await supabase.from('kanban_columns').insert([
        { team_id: team.id, col_key: 'backlog',    title: 'Backlog',     color: 'bg-slate-100 text-slate-700',   sort_order: 0 },
        { team_id: team.id, col_key: 'todo',       title: 'To Do',       color: 'bg-blue-50 text-blue-700',      sort_order: 1 },
        { team_id: team.id, col_key: 'inprogress', title: 'In Progress', color: 'bg-amber-50 text-amber-700',    sort_order: 2 },
        { team_id: team.id, col_key: 'review',     title: 'In Review',   color: 'bg-purple-50 text-purple-700',  sort_order: 3 },
        { team_id: team.id, col_key: 'done',       title: 'Done',        color: 'bg-emerald-50 text-emerald-700', sort_order: 4 },
      ]);
    }

    await fetchProjects();
    return { data: proj, error: null };
  };

  const sendInvitation = async (fromUserId, toStudentId, projectId) => {
    if (!isSupabaseConfigured) return { error: null };
    const { error } = await supabase
      .from('invitations')
      .insert({ from_user: fromUserId, to_user: toStudentId, project_id: projectId || null });

    if (!error) {
      // Create notification for recipient
      await supabase.from('notifications').insert({
        user_id: toStudentId,
        type: 'invite',
        title: 'New Team Invitation',
        message: 'You have been invited to join a project team.',
      });
    }
    return { error };
  };

  return { projects, loading, createProject, sendInvitation, refetch: fetchProjects };
}
