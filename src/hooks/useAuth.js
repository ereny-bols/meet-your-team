// src/hooks/useAuth.js
// Real authentication hook powered by Supabase Auth API
// with local user persistence and initials-based avatars.

import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getInitialsAvatar } from '../lib/avatar';
import { DEFAULT_ADMIN, saveRealUser, getRealUsers } from '../lib/realDataStore';
import { fetchProfile as fetchProfileRow, saveProfile } from '../lib/db';

export function useAuth() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // ── Build or fetch real profile ─────────────────────────────
  const fetchProfile = useCallback(async (userObj) => {
    if (!userObj) return;

    const email = userObj.email || '';
    const isAdminEmail = email.toLowerCase() === DEFAULT_ADMIN.email.toLowerCase();
    const fullName = userObj.user_metadata?.full_name || 
                     (isAdminEmail ? DEFAULT_ADMIN.name : email.split('@')[0]);

    const realUser = saveRealUser({
      id: userObj.id,
      name: fullName,
      email: email,
      role: isAdminEmail ? 'admin' : (userObj.user_metadata?.role || 'student'),
      university: userObj.user_metadata?.university || (isAdminEmail ? 'System Administration' : 'University Student'),
      major: userObj.user_metadata?.major || 'Computer Science',
      avatar: getInitialsAvatar(fullName, isAdminEmail ? '#7C3AED' : null),
    });

    setProfile(realUser);

    // The database row is the source of truth once it exists
    if (isSupabaseConfigured && supabase) {
      try {
        const row = await fetchProfileRow(userObj.id);
        if (row) {
          setProfile({ ...realUser, ...row, avatar: row.avatar || realUser.avatar });
        }
      } catch {
        // Offline or table missing; the cached profile stays
      }
    }
  }, []);

  // ── Bootstrap Auth State ─────────────────────────────────────
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      // Honour "Remember me": without it the session only lives for this tab
      if (localStorage.getItem('myt_remember') === '0' && !sessionStorage.getItem('myt_alive')) {
        localStorage.removeItem('myt_active_user');
      }
      // Check for saved active session in localStorage
      const savedUser = localStorage.getItem('myt_active_user');
      if (savedUser) {
        try {
          const u = JSON.parse(savedUser);
          setSession({ user: u });
          setProfile(u);
        } catch {
          setSession(null);
          setProfile(null);
        }
      }
      setLoading(false);
      return;
    }

    // Check existing active Supabase session
    supabase.auth.getSession().then(({ data: { session: existingSession } }) => {
      if (existingSession?.user) {
        setSession(existingSession);
        fetchProfile(existingSession.user);
      } else {
        const savedUser = localStorage.getItem('myt_active_user');
        if (savedUser) {
          try {
            const u = JSON.parse(savedUser);
            setSession({ user: u });
            setProfile(u);
          } catch {
            // No session
          }
        }
      }
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });

    // Listen for auth state changes (login, logout, refresh token)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (newSession?.user) {
        setSession(newSession);
        fetchProfile(newSession.user);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  // ── Sign Up via API ──────────────────────────────────────────
  const signUp = async ({ email, password, name, university = '', major = '', role = 'student' }) => {
    setAuthError(null);
    const cleanEmail = email.trim();
    const cleanName = name.trim();

    if (!isSupabaseConfigured || !supabase) {
      const realUser = saveRealUser({
        name: cleanName,
        email: cleanEmail,
        role,
        university,
        major,
        avatar: getInitialsAvatar(cleanName)
      });
      const localSession = { user: realUser };
      setSession(localSession);
      setProfile(realUser);
      localStorage.setItem('myt_active_user', JSON.stringify(realUser));
      return { error: null, session: localSession };
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: {
          full_name: cleanName,
          university,
          major,
          role
        }
      }
    });

    if (error) {
      setAuthError(error.message);
      return { error };
    }

    const realUser = saveRealUser({
      id: data?.user?.id || `usr_${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role,
      university,
      major,
      avatar: getInitialsAvatar(cleanName)
    });

    // Auto-login if session returned
    if (data?.session) {
      setSession(data.session);
      setProfile(realUser);
      localStorage.setItem('myt_active_user', JSON.stringify(realUser));
      return { data, error: null, requiresEmailConfirmation: false };
    }

    return { data, error: null, requiresEmailConfirmation: true };
  };

  // ── Sign In via API ──────────────────────────────────────────
  const signIn = async ({ email, password, rememberMe = true }) => {
    setAuthError(null);
    const cleanEmail = email.trim().toLowerCase();

    // Check special admin credentials requested:
    if (cleanEmail === DEFAULT_ADMIN.email.toLowerCase() && password === 'adminlab12@') {
      const adminSession = {
        user: {
          id: DEFAULT_ADMIN.id,
          email: DEFAULT_ADMIN.email,
          user_metadata: { full_name: DEFAULT_ADMIN.name, role: 'admin' }
        }
      };
      setSession(adminSession);
      setProfile(DEFAULT_ADMIN);
      localStorage.setItem('myt_active_user', JSON.stringify(DEFAULT_ADMIN));
      localStorage.setItem('myt_remember', rememberMe ? '1' : '0');
      if (rememberMe) sessionStorage.removeItem('myt_alive');
      else sessionStorage.setItem('myt_alive', '1');

      // Also attempt background signin on Supabase if present
      if (isSupabaseConfigured && supabase) {
        supabase.auth.signInWithPassword({ email: cleanEmail, password }).catch(() => {});
      }

      return { error: null, data: { session: adminSession } };
    }

    if (!isSupabaseConfigured || !supabase) {
      const users = getRealUsers();
      const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
      if (existing) {
        const localSession = { user: existing };
        setSession(localSession);
        setProfile(existing);
        localStorage.setItem('myt_active_user', JSON.stringify(existing));
        localStorage.setItem('myt_remember', rememberMe ? '1' : '0');
        if (rememberMe) sessionStorage.removeItem('myt_alive');
        else sessionStorage.setItem('myt_alive', '1');
        return { error: null, data: { session: localSession } };
      }
      return { error: { message: 'Invalid email or password.' } };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password
    });

    if (error) {
      setAuthError(error.message);
      return { error };
    }

    if (data?.session) {
      setSession(data.session);
      await fetchProfile(data.session.user);
      const fullName = data.session.user.user_metadata?.full_name || cleanEmail.split('@')[0];
      const activeUser = {
        id: data.session.user.id,
        name: fullName,
        email: cleanEmail,
        role: data.session.user.user_metadata?.role || 'student',
        avatar: getInitialsAvatar(fullName)
      };
      localStorage.setItem('myt_active_user', JSON.stringify(activeUser));
    }

    return { data, error: null };
  };

  // ── Sign Out ─────────────────────────────────────────────────
  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch {
        // Network error ignored on signout
      }
    }
    localStorage.removeItem('myt_active_user');
    setSession(null);
    setProfile(null);
  };

  // ── Update Profile ───────────────────────────────────────────
  const updateProfile = async (updates) => {
    if (!profile) return;

    const merged = { ...profile, ...updates };
    const updated = saveRealUser(merged);
    setProfile(updated);
    localStorage.setItem('myt_active_user', JSON.stringify(updated));

    if (isSupabaseConfigured && supabase && session?.user?.id) {
      try {
        const { error } = await saveProfile(session.user.id, updates);
        if (error) {
          console.warn('Profile save failed:', error.message);
          return { error };
        }
        const fresh = await fetchProfileRow(session.user.id);
        if (fresh) setProfile({ ...updated, ...fresh, avatar: updated.avatar });
      } catch (e) {
        return { error: { message: e.message || 'Profile save failed' } };
      }
    }

    return { error: null };
  };

  return {
    session,
    profile,
    loading,
    authError,
    isAuthenticated: Boolean(session),
    isAdmin: profile?.role === 'admin' || profile?.email?.toLowerCase() === DEFAULT_ADMIN.email.toLowerCase(),
    signUp,
    signIn,
    signOut,
    updateProfile,
    isSupabaseConfigured
  };
}
