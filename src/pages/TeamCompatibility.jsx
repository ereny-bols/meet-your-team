import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  HeartHandshake, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Users, 
  Layers, 
  ShieldCheck, 
  ArrowRight,
  TrendingUp,
  Award
} from 'lucide-react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell
} from 'recharts';

export default function TeamCompatibility() {
  const { compatibilityData, workspace, navigateTo } = useApp();

  // Radar labels need more breathing room on small screens
  const [narrow, setNarrow] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );
  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 640);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* 1. Header Banner with Overall Compatibility Score */}
      <div className="bg-gradient-to-r from-navy-950 via-purple-950 to-navy-900 rounded-2xl p-6 sm:p-8 text-white relative overflow-hidden shadow-card">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(ellipse_at_center,rgba(124,58,237,0.3),transparent)] pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-purple-300" />
              <span>Full Synergy Diagnostic</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              Team Compatibility Breakdown: {workspace.teamName}
            </h1>
            <p className="text-navy-300 text-xs sm:text-sm leading-relaxed">
              {compatibilityData.summary}
            </p>
          </div>

          {/* Overall Compatibility Score Hero Badge */}
          <div className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/20 text-center shrink-0 w-full sm:w-auto">
            <div className="text-[11px] font-bold text-purple-300 uppercase tracking-wider mb-1">
              Overall Fit Score
            </div>
            <div className="text-5xl font-black text-white tracking-tight mb-1">
              {compatibilityData.overallScore}%
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-500/30 px-3 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {compatibilityData.matchTier}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Visual Charts Row: Skill Coverage Radar & Role Distribution Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Chart 1: Skill Coverage Radar */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
                  Skill Coverage Radar
                </h3>
                <p className="text-xs text-navy-500">Current team proficiency vs project benchmark</p>
              </div>
              <span className="text-[11px] font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded">
                6 Dimensions
              </span>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={compatibilityData.radarData} outerRadius={narrow ? '52%' : '80%'}>
                  <PolarGrid stroke="#E2E8F0" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#334155', fontSize: 11, fontWeight: 600 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#CBD5E1" />
                  <Radar
                    name="Team Proficiency"
                    dataKey="current"
                    stroke="#7C3AED"
                    fill="#7C3AED"
                    fillOpacity={0.45}
                  />
                  <Radar
                    name="Benchmark"
                    dataKey="benchmark"
                    stroke="#94A3B8"
                    fill="#94A3B8"
                    fillOpacity={0.15}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 pt-2 border-t border-slate-100 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-purple-600"></span>
              <span className="font-semibold text-navy-800">Team Score (Avg 90.6%)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-slate-300"></span>
              <span className="text-navy-500">Target Benchmark</span>
            </div>
          </div>
        </div>

        {/* Chart 2: Role Distribution */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div>
                <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
                  Role Distribution & Balance
                </h3>
                <p className="text-xs text-navy-500">Functional division across core development tracks</p>
              </div>
              <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Zero Friction
              </span>
            </div>

            <div className="space-y-4 pt-2">
              {compatibilityData.roleDistribution.map((role, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="flex justify-between items-center text-xs mb-1.5">
                    <span className="font-bold text-navy-900">{role.role}</span>
                    <span className="font-bold text-purple-700">{role.percentage}%</span>
                  </div>
                  <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden mb-1.5">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ width: `${role.percentage}%`, backgroundColor: role.color }}
                    ></div>
                  </div>
                  <div className="text-[11px] text-navy-500 flex justify-between">
                    <span>{role.count}</span>
                    <span className="font-medium text-navy-700">Dedicated Vertical</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-purple-50/70 rounded-xl border border-purple-100 mt-4 text-xs text-purple-700">
            <strong>Optimal Synergy:</strong> No two members compete for primary technical ownership, ensuring accelerated sprint velocity.
          </div>
        </div>

      </div>

      {/* 3. Availability Compatibility Overlap Matrix */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
          <div>
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-600" />
              <span>Availability Compatibility Matrix</span>
            </h3>
            <p className="text-xs text-navy-500">Weekly schedules aligned for synchronous meetings and sprint collaboration</p>
          </div>
          <span className="text-xs font-bold text-navy-900 bg-purple-50 px-3 py-1 rounded-full border border-purple-200 text-purple-700">
            11.5 Synchronous Overlap Hours / Week
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-navy-500 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <th className="py-3 px-4">Day of Week</th>
                <th className="py-3 px-4">Alex Rivera (Lead)</th>
                <th className="py-3 px-4">Marcus Vance (Backend)</th>
                <th className="py-3 px-4">Elena Rostova (UI/UX)</th>
                <th className="py-3 px-4 text-purple-700">Synchronous Overlap Window</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {compatibilityData.availabilityMatrix.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-navy-900">{row.day}</td>
                  <td className="py-3.5 px-4 text-navy-700">{row.alex}</td>
                  <td className="py-3.5 px-4 text-navy-700">{row.marcus}</td>
                  <td className="py-3.5 px-4 text-navy-700">{row.elena}</td>
                  <td className="py-3.5 px-4 font-bold text-purple-700 bg-purple-50/50">
                    {row.overlap}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Team Strengths & Missing Skills Gap Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Strengths */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
              Identified Team Strengths
            </h3>
          </div>

          <div className="space-y-3.5">
            {compatibilityData.strengths.map((str, idx) => (
              <div key={idx} className="p-3.5 rounded-xl bg-emerald-50/50 border border-emerald-100">
                <div className="text-xs font-bold text-emerald-950 mb-1">{str.title}</div>
                <p className="text-xs text-emerald-800 leading-relaxed">{str.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Missing Skills Gap Analysis */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-card flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              <h3 className="text-sm font-bold text-navy-900 uppercase tracking-wider">
                Missing Skills Gap Analysis
              </h3>
            </div>

            <div className="space-y-3.5">
              {compatibilityData.gaps.map((gap, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-amber-50/50 border border-amber-200">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-amber-950">{gap.title}</span>
                    <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                      {gap.severity} Severity
                    </span>
                  </div>
                  <p className="text-xs text-amber-800 leading-relaxed">{gap.recommendation}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 mt-4">
            <button
              onClick={() => navigateTo('matching_results')}
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2"
            >
              <span>Match Teammates to Fill Gaps</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}

