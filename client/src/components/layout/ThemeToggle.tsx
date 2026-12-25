import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { cn } from '../../utils/helpers';

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Passer au thème clair' : 'Passer au thème sombre'}
      title={theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
      className={cn(
        'inline-flex h-9 w-9 items-center justify-center rounded-xl border border-theme bg-[var(--bg-secondary)] text-secondary-theme transition hover:border-electric/50 hover:text-electric dark:hover:border-cyanaccent/50 dark:hover:text-cyanaccent',
        className,
      )}
    >
      {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
