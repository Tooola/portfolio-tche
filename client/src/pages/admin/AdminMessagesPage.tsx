import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Mail, MailOpen, Archive, Trash2 } from 'lucide-react';
import { adminApi } from '../../services/adminApi';
import { Modal } from '../../components/ui/Modal';
import { Button } from '../../components/ui/Button';
import { Skeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../context/ToastContext';
import { cn, formatDateTimeFr } from '../../utils/helpers';
import type { ContactMessage, MessageStatus } from '../../types';

export function AdminMessagesPage() {
  const qc = useQueryClient();
  const toast = useToast();
  const [filter, setFilter] = useState<'all' | MessageStatus>('all');
  const [selected, setSelected] = useState<ContactMessage | null>(null);

  const { data: messages, isLoading } = useQuery({
    queryKey: ['admin-messages', filter],
    queryFn: () => adminApi.listMessages(filter),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: MessageStatus }) =>
      adminApi.updateMessageStatus(id, status),
    onSuccess: (res) => {
      void qc.invalidateQueries({ queryKey: ['admin-messages'] });
      void qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      if (selected && selected._id === res.data._id) setSelected(res.data);
      toast.success('Statut du message mis à jour.');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteMessage(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-messages'] });
      void qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      setSelected(null);
      toast.success('Message supprimé.');
    },
  });

  const openMessage = (msg: ContactMessage) => {
    setSelected(msg);
    if (msg.status === 'unread') {
      statusMutation.mutate({ id: msg._id, status: 'read' });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold sm:text-3xl">Boîte de réception</h1>
        <p className="mt-1 text-sm text-muted">
          Messages envoyés via le formulaire de contact public et persistés dans MongoDB.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['all', 'Tous'],
            ['unread', 'Non lus'],
            ['read', 'Lus'],
            ['archived', 'Archivés'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            onClick={() => setFilter(val)}
            className={cn(
              'rounded-xl border px-3.5 py-2 text-xs font-medium transition',
              filter === val
                ? 'border-electric bg-electric text-white'
                : 'border-theme bg-[var(--bg-secondary)] text-secondary-theme hover:border-electric/45',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : !messages || messages.length === 0 ? (
        <div className="surface-card rounded-2xl py-16 text-center text-sm text-muted">
          Aucun message dans cette vue.
        </div>
      ) : (
        <div className="surface-card divide-y divide-[var(--border-subtle)] overflow-hidden rounded-2xl">
          {messages.map((msg) => (
            <button
              key={msg._id}
              type="button"
              onClick={() => openMessage(msg)}
              className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-500/[0.04]"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div className="mt-1">
                  {msg.status === 'unread' ? (
                    <Mail className="h-4 w-4 text-electric dark:text-cyanaccent" />
                  ) : (
                    <MailOpen className="h-4 w-4 text-muted" />
                  )}
                </div>
                <div className="min-w-0">
                  <p
                    className={cn(
                      'truncate text-sm',
                      msg.status === 'unread' ? 'font-bold' : 'font-medium',
                    )}
                  >
                    {msg.subject}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-muted">
                    {msg.name} &lt;{msg.email}&gt;
                  </p>
                  <p className="mt-1 truncate text-xs text-secondary-theme">{msg.message}</p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[11px] text-muted">{formatDateTimeFr(msg.createdAt)}</p>
                <span
                  className={cn(
                    'mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase',
                    msg.status === 'unread'
                      ? 'bg-blue-500/15 text-electric dark:text-cyanaccent'
                      : msg.status === 'archived'
                        ? 'bg-slate-500/15 text-muted'
                        : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
                  )}
                >
                  {msg.status === 'unread' ? 'Non lu' : msg.status === 'archived' ? 'Archivé' : 'Lu'}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.subject || ''}
        description={
          selected ? `De ${selected.name} (${selected.email}) · ${formatDateTimeFr(selected.createdAt)}` : ''
        }
      >
        {selected && (
          <div className="space-y-6">
            <div className="whitespace-pre-line rounded-xl border border-theme bg-[var(--bg-primary)] p-5 text-sm leading-relaxed">
              {selected.message}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-theme pt-4">
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    statusMutation.mutate({
                      id: selected._id,
                      status: selected.status === 'unread' ? 'read' : 'unread',
                    })
                  }
                >
                  {selected.status === 'unread' ? 'Marquer lu' : 'Marquer non lu'}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    statusMutation.mutate({
                      id: selected._id,
                      status: selected.status === 'archived' ? 'read' : 'archived',
                    })
                  }
                >
                  <Archive className="h-3.5 w-3.5" />
                  {selected.status === 'archived' ? 'Désarchiver' : 'Archiver'}
                </Button>
              </div>
              <Button
                size="sm"
                variant="danger"
                onClick={() => {
                  if (window.confirm('Supprimer définitivement ce message ?')) {
                    deleteMutation.mutate(selected._id);
                  }
                }}
              >
                <Trash2 className="h-3.5 w-3.5" /> Supprimer
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
