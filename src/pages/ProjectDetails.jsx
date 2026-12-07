import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { MOCK_PROJECTS } from '../data/mockData';
import { getInitialsAvatar } from '../lib/avatar';
import { 
  Users, 
  Calendar, 
  Clock, 
  MapPin, 
  Sparkles, 
  ArrowLeft, 
  Send, 
  CheckCircle2, 
  Flame, 
  Layers, 
  ExternalLink 
} from 'lucide-react';
import SkillTag from '../components/SkillTag';
import MatchScoreBadge from '../components/MatchScoreBadge';

export default function ProjectDetails() {
  const { viewParams, projects, navigateTo, openModal } = useApp();
  const { id } = useParams();
  const projectId = id || viewParams?.projectId || 'proj_1';
  const project = (projects || []).find(p => p.id === projectId) || projects?.[0] || MOCK_PROJECTS[0] || {};

  const [milestones, setMilestones] = useState(project.milestones || []);

  const toggleMilestone = (idx) => {
    setMilestones(prev => prev.map((m, i) => i === idx ? { ...m, done: !m.done } : m));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      
      {/* Back Link */}
      <button
        onClick={() => navigateTo('explore_projects')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-navy-600 hover:text-purple-700 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Explore Projects</span>
      </button>

      {/* Hero Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200 uppercase tracking-wider">
                {project.type}
              </span>
              <span className="text-[11px] font-semibold text-navy-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                {project.category}
              </span>
              {project.urgency === 'High' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                  <Flame className="w-3.5 h-3.5 fill-rose-500" />
                  Urgent Recruitment
                </span>
              )}
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
              {project.title}
            </h1>
            <p className="text-xs sm:text-sm text-navy-600 max-w-2xl leading-relaxed">
              {project.summary}
            </p>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
            <MatchScoreBadge score={project.compatibilityScore} size="lg" />
            <button
              onClick={() => openModal('apply', project)}
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl shadow-md transition-colors flex items-center gap-2"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Apply to Join Team</span>
            </button>
          </div>
        </div>

        {/* Project Meta Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-navy-400 font-bold uppercase tracking-wider text-[10px] block mb-1">
              Current Roster
            </span>
            <div className="font-extrabold text-navy-900 text-sm">
              {project.membersCount} / {project.maxMembers} Members
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-navy-400 font-bold uppercase tracking-wider text-[10px] block mb-1">
              Milestone Deadline
            </span>
            <div className="font-extrabold text-navy-900 text-sm">
              {project.deadline}
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-navy-400 font-bold uppercase tracking-wider text-[10px] block mb-1">
              Team Lead
            </span>
            <div className="font-extrabold text-navy-900 text-sm truncate">
              {project?.teamLead?.name || (typeof project?.teamLead === 'string' ? project.teamLead : 'Team Lead')}
            </div>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
            <span className="text-navy-400 font-bold uppercase tracking-wider text-[10px] block mb-1">
              Recruitment Status
            </span>
            <div className="font-extrabold text-emerald-600 text-sm">
              {project.status}
            </div>
          </div>
        </div>
      </div>

      {/* Roster & Open Roles Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Open Roles & Milestones */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Open Roles Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-4 flex items-center justify-between">
              <span>Open Teammate Positions ({(project?.lookingFor || []).length})</span>
              <span className="text-xs font-normal text-purple-700">Immediate Need</span>
            </h3>

            {(project?.lookingFor || []).length > 0 ? (
              <div className="space-y-3">
                {(project?.lookingFor || []).map((role, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-purple-50/50 border border-purple-100 flex flex-col items-start gap-2.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-navy-900">{role}</div>
                      <div className="text-[11px] text-navy-500 mt-0.5">
                        Required commitment: 12-15 hours/week • Sprint sync on Saturdays
                      </div>
                    </div>
                    <button
                      onClick={() => openModal('apply', project)}
                      className="shrink-0 px-3.5 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-lg shadow-xs transition-colors"
                    >
                      Apply
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-xs text-navy-500 py-3">All positions are currently filled.</div>
            )}
          </div>

          {/* Project Milestones */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-4">
              Academic Roadmap & Milestones
            </h3>
            <div className="space-y-2.5">
              {milestones.map((m, idx) => (
                <div
                  key={idx}
                  onClick={() => toggleMilestone(idx)}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3 cursor-pointer hover:bg-slate-100 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={m.done}
                    onChange={() => {}}
                    className="w-4 h-4 text-purple-600 rounded border-slate-300"
                  />
                  <span className={`text-xs font-medium ${m.done ? 'line-through text-navy-400' : 'text-navy-900'}`}>
                    {m.name}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Tech Stack */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-3">
              Technologies & Tools Used
            </h3>
            <div className="flex flex-wrap gap-2">
              {project.tags.map((tag, idx) => (
                <SkillTag key={idx} name={tag} size="md" />
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Current Members Roster */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-4 flex items-center justify-between">
              <span>Active Team Roster</span>
              <span className="text-xs font-normal text-navy-400">{project.members?.length || 0} Members</span>
            </h3>

            <div className="space-y-3">
              {(project.members || []).map((member, idx) => {
                const mAvatar = typeof member === 'string' ? member : (member?.avatar || getInitialsAvatar(member?.name || 'Member'));
                const mName = typeof member === 'string' ? `Collaborator ${idx + 1}` : (member?.name || 'Team Member');
                const mRole = typeof member === 'string' ? 'Active Member' : (member?.role || 'Contributor');
                const mId = typeof member === 'string' ? idx : (member?.id || idx);

                return (
                  <div key={mId} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <img
                      src={mAvatar}
                      alt={mName}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-purple-100"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-bold text-navy-900 truncate">{mName}</div>
                      <div className="text-[11px] text-purple-700 font-medium truncate">{mRole}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 pt-4 border-t border-slate-100">
              <button
                onClick={() => navigateTo('compatibility')}
                className="w-full py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold rounded-xl border border-purple-200 transition-colors"
              >
                Inspect Team Synergy Radar →
              </button>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-6 rounded-2xl">
            <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider mb-2">
              Collaborative Workspace
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Accepted members receive instant access to this project's Kanban boards, shared resources, and live announcements.
            </p>
            <button
              onClick={() => navigateTo('workspace')}
              className="w-full py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl"
            >
              Open Team Workspace
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}

