'use client';

import { createContext, use, useEffect, useReducer, useCallback, useRef } from 'react';
import { LazyMotion, domAnimation } from 'framer-motion';

type ThemeChoice = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: ThemeChoice;
  resolvedTheme: 'light' | 'dark';
  setTheme: (t: ThemeChoice) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeState {
  theme: ThemeChoice;
  resolvedTheme: 'light' | 'dark';
}

type ThemeAction =
  | { type: 'SET'; theme: ThemeChoice; resolved: 'light' | 'dark' }
  | { type: 'SYSTEM_CHANGED'; resolved: 'light' | 'dark' };

function themeReducer(state: ThemeState, action: ThemeAction): ThemeState {
  switch (action.type) {
    case 'SET':
      return { theme: action.theme, resolvedTheme: action.resolved };
    case 'SYSTEM_CHANGED':
      if (state.theme !== 'system') return state;
      return { ...state, resolvedTheme: action.resolved };
  }
}

function resolveChoice(choice: ThemeChoice, mql: MediaQueryList): 'light' | 'dark' {
  return choice === 'system' ? (mql.matches ? 'dark' : 'light') : choice;
}

function applyTheme(resolved: 'light' | 'dark') {
  if (resolved === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#0a0a0a' : '#f5f5f5');
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [{ theme, resolvedTheme }, dispatch] = useReducer(themeReducer, {
    theme: 'system',
    resolvedTheme: 'light',
  });

  // Keep a ref so the mql handler always reads the latest theme without
  // needing to be re-registered every time theme changes.
  const themeRef = useRef<ThemeChoice>('system');
  themeRef.current = theme;

  useEffect(() => {
    const stored = localStorage.getItem('theme') as ThemeChoice | null;
    const choice: ThemeChoice =
      stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const resolved = resolveChoice(choice, mql);
    dispatch({ type: 'SET', theme: choice, resolved });
    applyTheme(resolved);

    const handler = (e: MediaQueryListEvent) => {
      if (themeRef.current !== 'system') return;
      const r: 'light' | 'dark' = e.matches ? 'dark' : 'light';
      dispatch({ type: 'SYSTEM_CHANGED', resolved: r });
      applyTheme(r);
    };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const setTheme = useCallback((t: ThemeChoice) => {
    localStorage.setItem('theme', t);
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const resolved = resolveChoice(t, mql);
    dispatch({ type: 'SET', theme: t, resolved });
    applyTheme(resolved);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      <LazyMotion features={domAnimation} strict>
        {children}
      </LazyMotion>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = use(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
