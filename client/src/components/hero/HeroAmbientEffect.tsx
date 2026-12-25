import { motion } from 'framer-motion';
import type { CampaignVisualEffect } from '../../types';

const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${(i * 19 + 7) % 96}%`,
  size: 4 + (i % 4) * 2,
  duration: 6 + (i % 5) * 1.6,
  delay: (i % 6) * 0.65,
  drift: i % 2 === 0 ? 18 : -18,
}));

export function HeroAmbientEffect({
  effect,
  accentColor = '#38BDF8',
}: {
  effect?: CampaignVisualEffect;
  accentColor?: string;
}) {
  if (!effect || effect === 'none') return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden motion-reduce:hidden"
      aria-hidden="true"
    >
      {PARTICLES.map((p) => {
        if (effect === 'snow') {
          return (
            <motion.span
              key={p.id}
              className="absolute -top-4 rounded-full bg-white/75"
              style={{ left: p.left, width: p.size, height: p.size }}
              animate={{ y: ['0vh', '85vh'], x: [0, p.drift, 0], opacity: [0, 0.85, 0] }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
            />
          );
        }

        if (effect === 'sparkles') {
          return (
            <motion.span
              key={p.id}
              className="absolute rounded-full"
              style={{
                left: p.left,
                top: `${(p.id * 29 + 11) % 88}%`,
                width: p.size + 1,
                height: p.size + 1,
                backgroundColor: p.id % 2 === 0 ? accentColor : '#FDE68A',
                boxShadow: `0 0 12px ${p.id % 2 === 0 ? accentColor : '#FDE68A'}`,
              }}
              animate={{ scale: [0.4, 1.2, 0.4], opacity: [0.15, 0.85, 0.15] }}
              transition={{ duration: 2.6 + (p.id % 3), delay: p.delay, repeat: Infinity }}
            />
          );
        }

        if (effect === 'confetti') {
          const palette = [accentColor, '#38BDF8', '#F59E0B', '#10B981', '#F8FAFC'];
          return (
            <motion.span
              key={p.id}
              className="absolute -top-4 rounded-[2px]"
              style={{
                left: p.left,
                width: p.size + 2,
                height: Math.max(3, p.size - 1),
                backgroundColor: palette[p.id % palette.length],
              }}
              animate={{
                y: ['0vh', '88vh'],
                rotate: [0, 260, 520],
                x: [0, p.drift, 0],
                opacity: [0, 0.75, 0],
              }}
              transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
            />
          );
        }

        // petals
        return (
          <motion.span
            key={p.id}
            className="absolute -top-4 rounded-full"
            style={{
              left: p.left,
              width: p.size + 3,
              height: p.size,
              backgroundColor: p.id % 2 === 0 ? '#F9A8D4' : '#FBCFE8',
            }}
            animate={{
              y: ['0vh', '85vh'],
              x: [0, p.drift * 1.4, 0],
              rotate: [0, 140, 280],
              opacity: [0, 0.65, 0],
            }}
            transition={{ duration: p.duration + 1.5, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        );
      })}
    </div>
  );
}
