import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { supabase } from '../lib/supabase';
import { readRecoveryTokens, clearRecoveryTokens } from '../lib/recovery';
import { Users, Lock, ArrowRight, AlertCircle, ShieldCheck } from 'lucide-react';

export default function ResetPasswordPage() {
  const { navigateTo, showToast } = useApp();
  const [ready, setReady] = useState(false);
  const [linkError, setLinkError] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // The recovery link carries a one-time session; open it before showing the form.
  useEffect(() => {
    let cancelled = false;

    const openSession = async () => {
      if (!supabase) {
        setLinkError('Password reset is not available in this build.');
        return;
      }
      const tokens = readRecoveryTokens();
      if (tokens?.access_token) {
        const { error: sessionError } = await supabase.auth.setSession(tokens);
        clearRecoveryTokens();
        if (sessionError) {
          if (!cancelled) setLinkError('This reset link has expired. Request a new one from the sign-in page.');
          return;
        }
      } else {
        const { data } = await supabase.auth.getSession();
        if (!data?.session) {
          if (!cancelled) setLinkError('This reset link has expired. Request a new one from the sign-in page.');
          return;
        }
      }
      if (!cancelled) setReady(true);
    };

    openSession();
    return () => { cancelled = true; };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) { setError('Use at least 8 characters.'); return; }
    if (password !== confirm) { setError('The two passwords do not match.'); return; }

    setError('');
    setLoading(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setLoading(false);

    if (updateError) {
      setError(updateError.message || 'Could not save the new password.');
      return;
    }
    showToast('Password updated. You are signed in.', 'success');
    navigateTo('dashboard');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      <div className="max-w-[420px] w-full">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2.5 mb-5">
            <div className="w-11 h-11 rounded-xl bg-navy-900 flex items-center justify-center text-white shadow-lg">
              <Users className="w-5 h-5 text-purple-400" />
            </div>
            <span className="font-extrabold text-[22px] tracking-tight text-navy-900">
              MeetYour<span className="text-purple-600">Team</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-navy-900 tracking-tight">Choose a new password</h1>
          <p className="text-sm text-navy-500 mt-1.5 leading-relaxed">
            Set the password you will use to sign in from now on.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)] p-7 sm:p-8">
          {(linkError || error) && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200/80 rounded-xl text-[13px] text-red-700 mb-5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-snug">{linkError || error}</span>
            </div>
          )}

          {linkError ? (
            <button
              onClick={() => navigateTo('login')}
              className="w-full py-3 bg-purple-600 text-white font-semibold text-sm rounded-xl hover:bg-purple-700 transition-all flex items-center justify-center gap-2"
            >
              <span>Back to sign in</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="new-password" className="block text-[13px] font-semibold text-navy-700 mb-1.5">
                  New password
                </label>
                <div className="relative">
                  <Lock className="w-[18px] h-[18px] text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="new-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    placeholder="At least 8 characters"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm text-navy-900 placeholder:text-navy-400/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-[13px] font-semibold text-navy-700 mb-1.5">
                  Confirm password
                </label>
                <div className="relative">
                  <ShieldCheck className="w-[18px] h-[18px] text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="confirm-password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={confirm}
                    onChange={(e) => { setConfirm(e.target.value); setError(''); }}
                    placeholder="Type it again"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm text-navy-900 placeholder:text-navy-400/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || !ready}
                className="w-full py-3 bg-purple-600 text-white font-semibold text-sm rounded-xl hover:bg-purple-700 active:scale-[0.98] transition-all duration-150 shadow-md shadow-purple-600/20 flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
              >
                {loading ? (
                  <div className="w-5 h-5 border-[2.5px] border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Save password</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
