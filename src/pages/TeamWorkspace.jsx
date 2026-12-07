import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Briefcase, 
  Users, 
  KanbanSquare, 
  Calendar, 
  Megaphone, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Github, 
  MessageSquare, 
  Sparkles,
  ArrowRight,
  MoreVertical,
  PlusCircle,
  FolderGit2
} from 'lucide-react';
import SkillTag from '../components/SkillTag';
import { getInitialsAvatar } from '../lib/avatar';

export default function TeamWorkspace() {
  const { workspace, moveTask, openModal, showToast, navigateTo } = useApp();
  const [activeTab, setActiveTab] = useState('kanban'); // 'kanban', 'tasks', 'announcements', 'members'
  
  // Announcements local state for adding updates
  const [announcements, setAnnouncements] = useState(workspace.announcements);
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnContent, setNewAnnContent] = useState('');
  const [isPostingAnn, setIsPostingAnn] = useState(false);

  const handlePostAnnouncement = (e) => {
    e.preventDefault();
    if (!newAnnTitle.trim()) return;
    const newAnn = {
      id: `ann_${Date.now()}`,
      author: "Alex Rivera",
      date: "Just now",
      title: newAnnTitle.trim(),
      content: newAnnContent.trim()
    };
    setAnnouncements([newAnn, ...announcements]);
    setNewAnnTitle('');
    setNewAnnContent('');
    setIsPostingAnn(false);
    showToast('Team announcement broadcasted to all members!', 'success');
  };

  const teamMembers = [
    {
      id: "usr_01",
      name: "Alex Rivera",
      role: "Lead Full-Stack",
      avatar: getInitialsAvatar("Alex Rivera"),
      status: "Active Now",
      task: "Recharts focus session timer"
    },
    {
      id: "stu_1",
      name: "Elena Rostova",
      role: "UI/UX & Product Design",
      avatar: getInitialsAvatar("Elena Rostova"),
      status: "Active 10m ago",
      task: "Design System v2.1 in Figma"
    },
    {
      id: "stu_2",
      name: "Marcus Vance",
      role: "Backend Architect",
      avatar: getInitialsAvatar("Marcus Vance"),
      status: "Active 1h ago",
      task: "FastAPI vector search endpoints"
    }
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* 1. Header Banner with Project Progress */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full border border-purple-200 uppercase tracking-wider">
                {workspace.teamName}
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Sprint 3 Active
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 mb-2">
              {workspace.projectTitle}
            </h1>
            <p className="text-xs sm:text-sm text-navy-600 max-w-2xl leading-relaxed">
              {workspace.description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={() => navigateTo('compatibility')}
              className="px-3.5 py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 text-xs font-semibold rounded-xl border border-purple-200 transition-colors flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Synergy Health (94%)</span>
            </button>
            <button
              onClick={() => openModal('add_task', { columnId: 'todo' })}
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>New Task</span>
            </button>
          </div>
        </div>

        {/* Project Progress Metric Bar */}
        <div className="pt-6 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          <div className="md:col-span-2 bg-slate-50 p-4 rounded-xl border border-slate-100">
            <div className="flex justify-between items-center text-xs mb-1.5">
              <span className="font-bold text-navy-900">Overall Milestone Progress</span>
              <span className="font-extrabold text-purple-700">{workspace.progress}% Complete</span>
            </div>
            <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
              <div
                className="bg-purple-600 h-full rounded-full transition-all duration-700"
                style={{ width: `${workspace.progress}%` }}
              ></div>
            </div>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex items-center gap-3">
            <Calendar className="w-5 h-5 text-purple-600 shrink-0" />
            <div>
              <div className="text-[10px] font-bold text-navy-400 uppercase tracking-wider">Next Deadline</div>
              <div className="text-xs font-bold text-navy-900">Nov 12 (Mid-Term Defense)</div>
            </div>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 flex items-center gap-3">
            <Github className="w-5 h-5 text-navy-700 shrink-0" />
            <div>
              <div className="text-[10px] font-bold text-navy-400 uppercase tracking-wider">GitHub Repo</div>
              <div className="text-xs font-bold text-purple-700 truncate cursor-pointer hover:underline">
                neuropulse-ai/main
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Team Members Status Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-card">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <h3 className="text-xs font-bold text-navy-900 uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-purple-600" />
            <span>Active Team Members ({teamMembers.length} / 4 Roster)</span>
          </h3>
          <button
            onClick={() => navigateTo('matching_results')}
            className="text-xs font-semibold text-purple-700 hover:text-purple-900"
          >
            + Recruit 4th Member (AI Matches)
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {teamMembers.map((member) => (
            <div key={member.id} className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center gap-3">
              <div className="relative">
                <img
                  src={member.avatar}
                  alt={member.name}
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-purple-200"
                />
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold text-navy-900 truncate">{member.name}</div>
                <div className="text-[11px] text-purple-700 font-medium truncate">{member.role}</div>
                <div className="text-[10px] text-navy-400 truncate mt-0.5">Task: {member.task}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Sub-Tab Switcher: Kanban Board / Tasks List / Announcements / Deadlines */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('kanban')}
          className={`px-3 sm:px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'kanban'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-navy-600 hover:bg-slate-100'
          }`}
        >
          <KanbanSquare className="w-3.5 h-3.5" />
          <span>Interactive Kanban</span>
        </button>

        <button
          onClick={() => setActiveTab('announcements')}
          className={`px-3 sm:px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'announcements'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-navy-600 hover:bg-slate-100'
          }`}
        >
          <Megaphone className="w-3.5 h-3.5" />
          <span>Announcements ({announcements.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('deadlines')}
          className={`px-3 sm:px-4 py-2 text-xs font-semibold rounded-xl transition-all flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'deadlines'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-navy-600 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Upcoming Deadlines ({workspace.deadlines.length})</span>
        </button>
      </div>

      {/* TAB 1: INTERACTIVE KANBAN BOARD */}
      {activeTab === 'kanban' && (
        <div className="space-y-4">
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-xs text-navy-500">
              Interactive task movement: Use the quick move buttons on each card to transition states.
            </span>
            <button
              onClick={() => openModal('add_task', { columnId: 'todo' })}
              className="text-xs font-semibold text-purple-700 hover:text-purple-900 flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Task</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3.5 overflow-x-auto pb-4">
            {workspace.kanbanColumns.map((col) => (
              <div key={col.id} className="bg-slate-100/70 rounded-xl p-3 flex flex-col justify-between min-w-[210px]">
                <div>
                  {/* Column Header */}
                  <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-200">
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${col.color}`}>
                      {col.title}
                    </span>
                    <span className="text-xs font-bold text-navy-400">
                      {col.tasks.length}
                    </span>
                  </div>

                  {/* Task Cards */}
                  <div className="space-y-2.5">
                    {col.tasks.map((task) => (
                      <div
                        key={task.id}
                        className="bg-white p-3 rounded-lg border border-slate-200 shadow-subtle hover:shadow-card transition-all"
                      >
                        <div className="flex items-start justify-between gap-1 mb-1.5">
                          <span className="text-[10px] font-semibold bg-purple-50 text-purple-700 px-1.5 py-0.5 rounded">
                            {task.tag}
                          </span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                            task.priority === 'Urgent' ? 'bg-rose-50 text-rose-600' :
                            task.priority === 'High' ? 'bg-amber-50 text-amber-600' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {task.priority}
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-navy-900 leading-snug mb-2.5">
                          {task.title}
                        </h4>

                        <div className="flex items-center justify-between text-[11px] text-navy-400 pt-1 border-t border-slate-100">
                          <div className="flex items-center gap-1.5">
                            <img src={task.avatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                            <span className="text-navy-700 font-medium truncate max-w-[80px]">
                              {task.assignee.split(' ')[0]}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageSquare className="w-3 h-3 text-navy-400" />
                            <span>{task.comments}</span>
                          </div>
                        </div>

                        {/* Quick State Mover */}
                        <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center justify-between">
                          <span className="text-[10px] text-navy-400">Move:</span>
                          <div className="flex gap-1">
                            {col.id !== 'backlog' && (
                              <button
                                onClick={() => moveTask(task.id, 'backlog')}
                                className="px-1.5 py-0.5 text-[9px] bg-slate-100 hover:bg-slate-200 rounded text-navy-600"
                                title="Move to Backlog"
                              >
                                ← Back
                              </button>
                            )}
                            {col.id !== 'done' && (
                              <button
                                onClick={() => {
                                  const nextCol = col.id === 'backlog' ? 'todo' :
                                                   col.id === 'todo' ? 'inprogress' :
                                                   col.id === 'inprogress' ? 'review' : 'done';
                                  moveTask(task.id, nextCol);
                                }}
                                className="px-1.5 py-0.5 text-[9px] bg-purple-100 hover:bg-purple-200 rounded text-purple-700 font-bold"
                                title="Move forward"
                              >
                                Next →
                              </button>
                            )}
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => openModal('add_task', { columnId: col.id })}
                  className="mt-3 w-full py-1.5 text-xs text-navy-500 hover:text-purple-700 hover:bg-white rounded-lg border border-dashed border-slate-300 transition-colors flex items-center justify-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: ANNOUNCEMENTS */}
      {activeTab === 'announcements' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
              Team Announcements & Broadcasts
            </h3>
            <button
              onClick={() => setIsPostingAnn(!isPostingAnn)}
              className="px-3.5 py-1.5 bg-purple-600 text-white text-xs font-semibold rounded-xl hover:bg-purple-700 transition-colors flex items-center gap-1.5"
            >
              <Megaphone className="w-3.5 h-3.5" />
              <span>{isPostingAnn ? 'Cancel' : 'Broadcast Announcement'}</span>
            </button>
          </div>

          {isPostingAnn && (
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-card animate-fade-in">
              <form onSubmit={handlePostAnnouncement} className="space-y-3">
                <input
                  type="text"
                  required
                  value={newAnnTitle}
                  onChange={(e) => setNewAnnTitle(e.target.value)}
                  placeholder="Announcement Subject / Title..."
                  className="w-full text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                />
                <textarea
                  required
                  rows={3}
                  value={newAnnContent}
                  onChange={(e) => setNewAnnContent(e.target.value)}
                  placeholder="Details for all team members..."
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                ></textarea>
                <div className="flex justify-end gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-purple-600 text-white text-xs font-semibold rounded-xl hover:bg-purple-700"
                  >
                    Post to Team Feed
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="space-y-3">
            {announcements.map((ann) => (
              <div key={ann.id} className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-card">
                <div className="flex items-center justify-between mb-1.5">
                  <h4 className="text-xs font-bold text-navy-900">{ann.title}</h4>
                  <span className="text-[11px] text-navy-400">{ann.date}</span>
                </div>
                <div className="text-[11px] font-medium text-purple-700 mb-2">
                  By {ann.author}
                </div>
                <p className="text-xs text-navy-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                  {ann.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: UPCOMING DEADLINES */}
      {activeTab === 'deadlines' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card space-y-4">
          <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-2">
            Upcoming Academic & Sprint Milestones
          </h3>

          <div className="space-y-3">
            {workspace.deadlines.map((dl, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center font-bold text-xs shrink-0">
                    {dl.daysLeft}d
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-navy-900">{dl.title}</h4>
                    <span className="text-[11px] text-navy-500">{dl.date} • {dl.type}</span>
                  </div>
                </div>

                <span className="text-xs font-bold text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                  Target Deliverable
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

