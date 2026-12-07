import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext.tsx';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  className = '',
  showLabel = false,
}) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to high-contrast dark mode'}
      title={isDark ? 'Switch to Light Mode' : 'Switch to High-Contrast Dark Mode'}
      className={`relative inline-flex items-center gap-2 p-2 rounded-xl transition-all duration-200 border cursor-pointer select-none ${
        isDark
          ? 'bg-[#0E2038] border-[#1E3A5F] text-[#38BDF8] hover:bg-[#132A4A] hover:border-[#38BDF8]/40 shadow-xs'
          : 'bg-white border-[#BAE6FD] text-[#0284C7] hover:bg-[#F0F9FF] hover:border-[#0284C7] shadow-xs'
      } ${className}`}
    >
      <div className="relative w-4 h-4 flex items-center justify-center">
        {isDark ? (
          <Moon className="w-4 h-4 transition-transform duration-200 rotate-0" />
        ) : (
          <Sun className="w-4 h-4 transition-transform duration-200 rotate-0" />
        )}
      </div>

      {showLabel && (
        <span className="text-xs font-semibold">
          {isDark ? 'Dark Mode' : 'Light Mode'}
        </span>
      )}
    </button>
  );
};
