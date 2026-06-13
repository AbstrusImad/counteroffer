'use client';

import { AnimatePresence, motion } from 'framer-motion';
import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AlertTriangle, ArrowUpRight, Check, Loader2, X } from './icons';
import { EXPLORER } from '@/lib/contract';

type ToastKind = 'loading' | 'success' | 'error' | 'info';

interface Toast {
  id: number;
  kind: ToastKind;
  title: string;
  message?: string;
  hash?: string;
}

interface ToastApi {
  push: (t: Omit<Toast, 'id'>) => number;
  update: (id: number, t: Partial<Omit<Toast, 'id'>>) => void;
  dismiss: (id: number) => void;
}

const Ctx = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}

const ICON: Record<ToastKind, ReactNode> = {
  loading: <Loader2 size={17} className="spin" />,
  success: <Check size={17} />,
  error: <AlertTriangle size={17} />,
  info: <ArrowUpRight size={17} />,
};

const ACCENT: Record<ToastKind, string> = {
  loading: 'var(--ink)',
  success: 'var(--ok)',
  error: 'var(--danger)',
  info: 'var(--accent)',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const seq = useRef(0);
  const timers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    if (timers.current[id]) {
      clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const schedule = useCallback(
    (id: number, kind: ToastKind) => {
      if (kind === 'success' || kind === 'info') {
        timers.current[id] = setTimeout(() => dismiss(id), 8000);
      }
    },
    [dismiss],
  );

  const push = useCallback(
    (t: Omit<Toast, 'id'>) => {
      const id = ++seq.current;
      setToasts((prev) => [...prev, { ...t, id }]);
      schedule(id, t.kind);
      return id;
    },
    [schedule],
  );

  const update = useCallback(
    (id: number, patch: Partial<Omit<Toast, 'id'>>) => {
      setToasts((prev) =>
        prev.map((x) => (x.id === id ? { ...x, ...patch } : x)),
      );
      if (patch.kind) {
        if (timers.current[id]) clearTimeout(timers.current[id]);
        schedule(id, patch.kind);
      }
    },
    [schedule],
  );

  return (
    <Ctx.Provider value={{ push, update, dismiss }}>
      {children}
      <div
        style={{
          position: 'fixed',
          right: 18,
          bottom: 18,
          zIndex: 120,
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
          maxWidth: 'min(380px, calc(100vw - 36px))',
        }}
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, x: 40, scale: 0.97 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="panel"
              style={{
                padding: '13px 14px',
                display: 'flex',
                gap: 11,
                alignItems: 'flex-start',
                boxShadow: '5px 5px 0 var(--ink)',
                background: 'var(--paper)',
              }}
            >
              <span style={{ color: ACCENT[t.kind], marginTop: 1, flexShrink: 0 }}>
                {ICON[t.kind]}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontFamily: 'var(--display)',
                    fontWeight: 700,
                    fontSize: 14,
                  }}
                >
                  {t.title}
                </div>
                {t.message && (
                  <div style={{ fontSize: 13, color: 'var(--ink-2)', marginTop: 2 }}>
                    {t.message}
                  </div>
                )}
                {t.hash && (
                  <a
                    href={`${EXPLORER}/tx/${t.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontSize: 11.5,
                      color: 'var(--accent)',
                      marginTop: 6,
                      borderBottom: '1px solid var(--accent)',
                    }}
                  >
                    View transaction <ArrowUpRight size={12} />
                  </a>
                )}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--ink-3)',
                  padding: 2,
                  flexShrink: 0,
                }}
              >
                <X size={15} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <style>{`.spin{animation:spin 1s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </Ctx.Provider>
  );
}
