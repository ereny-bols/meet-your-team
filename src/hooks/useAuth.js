// src/hooks/useAuth.js
// Authentication through Supabase Auth only: no demo credentials in the bundle
// and no client-side role rules. Admin comes from the profiles row, which the
// database locks down.

import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { getInitialsAvatar } from '../lib/avatar';
import { saveRealUser } from '../lib/realDataStore';
import { fetchProfile as fetchProfileRow, saveProfile } from '../lib/db';

export function useAuth() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  // ── Build or fetch the profile for a signed-in user ─────────
  const loadProfile = useCallback(async (userObj) => {
    if (!userObj) return;

    const email = userObj.email || '';
    const name = userObj.user_metadata?.full_name || email.split('@')[0] || 'Student';
    const base = {
      id: userObj.id,
      name,
      email,
      role: 'student',
      avatar: getInitialsAvatar(name),
    };
    setProfile(base);

    if (!isSupabaseConfigured || !supabase) return;
    try {
      const row = await fetchProfileRow(userObj.id);
      // The database row is the source of truth, including the role.
      if (row) setProfile({ ...base, ...row, email, avatar: row.avatar || base.avatar });
    } catch {
      // Offline or table missing: the session-derived profile stays
    }
  }, []);

  // ── Bootstrap Auth State ─────────────────────────────────────
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data: { session: existingSession } }) => {
      if (existingSession?.user) {
        setSession(existingSession);
        loadProfile(existingSession.user);
      }
      setLoading(false);
    }).catch(() => {
      setLoading(false);
    });

    // Listen for auth state changes (login, logout, refresh token)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession || null);
      if (newSession?.user) loadProfile(newSession.user);
      else setProfile(null);
    });

    return () => subscription.unsubscribe();
  }, [loadProfile]);

  // ── Sign Up via API ──────────────────────────────────────────
  const signUp = async ({ email, password, name, university = '', major = '' }) => {
    setAuthError(null);
    const cleanEmail = email.trim();
    const cleanName = name.trim();

    if (!isSupabaseConfigured || !supabase) {
      const localUser = saveRealUser({
        name: cleanName,
        email: cleanEmail,
        role: 'student',
        university,
        major,
        avatar: getInitialsAvatar(cleanName),
      });
      const localSession = { user: localUser };
      setSession(localSession);
      setProfile(localUser);
      return { error: null, session: localSession, requiresEmailConfirmation: false };
    }

    const { data, error } = await supabase.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        // The database ignores any role here: signups are always students.
        data: { full_name: cleanName, university, major },
      },
    });

    if (error) {
      setAuthError(error.message);
      return { error };
    }

    if (data?.session) {
      setSession(data.session);
      await loadProfile(data.session.user);
      return { data, error: null, requiresEmailConfirmation: false };
    }

    return { data, error: null, requiresEmailConfirmation: true };
  };

  // ── Sign In via API ──────────────────────────────────────────
  const signIn = async ({ email, password }) => {
    setAuthError(null);
    const cleanEmail = email.trim().toLowerCase();

    if (!isSupabaseConfigured || !supabase) {
      return { error: { message: 'Signing in needs the live database, which this build does not have.' } };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: cleanEmail,
      password,
    });

    if (error) {
      setAuthError(error.message);
      return { error };
    }

    if (data?.session) {
      setSession(data.session);
      await loadProfile(data.session.user);
    }

    return { data, error: null };
  };

  // ── Password reset email ─────────────────────────────────────
  const requestPasswordReset = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      return { error: { message: 'Password reset needs the live database.' } };
    }
    const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL || '/'}`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    return { error };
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
    setSession(null);
    setProfile(null);
  };

  // ── Update Profile ───────────────────────────────────────────
  const updateProfile = async (updates) => {
    if (!profile) return { error: null };

    const merged = { ...profile, ...updates };
    setProfile(merged);

    if (isSupabaseConfigured && supabase && session?.user?.id) {
      try {
        const { error } = await saveProfile(session.user.id, updates);
        if (error) {
          console.warn('Profile save failed:', error.message);
          return { error };
        }
        const fresh = await fetchProfileRow(session.user.id);
        if (fresh) setProfile({ ...merged, ...fresh, email: merged.email, avatar: merged.avatar });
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
    // Admin is decided by the profiles row, which only the database can change.
    isAdmin: profile?.role === 'admin',
    signUp,
    signIn,
    requestPasswordReset,
    signOut,
    updateProfile,
    isSupabaseConfigured,
  };
}
