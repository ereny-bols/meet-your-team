import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Settings, 
  User, 
  Bell, 
  ShieldCheck, 
  Lock, 
  Clock, 
  Save, 
  CheckCircle2,
  Sliders
} from 'lucide-react';

const PREFS_KEY = 'myt_prefs';
const loadPrefs = () => {
  try { return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}'); } catch { return {}; }
};

export default function SettingsPage() {
  const { user, showToast, setUser } = useApp();
  const [activeTab, setActiveTab] = useState('matching'); // 'matching', 'account', 'notifications'
  const saved = loadPrefs();

  const [minMatchThreshold, setMinMatchThreshold] = useState(saved.minMatchThreshold ?? 85);
  const [allowInstantInvites, setAllowInstantInvites] = useState(saved.allowInstantInvites ?? true);
  const [strictTimezone, setStrictTimezone] = useState(saved.strictTimezone ?? true);
  const [emailAlerts, setEmailAlerts] = useState(saved.emailAlerts ?? true);
  const [sprintNotifications, setSprintNotifications] = useState(saved.sprintNotifications ?? true);
  const [displayName, setDisplayName] = useState(saved.displayName || user?.name || '');

  const handleSave = (e) => {
    e.preventDefault();
    const prefs = { minMatchThreshold, allowInstantInvites, strictTimezone, emailAlerts, sprintNotifications, displayName };
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(prefs)); } catch {}
    const cleanName = displayName.trim();
    if (cleanName && cleanName !== user?.name && setUser) setUser({ ...user, name: cleanName });
    showToast('Platform preferences saved successfully!', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-1 rounded-full mb-1">
          <Settings className="w-3.5 h-3.5" />
          <span>Configuration Hub</span>
        </div>
        <h1 className="text-2xl font-extrabold text-navy-900">Platform Settings & Matching Tuning</h1>
        <p className="text-xs text-navy-500">
          Control how the synergy algorithm pairs you and adjust notification alerts.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('matching')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
            activeTab === 'matching'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-navy-600 hover:bg-slate-100'
          }`}
        >
          Matching Algorithm Preferences
        </button>
        <button
          onClick={() => setActiveTab('account')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
            activeTab === 'account'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-navy-600 hover:bg-slate-100'
          }`}
        >
          Account & University Affiliation
        </button>
        <button
          onClick={() => setActiveTab('notifications')}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-xl transition-all ${
            activeTab === 'notifications'
              ? 'bg-purple-600 text-white shadow-xs'
              : 'text-navy-600 hover:bg-slate-100'
          }`}
        >
          Alerts & Notifications
        </button>
      </div>

      {/* Form Content */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200/90 shadow-card">
        <form onSubmit={handleSave} className="space-y-6">
          
          {activeTab === 'matching' && (
            <div className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-navy-900 uppercase tracking-wider mb-2">
                  Minimum Synergy Match Threshold ({minMatchThreshold}%)
                </label>
                <p className="text-xs text-navy-500 mb-3">
                  Only show candidates and projects that score above this percentage across technical skills and availability overlap.
                </p>
                <input
                  type="range"
                  min="70"
                  max="95"
                  value={minMatchThreshold}
                  onChange={(e) => setMinMatchThreshold(Number(e.target.value))}
                  className="w-full max-w-md accent-purple-600 cursor-pointer"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-navy-900 block">Allow Instant Project Invitations</span>
                    <span className="text-xs text-navy-500">Let project leaders send direct team join requests</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={allowInstantInvites}
                    onChange={(e) => setAllowInstantInvites(e.target.checked)}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                  <div>
                    <span className="text-xs font-bold text-navy-900 block">Strict Timezone Proximity</span>
                    <span className="text-xs text-navy-500">Require at least 8 hours of weekly synchronous meeting overlap</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={strictTimezone}
                    onChange={(e) => setStrictTimezone(e.target.checked)}
                    className="w-4 h-4 text-purple-600 rounded"
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'account' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-navy-700 mb-1">Display Name</label>
                  <input
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full text-xs p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-navy-700 mb-1">Stanford Email</label>
                  <input
                    type="email"
                    disabled
                    defaultValue={user.email}
                    className="w-full text-xs p-2.5 bg-slate-100 border border-slate-200 rounded-xl text-navy-500 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="p-3 bg-purple-50 rounded-xl border border-purple-100 text-xs text-purple-800 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Affiliation verified: Senior Computer Science (Class of '25) via Stanford InCommon SSO.</span>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-navy-900 block">Direct Team Invitations</span>
                  <span className="text-xs text-navy-500">Instant notification when a team lead invites you</span>
                </div>
                <input
                  type="checkbox"
                  checked={emailAlerts}
                  onChange={(e) => setEmailAlerts(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded"
                />
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <div>
                  <span className="text-xs font-bold text-navy-900 block">Kanban Sprint Task Assignments</span>
                  <span className="text-xs text-navy-500">Notify when teammates assign task items in workspace</span>
                </div>
                <input
                  type="checkbox"
                  checked={sprintNotifications}
                  onChange={(e) => setSprintNotifications(e.target.checked)}
                  className="w-4 h-4 text-purple-600 rounded"
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-2"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Preferences</span>
            </button>
          </div>

        </form>
      </div>

    </div>
  );
}

