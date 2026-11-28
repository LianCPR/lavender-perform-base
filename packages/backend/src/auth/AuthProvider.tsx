import type { Session } from '@supabase/supabase-js';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { getSupabaseClient } from '../client';
import type { Database } from '../database.types';
import { getAuthRedirectUrl, isBackendConfigured } from '../env';
import { describeAuthError, normalizeEmail, validateEmail, validatePassword } from './validation';

export type ProfileVisibility = 'private' | 'followers' | 'public';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string | null;
  username: string | null;
  bio: string | null;
  avatarUrl: string | null;
  /** ISO date from the profile row, or the auth account creation date. */
  joinedAt: string | null;
  visibility: ProfileVisibility;
}

export interface AuthProfilePatch {
  displayName?: string | null;
  username?: string | null;
  bio?: string | null;
  avatarUrl?: string | null;
  visibility?: ProfileVisibility;
}

export interface SignUpResult {
  ok: boolean;
  /** Supabase project requires email confirmation before the first sign-in. */
  needsConfirmation: boolean;
}

export interface AuthContextValue {
  /** False when no Supabase URL/key is configured: guest mode stays local. */
  configured: boolean;
  initializing: boolean;
  user: AuthUser | null;
  /** True after following a password-recovery link; show "set a new password". */
  recoveryMode: boolean;
  error: string | null;
  clearError: () => void;
  signIn: (email: string, password: string) => Promise<boolean>;
  signUp: (email: string, password: string, displayName?: string) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<boolean>;
  updatePassword: (password: string) => Promise<boolean>;
  /** Kept for older callers; delegates to `updateProfile`. */
  updateDisplayName: (displayName: string) => Promise<boolean>;
  updateProfile: (patch: AuthProfilePatch) => Promise<boolean>;
  dismissRecovery: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface ProfileFields {
  displayName: string | null;
  username: string | null;
  bio: string | null;
  avatarUrl: string | null;
  joinedAt: string | null;
  visibility: ProfileVisibility;
}

const EMPTY_PROFILE: ProfileFields = {
  displayName: null,
  username: null,
  bio: null,
  avatarUrl: null,
  joinedAt: null,
  visibility: 'private',
};

function visibilityFrom(value: unknown): ProfileVisibility {
  return value === 'public' || value === 'followers' ? value : 'private';
}

function profileFromRow(value: unknown): ProfileFields {
  const row = (value ?? {}) as {
    display_name?: string | null;
    username?: string | null;
    bio?: string | null;
    avatar_url?: string | null;
    created_at?: string | null;
    visibility?: string | null;
  };
  return {
    displayName: row.display_name ?? null,
    username: row.username ?? null,
    bio: row.bio ?? null,
    avatarUrl: row.avatar_url ?? null,
    joinedAt: row.created_at ?? null,
    visibility: visibilityFrom(row.visibility),
  };
}

function toUser(session: Session | null, profile: ProfileFields): AuthUser | null {
  if (!session?.user) return null;
  return {
    id: session.user.id,
    email: session.user.email ?? '',
    displayName: profile.displayName,
    username: profile.username,
    bio: profile.bio,
    avatarUrl: profile.avatarUrl,
    joinedAt: profile.joinedAt ?? session.user.created_at ?? null,
    visibility: profile.visibility,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const supabase = useMemo(() => getSupabaseClient(), []);
  const configured = isBackendConfigured();
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<ProfileFields>(EMPTY_PROFILE);
  const [initializing, setInitializing] = useState(Boolean(supabase));
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setInitializing(false);
      return;
    }
    let active = true;

    void supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        setInitializing(false);
      })
      .catch(() => {
        if (active) setInitializing(false);
      });

    const { data } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true);
      if (event === 'SIGNED_OUT') {
        setRecoveryMode(false);
        setProfile(EMPTY_PROFILE);
      }
      setSession(nextSession);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [supabase]);

  const userId = session?.user.id ?? null;

  // Profile fields live in `profiles`; the session only carries auth data.
  // `select('*')` keeps older projects working before the profile migration is
  // applied: missing columns simply arrive as undefined.
  useEffect(() => {
    if (!supabase || !userId) {
      setProfile(EMPTY_PROFILE);
      return;
    }
    let active = true;
    void supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle()
      .then(({ data }) => {
        if (active) setProfile(profileFromRow(data));
      });
    return () => {
      active = false;
    };
  }, [supabase, userId]);

  const clearError = useCallback(() => setError(null), []);
  const dismissRecovery = useCallback(() => setRecoveryMode(false), []);

  const signIn = useCallback<AuthContextValue['signIn']>(
    async (email, password) => {
      if (!supabase) return false;
      const emailError = validateEmail(email);
      if (emailError) {
        setError(emailError);
        return false;
      }
      if (!password) {
        setError('Enter your password.');
        return false;
      }
      setError(null);
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: normalizeEmail(email),
        password,
      });
      if (signInError) {
        setError(describeAuthError(signInError.message));
        return false;
      }
      return true;
    },
    [supabase],
  );

  const signUp = useCallback<AuthContextValue['signUp']>(
    async (email, password, name) => {
      if (!supabase) return { ok: false, needsConfirmation: false };
      const emailError = validateEmail(email);
      if (emailError) {
        setError(emailError);
        return { ok: false, needsConfirmation: false };
      }
      const passwordError = validatePassword(password);
      if (passwordError) {
        setError(passwordError);
        return { ok: false, needsConfirmation: false };
      }
      setError(null);
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: normalizeEmail(email),
        password,
        options: {
          emailRedirectTo: getAuthRedirectUrl(),
          data: name?.trim() ? { display_name: name.trim() } : undefined,
        },
      });
      if (signUpError) {
        setError(describeAuthError(signUpError.message));
        return { ok: false, needsConfirmation: false };
      }
      return { ok: true, needsConfirmation: !data.session };
    },
    [supabase],
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    setError(null);
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) setError(describeAuthError(signOutError.message));
  }, [supabase]);

  const requestPasswordReset = useCallback<AuthContextValue['requestPasswordReset']>(
    async (email) => {
      if (!supabase) return false;
      const emailError = validateEmail(email);
      if (emailError) {
        setError(emailError);
        return false;
      }
      setError(null);
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        normalizeEmail(email),
        { redirectTo: getAuthRedirectUrl() },
      );
      if (resetError) {
        setError(describeAuthError(resetError.message));
        return false;
      }
      return true;
    },
    [supabase],
  );

  const updatePassword = useCallback<AuthContextValue['updatePassword']>(
    async (password) => {
      if (!supabase) return false;
      const passwordError = validatePassword(password);
      if (passwordError) {
        setError(passwordError);
        return false;
      }
      setError(null);
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError(describeAuthError(updateError.message));
        return false;
      }
      setRecoveryMode(false);
      return true;
    },
    [supabase],
  );

  const updateProfile = useCallback<AuthContextValue['updateProfile']>(
    async (patch) => {
      if (!supabase || !userId) return false;
      const update: Database['public']['Tables']['profiles']['Update'] = {};

      if ('displayName' in patch) {
        const value = patch.displayName?.trim() ?? '';
        if (value.length > 80) {
          setError('Display name must be 80 characters or fewer.');
          return false;
        }
        update.display_name = value || null;
      }

      if ('username' in patch) {
        const value = (patch.username ?? '').trim().replace(/^@/, '').toLowerCase();
        if (value && !/^[a-z0-9_.]{3,30}$/.test(value)) {
          setError('Username must be 3–30 characters using letters, numbers, dots or underscores.');
          return false;
        }
        update.username = value || null;
      }

      if ('bio' in patch) {
        const value = patch.bio?.trim() ?? '';
        if (value.length > 280) {
          setError('Bio must be 280 characters or fewer.');
          return false;
        }
        update.bio = value || null;
      }

      if ('avatarUrl' in patch) {
        const value = patch.avatarUrl?.trim() ?? '';
        if (value && !/^https?:\/\//i.test(value)) {
          setError('Avatar URL must start with http:// or https://.');
          return false;
        }
        update.avatar_url = value || null;
      }

      if ('visibility' in patch) {
        update.visibility = patch.visibility ?? 'private';
      }

      if (Object.keys(update).length === 0) return true;
      setError(null);
      const { data, error: updateError } = await supabase
        .from('profiles')
        .update(update)
        .eq('id', userId)
        .select('*')
        .maybeSingle();
      if (updateError) {
        const message = /duplicate|unique/i.test(updateError.message)
          ? 'That username is already taken.'
          : describeAuthError(updateError.message);
        setError(message);
        return false;
      }
      setProfile((previous) => ({ ...previous, ...profileFromRow(data) }));
      return true;
    },
    [supabase, userId],
  );

  const updateDisplayName = useCallback<AuthContextValue['updateDisplayName']>(
    async (name) => updateProfile({ displayName: name }),
    [updateProfile],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      configured,
      initializing,
      user: toUser(session, profile),
      recoveryMode,
      error,
      clearError,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateDisplayName,
      updateProfile,
      dismissRecovery,
    }),
    [
      configured,
      initializing,
      session,
      profile,
      recoveryMode,
      error,
      clearError,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateDisplayName,
      updateProfile,
      dismissRecovery,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>.');
  return context;
}
