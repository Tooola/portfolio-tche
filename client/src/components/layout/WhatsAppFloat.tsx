import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../../utils/helpers';

export function WhatsAppFloat({
  whatsapp,
  enabled,
  defaultMessage,
}: {
  whatsapp?: string;
  enabled?: boolean;
  defaultMessage?: string;
}) {
  if (!enabled || !whatsapp?.trim()) return null;
  const href = buildWhatsAppUrl(whatsapp, defaultMessage);
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contacter sur WhatsApp"
      title="Discuter sur WhatsApp"
      className="fixed bottom-20 right-4 z-40 inline-flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-600 text-white shadow-card transition duration-200 hover:scale-105 hover:bg-emerald-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:bottom-[4.75rem] sm:right-5 sm:h-14 sm:w-14"
    >
      <MessageCircle className="h-6 w-6" />
    </a>
  );
}
