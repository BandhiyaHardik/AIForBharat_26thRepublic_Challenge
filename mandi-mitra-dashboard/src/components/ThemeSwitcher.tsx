/**
 * Theme Switcher Component
 * Allows users to switch between light, dark, and Republic Day themes
 */

import { useState, type FC } from 'react';
import { Sun, Moon, Flag } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from '../hooks/useTranslation';
import type { ThemeMode } from '../types';

interface ThemeSwitcherProps {
  className?: string;
  showLabel?: boolean;
}

const themeIcons: Record<ThemeMode, LucideIcon> = {
  light: Sun,
  dark: Moon,
  'republic-day': Flag,
};

const themeLabels: Record<ThemeMode, string> = {
  light: 'theme.light',
  dark: 'theme.dark',
  'republic-day': 'theme.republicDay',
};

export const ThemeSwitcher: FC<ThemeSwitcherProps> = ({
  className = '',
  showLabel = true,
}) => {
  const { theme, setTheme } = useTheme();
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const themes: ThemeMode[] = ['light', 'dark', 'republic-day'];
  const CurrentIcon = themeIcons[theme];

  const handleThemeChange = (newTheme: ThemeMode) => {
    setTheme(newTheme);
    setIsOpen(false);
  };

  return (
    <div className={`relative ${className}`}>
      {/* Theme Switcher Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-saffron focus:ring-offset-2"
        aria-label={t('accessibility.toggleTheme')}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <CurrentIcon className="w-4 h-4" />
        {showLabel && (
          <span className="text-sm font-medium">
            {t(themeLabels[theme])}
          </span>
        )}
        <svg
          className={`w-4 h-4 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </button>

      {/* Theme Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-10"
            onClick={() => setIsOpen(false)}
            aria-hidden="true"
          />
          
          {/* Dropdown Menu */}
          <div
            className="absolute top-full mt-2 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 z-20"
            role="listbox"
            aria-label={t('theme.changeTheme')}
          >
            {themes.map((themeOption) => {
              const Icon = themeIcons[themeOption];
              const isSelected = theme === themeOption;
              
              return (
                <button
                  key={themeOption}
                  onClick={() => handleThemeChange(themeOption)}
                  className={`w-full px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-150 flex items-center gap-3 ${
                    isSelected
                      ? 'bg-saffron/10 text-saffron font-medium'
                      : 'text-gray-700 dark:text-gray-300'
                  } ${themeOption === 'republic-day' ? 'border-b border-gray-200 dark:border-gray-700' : ''}`}
                  role="option"
                  aria-selected={isSelected}
                >
                  <Icon className="w-4 h-4" />
                  <span>{t(themeLabels[themeOption])}</span>
                  {isSelected && (
                    <svg
                      className="w-4 h-4 text-saffron ml-auto"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

export default ThemeSwitcher;