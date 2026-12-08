import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Users, User, Mail, Lock, ArrowRight, Eye, EyeOff, AlertCircle, CheckCircle2, Sparkles } from 'lucide-react';

export default function RegisterPage() {
  const { navigateTo, signUp, showToast } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const update = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    setError('');
  };

  // Password strength
  const pw = formData.password;
  const checks = {
    length: pw.length >= 8,
    upper: /[A-Z]/.test(pw),
    number: /[0-9]/.test(pw),
  };
  const strength = Object.values(checks).filter(Boolean).length;

  const validate = () => {
    if (!formData.name.trim()) return 'Please enter your full name.';
    if (formData.name.trim().length < 2) return 'Name must be at least 2 characters.';
    if (!formData.email.trim()) return 'Please enter your university email.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) return 'Please enter a valid email address.';
    if (!formData.password) return 'Please choose a password.';
    if (formData.password.length < 8) return 'Password must be at least 8 characters.';
    if (!formData.confirmPassword) return 'Please confirm your password.';
    if (formData.password !== formData.confirmPassword) return 'Passwords do not match.';
    return null;
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const validationError = validate();
    if (validationError) { setError(validationError); return; }

    setError('');
    setLoading(true);
    const result = await signUp({
      email: formData.email.trim(),
      password: formData.password,
      name: formData.name.trim(),
      university: '',
      major: '',
    });
    setLoading(false);

    if (result.error) {
      const msg = result.error.message || '';
      if (msg.includes('already registered')) setError('An account with this email already exists. Try signing in.');
      else if (msg.includes('rate limit')) setError('Too many attempts. Please wait a few minutes and try again.');
      else setError(msg || 'Registration failed. Please try again.');
    } else if (result.requiresEmailConfirmation) {
      showToast('Account created! Check your email to confirm it, then sign in.', 'success');
      navigateTo('login');
    } else {
      showToast('Account created successfully! Welcome to MeetYourTeam 🎉', 'success');
      navigateTo('dashboard');
    }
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
          <h1 className="text-2xl sm:text-[28px] font-bold text-navy-900 tracking-tight">Create your account</h1>
          <p className="text-sm text-navy-500 mt-1.5 leading-relaxed">
            Join thousands of students building great teams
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

          <form onSubmit={handleRegister} className="space-y-5">
            {/* Name */}
            <div>
              <label htmlFor="reg-name" className="block text-[13px] font-semibold text-navy-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-[18px] h-[18px] text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={formData.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="Your full name"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm text-navy-900 placeholder:text-navy-400/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="reg-email" className="block text-[13px] font-semibold text-navy-700 mb-1.5">
                University Email
              </label>
              <div className="relative">
                <Mail className="w-[18px] h-[18px] text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={(e) => update('email', e.target.value)}
                  placeholder="you@university.edu"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50/80 border border-slate-200 rounded-xl text-sm text-navy-900 placeholder:text-navy-400/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label htmlFor="reg-password" className="block text-[13px] font-semibold text-navy-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-[18px] h-[18px] text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={formData.password}
                  onChange={(e) => update('password', e.target.value)}
                  placeholder="Min. 8 characters"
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

              {/* Strength indicator */}
              {pw.length > 0 && (
                <div className="mt-2.5 space-y-2">
                  <div className="flex gap-1.5">
                    {[1, 2, 3].map(i => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          strength >= i
                            ? strength === 1 ? 'bg-red-400' : strength === 2 ? 'bg-amber-400' : 'bg-emerald-500'
                            : 'bg-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {[
                      { key: 'length', label: '8+ characters' },
                      { key: 'upper', label: 'Uppercase letter' },
                      { key: 'number', label: 'Number' },
                    ].map(rule => (
                      <span
                        key={rule.key}
                        className={`text-[11px] flex items-center gap-1 transition-colors ${
                          checks[rule.key] ? 'text-emerald-600 font-medium' : 'text-navy-400'
                        }`}
                      >
                        <CheckCircle2 className={`w-3 h-3 ${checks[rule.key] ? 'text-emerald-500' : 'text-slate-300'}`} />
                        {rule.label}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div>
              <label htmlFor="reg-confirm" className="block text-[13px] font-semibold text-navy-700 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-[18px] h-[18px] text-navy-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="reg-confirm"
                  type={showConfirm ? 'text' : 'password'}
                  autoComplete="new-password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => update('confirmPassword', e.target.value)}
                  placeholder="Re-enter your password"
                  className={`w-full pl-10 pr-11 py-3 bg-slate-50/80 border rounded-xl text-sm text-navy-900 placeholder:text-navy-400/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all ${
                    formData.confirmPassword && formData.confirmPassword !== formData.password
                      ? 'border-red-300 focus:border-red-400 focus:ring-red-500/20'
                      : formData.confirmPassword && formData.confirmPassword === formData.password
                        ? 'border-emerald-300 focus:border-emerald-400 focus:ring-emerald-500/20'
                        : 'border-slate-200 focus:border-purple-400'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-navy-400 hover:text-navy-600 transition-colors p-0.5"
                  tabIndex={-1}
                >
                  {showConfirm ? <EyeOff className="w-[18px] h-[18px]" /> : <Eye className="w-[18px] h-[18px]" />}
                </button>
              </div>
              {formData.confirmPassword && formData.confirmPassword !== formData.password && (
                <p className="text-[11px] text-red-500 mt-1.5 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" /> Passwords do not match
                </p>
              )}
              {formData.confirmPassword && formData.confirmPassword === formData.password && formData.password.length >= 8 && (
                <p className="text-[11px] text-emerald-600 mt-1.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Passwords match
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-purple-600 text-white font-semibold text-sm rounded-xl hover:bg-purple-700 active:scale-[0.98] transition-all duration-150 shadow-md shadow-purple-600/20 hover:shadow-lg hover:shadow-purple-600/25 flex items-center justify-center gap-2 disabled:opacity-60 disabled:pointer-events-none mt-1"
            >
              {loading ? (
                <div className="w-5 h-5 border-[2.5px] border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-[11px] text-navy-400 font-medium uppercase tracking-wider">Already a member?</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Sign in link */}
          <button
            onClick={() => navigateTo('login')}
            className="w-full py-3 bg-slate-50 text-navy-700 font-semibold text-sm rounded-xl hover:bg-slate-100 border border-slate-200 transition-all duration-150 flex items-center justify-center gap-2"
          >
            <span>Sign in to your account</span>
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-[11px] text-navy-400 mt-6">
          By creating an account, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
