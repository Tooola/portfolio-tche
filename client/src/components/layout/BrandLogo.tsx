import { useTheme } from '../../context/ThemeContext';
import type { MediaRef, Profile } from '../../types';
import { cn, resolveMediaUrl } from '../../utils/helpers';

export function BrandLogo({
  profile,
  logoOverride,
  subtitle,
  className,
}: {
  profile?: Pick<Profile, 'brandName' | 'logoMarkLetter' | 'logoDark' | 'logoLight'> | null;
  logoOverride?: MediaRef | null;
  subtitle?: string;
  className?: string;
}) {
  const { theme } = useTheme();
  const brandName = profile?.brandName || 'FAYOMI';
  const letter = (profile?.logoMarkLetter || brandName.slice(0, 1) || 'F').toUpperCase();

  const themeLogo =
    theme === 'dark'
      ? profile?.logoDark?.url || profile?.logoLight?.url
      : profile?.logoLight?.url || profile?.logoDark?.url;

  const activeImageUrl = resolveMediaUrl(logoOverride?.url || themeLogo);

  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      {activeImageUrl ? (
        <img
          src={activeImageUrl}
          alt={logoOverride?.alt || brandName}
          className="h-8 max-w-[140px] object-contain"
        />
      ) : (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#38BDF8] text-xs font-extrabold tracking-tight text-white shadow-soft">
          {letter.slice(0, 2)}
        </span>
      )}

      <span className="min-w-0 leading-tight">
        <span className="block max-w-[145px] truncate font-display text-base font-extrabold tracking-[0.06em] sm:max-w-none sm:text-lg">
          {brandName}
        </span>
        {subtitle && (
          <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
