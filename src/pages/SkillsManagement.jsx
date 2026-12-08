import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Layers, 
  Plus, 
  CheckCircle2, 
  ShieldCheck, 
  Sparkles, 
  Filter, 
  Trash2, 
  Award, 
  BookOpen,
  ArrowRight
} from 'lucide-react';
import SkillTag from '../components/SkillTag';

export default function SkillsManagement() {
  const { user, setUser, showToast } = useApp();
  const [activeCategory, setActiveCategory] = useState('All');
  const [newSkillName, setNewSkillName] = useState('');
  const [newCategory, setNewCategory] = useState('Frontend');
  const [newLevel, setNewLevel] = useState('Intermediate');
  const [targetSkills, setTargetSkills] = useState([
    "GraphQL", "Rust", "LLM Fine-Tuning", "Kubernetes", "WebSockets"
  ]);
  const [newTargetSkill, setNewTargetSkill] = useState('');

  const categories = ['All', 'Frontend', 'Backend', 'Design', 'AI/ML', 'DevOps'];

  const rawSkills = Array.isArray(user?.skills) ? user.skills : [];
  const normalizedSkills = rawSkills.map(s => {
    if (typeof s === 'string') {
      return { name: s, category: 'Frontend', level: 'Intermediate', years: 1, verified: false };
    }
    return {
      name: s?.name || '',
      category: s?.category || 'Frontend',
      level: s?.level || 'Intermediate',
      years: s?.years || 1,
      verified: !!s?.verified
    };
  });

  const filteredSkills = activeCategory === 'All'
    ? normalizedSkills
    : normalizedSkills.filter(s => (s.category || '').toLowerCase() === activeCategory.toLowerCase());

  const handleAddSkill = (e) => {
    e.preventDefault();
    if (!newSkillName.trim()) return;

    if (normalizedSkills.some(s => (s.name || '').toLowerCase() === newSkillName.trim().toLowerCase())) {
      showToast(`Skill "${newSkillName}" already exists on your profile!`, 'info');
      return;
    }

    const updated = [
      ...normalizedSkills,
      {
        name: newSkillName.trim(),
        category: newCategory,
        level: newLevel,
        years: 1,
        verified: false
      }
    ];

    setUser({ ...user, skills: updated });
    setNewSkillName('');
    showToast(`Added ${newSkillName} to your skill profile!`, 'success');
  };

  const handleRemoveSkill = (skillName) => {
    const updated = normalizedSkills.filter(s => s.name !== skillName);
    setUser({ ...user, skills: updated });
    showToast(`Removed ${skillName} from profile.`, 'info');
  };

  const handleAddTargetSkill = (e) => {
    e.preventDefault();
    if (!newTargetSkill.trim()) return;
    setTargetSkills([...targetSkills, newTargetSkill.trim()]);
    setNewTargetSkill('');
    showToast(`Added to learning goals!`, 'success');
  };

  const requestVerification = () => {
    showToast('Verification request sent to Stanford Department of Computer Science evaluator.', 'success');
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full mb-1">
            <Layers className="w-3.5 h-3.5" />
            <span>Profile Technical Synergies</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900">Skills Management & Verification</h1>
          <p className="text-xs text-navy-500">
            Keep your competencies updated to receive high-precision team matching scores.
          </p>
        </div>

        <button
          onClick={requestVerification}
          className="px-4 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-2 self-start sm:self-auto"
        >
          <Award className="w-4 h-4" />
          <span>Request Academic Verification</span>
        </button>
      </div>

      {/* Add New Skill Card */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
        <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider mb-4 flex items-center gap-2">
          <Plus className="w-4 h-4 text-purple-600" />
          <span>Add New Competency</span>
        </h3>

        <form onSubmit={handleAddSkill} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-navy-700 mb-1">Skill or Tool Name</label>
            <input
              type="text"
              required
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="e.g. Next.js, PyTorch, Figma..."
              className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-700 mb-1">Category</label>
            <select
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            >
              <option value="Frontend">Frontend</option>
              <option value="Backend">Backend</option>
              <option value="Design">Design</option>
              <option value="AI/ML">AI / ML</option>
              <option value="DevOps">DevOps</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-700 mb-1">Proficiency</label>
            <select
              value={newLevel}
              onChange={(e) => setNewLevel(e.target.value)}
              className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
              <option value="Expert">Expert</option>
            </select>
          </div>

          <div className="sm:col-span-4 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2 bg-purple-600 text-white text-xs font-semibold rounded-xl hover:bg-purple-700 transition-colors shadow-sm"
            >
              Add to Skills
            </button>
          </div>
        </form>
      </div>

      {/* Categorized Skills Showcase */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
        
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-100 mb-6">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                activeCategory === cat
                  ? 'bg-purple-600 text-white shadow-xs'
                  : 'bg-slate-100 text-navy-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Skills Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {filteredSkills.map((skill, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between group hover:border-purple-300 transition-all"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-purple-600"></div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-navy-900">{skill.name}</span>
                    {skill.verified && (
                      <span title="Verified by Stanford Coursework">
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-navy-500">{skill.category} • {skill.level}</div>
                </div>
              </div>

              <button
                onClick={() => handleRemoveSkill(skill.name)}
                className="opacity-100 sm:opacity-0 sm:group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity"
                title="Remove skill"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Target Skills to Learn / Pair Program */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-purple-600" />
              <span>Target Skills to Learn / Growth Goals</span>
            </h3>
            <p className="text-xs text-navy-500">
              The matching algorithm will pair you with mentors or complementary partners in these technologies.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {targetSkills.map((ts, idx) => (
            <span
              key={idx}
              className="px-3 py-1.5 bg-purple-50 text-purple-700 text-xs font-semibold rounded-xl border border-purple-200 flex items-center gap-1.5"
            >
              <Sparkles className="w-3 h-3 text-purple-500" />
              {ts}
            </span>
          ))}
        </div>

        <form onSubmit={handleAddTargetSkill} className="flex gap-2 max-w-md">
          <input
            type="text"
            value={newTargetSkill}
            onChange={(e) => setNewTargetSkill(e.target.value)}
            placeholder="Add a technology you want to learn..."
            className="flex-1 text-xs px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-navy-900 text-white text-xs font-semibold rounded-xl hover:bg-navy-800"
          >
            Add Goal
          </button>
        </form>
      </div>

    </div>
  );
}

