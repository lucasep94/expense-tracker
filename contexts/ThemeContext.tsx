'use client';

import { createContext, useContext, useEffect, useState, useCallback } from 'react';

type ThemeChoice = 'light' | 'dark' | 'system';

interface ThemeContextValue {
  theme: ThemeChoice;
  resolvedTheme: 'light' | 'dark';
  setTheme: (t: ThemeChoice) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyClass(resolved: 'light' | 'dark') {
  if (resolved === 'dark') {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

function updateMetaThemeColor(resolved: 'light' | 'dark') {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#141414' : '#ffffff');
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeChoice>('system');
  const [resolvedTheme, setResolvedTheme] = useState<'light' | 'dark'>('light');

  useEffect(() => {
    const stored = localStorage.getItem('theme') as ThemeChoice | null;
    const choice: ThemeChoice =
      stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
    setThemeState(choice);

    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const resolved: 'light' | 'dark' = choice === 'system' ? (mql.matches ? 'dark' : 'light') : choice;
    setResolvedTheme(resolved);
    applyClass(resolved);
    updateMetaThemeColor(resolved);

    const handler = (e: MediaQueryListEvent) => {
      setThemeState(prev => {
        if (prev === 'system') {
          const r: 'light' | 'dark' = e.matches ? 'dark' : 'light';
          setResolvedTheme(r);
          applyClass(r);
          updateMetaThemeColor(r);
        }
        return prev;
      });
    };
    mql.addEventListener('change', handler);
    return () => mql.removeEventListener('change', handler);
  }, []);

  const setTheme = useCallback((t: ThemeChoice) => {
    localStorage.setItem('theme', t);
    setThemeState(t);
    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const r: 'light' | 'dark' = t === 'system' ? (mql.matches ? 'dark' : 'light') : t;
    setResolvedTheme(r);
    applyClass(r);
    updateMetaThemeColor(r);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
