'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, type ReactNode } from 'react';
import { X } from './icons';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  width?: number;
}

export function Modal({ open, onClose, title, eyebrow, children, width = 560 }: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="scrim"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="panel modal-card"
            style={{
              width: '100%',
              maxWidth: width,
              maxHeight: '92vh',
              overflowY: 'auto',
              background: 'var(--paper)',
              boxShadow: '8px 8px 0 var(--ink)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                padding: '20px 22px 14px',
                borderBottom: '1.5px solid var(--ink)',
                position: 'sticky',
                top: 0,
                background: 'var(--paper)',
                zIndex: 2,
              }}
            >
              <div>
                {eyebrow && (
                  <div className="eyebrow" style={{ marginBottom: 6 }}>
                    {eyebrow}
                  </div>
                )}
                <h3 style={{ fontSize: 22 }}>{title}</h3>
              </div>
              <button
                onClick={onClose}
                aria-label="Close dialog"
                className="btn btn-sm"
                style={{ minHeight: 34, padding: '6px 8px' }}
              >
                <X size={16} />
              </button>
            </div>
            <div style={{ padding: '20px 22px 24px' }}>{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
