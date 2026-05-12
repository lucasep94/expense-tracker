'use client';

import { useEffect, useReducer, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { createClient } from '@/lib/supabase/client';

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
}

type AuthAction = { type: 'RESOLVED'; session: Session | null };

function authReducer(_: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'RESOLVED':
      return { user: action.session?.user ?? null, session: action.session, loading: false };
  }
}

const initialAuthState: AuthState = { user: null, session: null, loading: true };

export function useAuth() {
  const [{ user, session, loading }, dispatch] = useReducer(authReducer, initialAuthState);
  const supabase = createClient();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      dispatch({ type: 'RESOLVED', session });
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch({ type: 'RESOLVED', session });
    });

    return () => subscription.unsubscribe();
  }, [supabase.auth]);

  const signUp = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ email, password });
    return { data, error };
  }, [supabase.auth]);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return { data, error };
  }, [supabase.auth]);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  }, [supabase.auth]);

  return { user, session, loading, signUp, signIn, signOut };
}
