import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  User, 
  MapPin, 
  GraduationCap, 
  Clock, 
  Mail, 
  Github, 
  Linkedin, 
  Globe, 
  Edit3, 
  CheckCircle2, 
  Sparkles,
  Layers,
  HeartHandshake,
  Calendar,
  Save
} from 'lucide-react';
import SkillTag from '../components/SkillTag';
import { getInitialsAvatar } from '../lib/avatar';

export default function StudentProfile() {
  const { user, setUser, showToast, navigateTo } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [bio, setBio] = useState(user?.bio || 'Passionate student collaborator.');
  const [hours, setHours] = useState(user?.hoursPerWeek || 15);
  const [workingPref, setWorkingPref] = useState(user?.workingPreference || 'Hybrid (Sprints + Async)');

  const links = user?.links || {
    github: 'github.com',
    linkedin: 'linkedin.com',
    portfolio: 'portfolio.dev'
  };
  const userSkills = user?.skills || [];
  const userInterests = user?.interests || ['Web Development', 'AI & Cloud'];
  const userPrefRoles = user?.preferredRoles || [user?.role || user?.preferredRole || 'Software Engineer'];

  const handleSave = (e) => {
    e.preventDefault();
    setUser({
      ...user,
      bio,
      hoursPerWeek: Number(hours),
      workingPreference: workingPref
    });
    setIsEditing(false);
    showToast('Profile information updated successfully!', 'success');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Cover Banner & Main Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        <div className="h-40 bg-gradient-to-r from-navy-900 via-purple-900 to-indigo-900 relative p-6 flex justify-end items-start">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-3.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-semibold backdrop-blur-md border border-white/20 transition-all flex items-center gap-1.5"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
        </div>

        <div className="px-6 pb-6 pt-0 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-14 mb-4">
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-end sm:gap-4">
              <img
                src={user.avatar || getInitialsAvatar(user.name)}
                alt={user.name}
                className="w-28 h-28 rounded-2xl object-cover border-4 border-white shadow-elevated"
              />
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-navy-900">{user.name}</h1>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                    <Sparkles className="w-3 h-3" />
                    Verified Student
                  </span>
                </div>
                <p className="text-sm font-semibold text-purple-700">{user.role}</p>
                <div className="flex flex-wrap items-center gap-3 text-xs text-navy-500 mt-1">
                  <span className="flex items-center gap-1">
                    <GraduationCap className="w-3.5 h-3.5 text-navy-400" />
                    {user.university} • {user.year}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-navy-400" />
                    {user.location}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => navigateTo('matching_results')}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors"
              >
                Find Teammates
              </button>
              <button 
                onClick={() => navigateTo('skills')}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-navy-700 text-xs font-semibold rounded-xl transition-colors"
              >
                Manage Skills
              </button>
            </div>
          </div>

          {/* Social Links Bar */}
          <div className="flex flex-wrap items-center gap-4 py-3 border-t border-slate-100 text-xs text-navy-600">
            <span className="flex items-center gap-1.5 hover:text-purple-700 cursor-pointer">
              <Mail className="w-3.5 h-3.5 text-navy-400" />
              {user.email}
            </span>
            <span className="flex items-center gap-1.5 hover:text-purple-700 cursor-pointer">
              <Github className="w-3.5 h-3.5 text-navy-400" />
              {links.github}
            </span>
            <span className="flex items-center gap-1.5 hover:text-purple-700 cursor-pointer">
              <Linkedin className="w-3.5 h-3.5 text-navy-400" />
              {links.linkedin}
            </span>
            <span className="flex items-center gap-1.5 hover:text-purple-700 cursor-pointer">
              <Globe className="w-3.5 h-3.5 text-navy-400" />
              {links.portfolio}
            </span>
          </div>
        </div>
      </div>

      {/* Profile Details & Working Preferences Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Bio, Skills & Project History */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Bio Card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-3">
              About & Experience
            </h3>
            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-3">
                <textarea
                  rows={4}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full text-xs p-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                ></textarea>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 text-white text-xs font-semibold rounded-xl hover:bg-purple-700 flex items-center gap-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  Save Changes
                </button>
              </form>
            ) : (
              <p className="text-xs text-navy-700 leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-100">
                {user.bio}
              </p>
            )}
          </div>

          {/* Technical Skills Showcase */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
                Technical Skills & Verified Badges
              </h3>
              <button
                onClick={() => navigateTo('skills')}
                className="text-xs font-semibold text-purple-700 hover:text-purple-900"
              >
                + Add / Manage
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {userSkills.map((skill, idx) => {
                const sName = typeof skill === 'string' ? skill : (skill?.name || '');
                const sLevel = typeof skill === 'object' ? skill?.level : null;
                const sCat = typeof skill === 'object' ? skill?.category : 'Frontend';
                const sVer = typeof skill === 'object' ? !!skill?.verified : false;
                return (
                  <SkillTag
                    key={idx}
                    name={sName}
                    level={sLevel}
                    category={sCat}
                    verified={sVer}
                    size="md"
                  />
                );
              })}
            </div>
          </div>

          {/* Project Interests */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-3">
              Domains of Interest
            </h3>
            <div className="flex flex-wrap gap-2">
              {userInterests.map((interest, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-navy-800 text-xs font-medium rounded-lg border border-slate-200 transition-colors"
                >
                  #{interest}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Right Col: Working Style & Availability */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-4">
              Working Preferences
            </h3>

            <div className="space-y-4 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-navy-400 font-bold uppercase tracking-wider block text-[10px] mb-1">
                  Weekly Commitment
                </span>
                <div className="flex items-center gap-2 text-navy-900 font-bold text-sm">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <span>{user.hoursPerWeek} Hours / Week</span>
                </div>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-navy-400 font-bold uppercase tracking-wider block text-[10px] mb-1">
                  Collaboration Mode
                </span>
                <p className="text-navy-800 font-medium">
                  {user.workingPreference}
                </p>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-navy-400 font-bold uppercase tracking-wider block text-[10px] mb-1">
                  Target Project Roles
                </span>
                <div className="space-y-1 mt-1">
                  {userPrefRoles.map((role, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 text-purple-700 font-semibold text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                      <span>{role}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Quick Academic Card */}
          <div className="bg-purple-50 p-6 rounded-2xl border border-purple-100">
            <h4 className="text-xs font-bold text-purple-900 uppercase tracking-wider mb-2">
              Stanford University Affiliation
            </h4>
            <p className="text-xs text-purple-700 leading-relaxed mb-3">
              Verified computer science senior. Eligible for senior capstone matching and inter-campus hackathon rosters.
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-purple-800 bg-white px-2.5 py-1 rounded-md border border-purple-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
              SSO & Email Verified
            </span>
          </div>
        </div>

      </div>
    </div>
  );
}

