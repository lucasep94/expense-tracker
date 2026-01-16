"use client";

interface HeaderProps {
  title: string;
  onMenuClick?: () => void;
  onSearchClick?: () => void;
}

export function Header({ title }: HeaderProps) {
  return (
    <header className="flex items-center justify-between px-5 py-4 bg-primary-dark/80 backdrop-blur-md sticky top-0 z-50">
      <h1 className="text-lg font-semibold text-text-primary tracking-tight">
        {title}
      </h1>
    </header>
  );
}
