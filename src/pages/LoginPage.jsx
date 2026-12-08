import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Users, Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle, Sparkles, Send } from 'lucide-react';

export default function LoginPage() {
  const { navigateTo, signIn, requestPasswordReset, showToast } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sendingReset, setSendingReset] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  const validate = () => {
    if (!email.trim()) return 'Please enter your email address.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email address.';
    if (!password) return 'Please enter your password.';
    if (password.length < 6) return 'Password must be at least 6 characters.';
    return null;
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setError('');
    setLoading(true);
    const { error: authError } = await signIn({ email: email.trim(), password });
    setLoading(false);

    if (authError) {
      const msg = authError.message || '';
      if (msg.includes('Invalid login')) setError('Incorrect email or password. Please try again.');
      else if (msg.includes('Email not confirmed')) setError('Your email is not verified yet. Please check your inbox.');
      else setError(msg || 'Something went wrong. Please try again.');
    } else {
      showToast('Welcome back! Signed in successfully.', 'success');
      navigateTo('dashboard');
    }
  };

  const handleForgotPassword = async () => {
    setError('');
    setResetSent(false);
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Type your email address above first, then tap "Forgot password?".');
      return;
    }
    setSendingReset(true);
    const { error: resetError } = await requestPasswordReset(email.trim());
    setSendingReset(false);
    if (resetError) {
      setError(resetError.message || 'Could not send the reset email. Please try again.');
      return;
    }
    setResetSent(true);
    showToast(`If ${email.trim()} has an account, a reset link is on its way.`, 'success');
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-white to-purple-50/30">
      <div className="max-w-[420px] w-full">

        {/* Brand */}
        <div className="text-center mb-10">
          <div
            onClick={() => navigateTo('landing')}
            className="inline-flex items-center gap-2.5 cursor-pointer group mb-5"
          >
            <div className="w-11 h-11 rounded-xl bg-navy-900 flex items-center justify-center text-white shadow-lg group-hover:shadow-xl transition-shadow">
              <Users className="w-5.5 h-5.5 text-purple-400" />
            </div>
            <span className="font-extrabold text-[22px] tracking-tight text-navy-900">
              MeetYour<span className="text-purple-600">Team</span>
            </span>
          </div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-navy-900 tracking-tight">Welcome back</h1>
          <p className="text-sm text-navy-500 mt-1.5 leading-relaxed">
            Sign in to your account to continue
          </p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_4px_24px_-4px_rgba(0,0,0,0.06)] p-7 sm:p-8">

          {/* Error */}
          {error && (
            <div className="flex items-start gap-2.5 p-3.5 bg-red-50 border border-red-200/80 rounded-xl text-[13px] text-red-700 mb-5 animate-[fadeIn_0.2s_ease]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-snug">{error}</span>
            </div>
          )}

          {/* Reset link sent */}
          {resetSent && (
            <div className="flex items-start gap-2.5 p-3.5 bg-emerald-50 border border-emerald-200/80 rounded-xl text-[13px] text-emerald-800 mb-5">
              <Send className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-snug">
                Check {email.trim()} for the reset link. Open it on this device, set a new password, then sign in.
              </span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="login-email" className="block text-[13px] font-semibold text-navy-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-[18px] h-[18px] text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="you@university.edu"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm text-navy-900 placeholder:text-navy-400/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="text-[13px] font-semibold text-navy-700">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={sendingReset}
                  className="text-[12px] font-medium text-purple-600 hover:text-purple-700 transition-colors disabled:opacity-60"
                >
                  {sendingReset ? 'Sending…' : 'Forgot password?'}
                </button>
              </div>
              <div className="relative">
                <Lock className="w-[18px] h-[18px] text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm text-navy-900 placeholder:text-navy-400/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-600 transition-colors p-0.5"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-purple-600 text-white font-semibold text-sm rounded-xl hover:bg-purple-700 active:scale-[0.98] transition-all duration-150 shadow-md shadow-purple-600/20 hover:shadow-lg hover:shadow-purple-600/25 flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none"
            >
              {loading ? (
                <div className="w-5 h-5 border-[2.5px] border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-[11px] text-navy-400 font-medium uppercase tracking-wider">New here?</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Register link */}
          <button
            onClick={() => navigateTo('register')}
            className="w-full py-3 bg-slate-50 text-navy-700 font-semibold text-sm rounded-xl hover:bg-slate-100 border border-slate-200 transition-all duration-150 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-purple-500" />
            <span>Create your account</span>
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-[11px] text-navy-400 mt-6">
          By signing in, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
