import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  UserCog, 
  Search, 
  Filter, 
  CheckCircle2, 
  AlertTriangle, 
  ShieldCheck, 
  ExternalLink,
  MoreVertical,
  Award
} from 'lucide-react';

export default function AdminUsers() {
  const { adminData, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [usersList, setUsersList] = useState(adminData.users);

  const filteredUsers = usersList.filter(u => {
    const matchesSearch = 
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(search.toLowerCase()) ||
      u.university.toLowerCase().includes(search.toLowerCase());

    const matchesStatus = statusFilter === 'All' || u.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleVerify = (userId) => {
    setUsersList(prev => prev.map(u => u.id === userId ? { ...u, status: 'Active' } : u));
    showToast('Student credentials verified and flagged as clean.', 'success');
  };

  const handleFlag = (userId) => {
    setUsersList(prev => prev.map(u => u.id === userId ? { ...u, status: 'Flagged Review' } : u));
    showToast('User account flagged for academic honor review.', 'info');
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-bold text-navy-900 bg-slate-200 px-2.5 py-1 rounded-full mb-1">
            <UserCog className="w-3.5 h-3.5 text-purple-600" />
            <span>Administration Directory</span>
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900">User Management & Verification</h1>
          <p className="text-xs text-navy-500">
            Verify campus SSO credentials, inspect student roles, and moderate profiles.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/90 shadow-card flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-navy-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by student name, email, campus..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-navy-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs font-medium text-navy-500">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="text-xs py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-navy-900 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Flagged Review">Flagged Review</option>
          </select>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-navy-500 font-semibold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <th className="py-3.5 px-4">Student Profile</th>
                <th className="py-3.5 px-4">University & Major</th>
                <th className="py-3.5 px-4">Role</th>
                <th className="py-3.5 px-4">Active Teams</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Admin Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-bold text-navy-900">{u.name}</div>
                    <div className="text-[11px] text-navy-400">{u.email || 'Email hidden'}</div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="text-navy-900 font-medium">{u.university}</div>
                    <div className="text-[11px] text-navy-500">{u.major}</div>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-purple-700">{u.role}</td>
                  <td className="py-3.5 px-4 text-navy-700 font-medium">{u.teams} Teams</td>
                  <td className="py-3.5 px-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      u.status === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}>
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {u.status !== 'Active' ? (
                        <button
                          onClick={() => handleVerify(u.id)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-md transition-colors"
                        >
                          Verify SSO
                        </button>
                      ) : (
                        <button
                          onClick={() => handleFlag(u.id)}
                          className="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-600 hover:bg-rose-50 hover:text-rose-600 rounded-md transition-colors"
                        >
                          Flag
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

