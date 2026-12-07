import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Send, Sparkles, Clock, MapPin, CheckCircle2, Star, Calendar, Plus } from 'lucide-react';
import SkillTag from './SkillTag';

export default function Modal() {
  const { activeModal, modalData, closeModal, sendInvitation, invitedStudents, addTask, showToast } = useApp();

  if (!activeModal) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-navy-950/60 backdrop-blur-xs flex items-start sm:items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-dropdown transform transition-all my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {activeModal === 'profile' && modalData && (
          <ProfileModalContent student={modalData} onClose={closeModal} onInvite={sendInvitation} isInvited={invitedStudents.includes(modalData.id)} />
        )}
        {activeModal === 'apply' && modalData && (
          <ApplyModalContent project={modalData} onClose={closeModal} showToast={showToast} />
        )}
        {activeModal === 'add_task' && (
          <AddTaskModalContent columnId={modalData?.columnId || 'todo'} onClose={closeModal} onAdd={addTask} />
        )}
      </div>
    </div>
  );
}

function ProfileModalContent({ student, onClose, onInvite, isInvited }) {
  return (
    <div>
      {/* Header Banner */}
      <div className="h-28 bg-gradient-to-r from-navy-900 via-purple-900 to-purple-800 relative p-6 flex justify-between items-start">
        <span className="text-xs font-bold text-white/90 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-purple-300" />
          {student.matchPercentage}% Compatibility Match
        </span>
        <button 
          onClick={onClose}
          className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Avatar & Main Info */}
      <div className="px-6 pb-6 pt-0 relative">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-4">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:gap-4">
            <img 
              src={student.avatar} 
              alt={student.name} 
              className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-card"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-navy-900">{student.name}</h2>
                {student.rating && (
                  <span className="inline-flex items-center text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                    <Star className="w-3 h-3 fill-amber-500 text-amber-500 mr-1" />
                    {student.rating} rating
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-purple-700">{student.preferredRole}</p>
              <p className="text-xs text-navy-500">{student.university} • {student.major}</p>
            </div>
          </div>

          <button
            onClick={() => {
              onInvite(student);
              onClose();
            }}
            disabled={isInvited}
            className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all shadow-sm ${
              isInvited
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-purple-600 text-white hover:bg-purple-700 active:scale-95'
            }`}
          >
            {isInvited ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Invitation Sent
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Invite to Team
              </>
            )}
          </button>
        </div>

        {/* Bio */}
        <div className="mb-5">
          <h4 className="text-xs font-bold text-navy-900 uppercase tracking-wider mb-1.5">Background & Bio</h4>
          <p className="text-xs text-navy-600 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-100">
            {student.bio}
          </p>
        </div>

        {/* Working Style & Synergy */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <div className="p-3 bg-purple-50/60 rounded-xl border border-purple-100 text-xs">
            <span className="font-bold text-purple-900 block mb-1">Synergy Factor</span>
            <p className="text-purple-700 text-xs">{student.synergyScore} fit with your active project needs.</p>
          </div>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
            <span className="font-bold text-navy-900 block mb-1">Weekly Availability</span>
            <p className="text-navy-600 text-xs flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-navy-400" />
              {student.availability} ({student.timezone})
            </p>
          </div>
        </div>

        {/* Detailed Skills */}
        <div className="mb-5">
          <h4 className="text-xs font-bold text-navy-900 uppercase tracking-wider mb-2">Technical & Soft Skills</h4>
          <div className="flex flex-wrap gap-2">
            {student.skills.map((skill, idx) => (
              <SkillTag key={idx} name={skill} size="md" verified={true} />
            ))}
          </div>
        </div>

        {/* Why this match works */}
        {student.strengths && (
          <div>
            <h4 className="text-xs font-bold text-navy-900 uppercase tracking-wider mb-2">Team Synergy Highlights</h4>
            <ul className="space-y-1.5">
              {student.strengths.map((str, idx) => (
                <li key={idx} className="flex items-center gap-2 text-xs text-navy-700">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{str}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

function ApplyModalContent({ project, onClose, showToast }) {
  const [role, setRole] = useState(project.lookingFor[0] || 'Full-Stack');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    showToast(`Application submitted to ${project.title}!`, 'success');
    onClose();
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <div>
          <h3 className="font-bold text-base text-navy-900">Apply to Join Project</h3>
          <p className="text-xs text-navy-500">{project.title}</p>
        </div>
        <button onClick={onClose} className="text-navy-400 hover:text-navy-700">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-navy-700 mb-1">Applying For Role</label>
          <select 
            value={role} 
            onChange={(e) => setRole(e.target.value)}
            className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          >
            {project.lookingFor.map((r, i) => (
              <option key={i} value={r}>{r}</option>
            ))}
            <option value="General Contributor">General Contributor</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-700 mb-1">Introduction & Why You Fit</label>
          <textarea
            required
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share your experience, skills, and weekly availability for this project..."
            className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          ></textarea>
        </div>

        <div className="p-3 bg-purple-50/70 rounded-xl border border-purple-100 text-xs text-purple-700">
          Your profile, verified skills, and compatibility score (<strong>{project.compatibilityScore}%</strong>) will be attached automatically.
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-navy-600 hover:bg-slate-100 rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold bg-purple-600 text-white hover:bg-purple-700 rounded-xl shadow-sm"
          >
            Submit Application
          </button>
        </div>
      </form>
    </div>
  );
}

function AddTaskModalContent({ columnId, onClose, onAdd }) {
  const [title, setTitle] = useState('');
  const [tag, setTag] = useState('Frontend');
  const [priority, setPriority] = useState('Medium');
  const [assignee, setAssignee] = useState('Alex Rivera');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAdd(columnId, { title, tag, priority, assignee });
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
        <h3 className="font-bold text-base text-navy-900">Create New Kanban Task</h3>
        <button onClick={onClose} className="text-navy-400 hover:text-navy-700">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-navy-700 mb-1">Task Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Design user questionnaire wireframe"
            className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-navy-700 mb-1">Tag / Category</label>
            <select
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            >
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Design">Design</option>
              <option value="AI / ML">AI / ML</option>
              <option value="Database">Database</option>
              <option value="DevOps">DevOps</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-700 mb-1">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Urgent">Urgent</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-navy-700 mb-1">Assignee</label>
          <select
            value={assignee}
            onChange={(e) => setAssignee(e.target.value)}
            className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          >
            <option value="Alex Rivera">Alex Rivera (Lead)</option>
            <option value="Elena Rostova">Elena Rostova (UI/UX)</option>
            <option value="Marcus Vance">Marcus Vance (Backend)</option>
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-navy-600 hover:bg-slate-100 rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold bg-purple-600 text-white hover:bg-purple-700 rounded-xl shadow-sm"
          >
            Add Task
          </button>
        </div>
      </form>
    </div>
  );
}

