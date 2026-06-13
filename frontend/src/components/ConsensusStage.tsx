'use client';

import { motion } from 'framer-motion';
import { LeaderDraft } from '@/lib/contract';

const PHASES = [
  { key: 'SUBMITTED', label: 'Offer submitted' },
  { key: 'PROPOSING', label: 'Leader drafting verdict' },
  { key: 'COMMITTING', label: 'Validators re-running' },
  { key: 'REVEALING', label: 'Revealing votes' },
  { key: 'ACCEPTED', label: 'Consensus sealed' },
];

function phaseIndex(status: string): number {
  switch (status) {
    case 'PENDING':
    case 'SUBMITTED':
      return 0;
    case 'PROPOSING':
      return 1;
    case 'COMMITTING':
      return 2;
    case 'REVEALING':
      return 3;
    case 'ACCEPTED':
    case 'FINALIZED':
      return 4;
    case 'LEADER_TIMEOUT':
    case 'VALIDATORS_TIMEOUT':
      return 1;
    default:
      return 0;
  }
}

export function ConsensusStage({
  status,
  draft,
}: {
  status: string;
  draft: LeaderDraft | null;
}) {
  const idx = phaseIndex(status);
  const rotating = status === 'LEADER_TIMEOUT' || status === 'VALIDATORS_TIMEOUT';

  return (
    <div>
      <div
        className="panel"
        style={{
          padding: 24,
          background: 'var(--paper-2)',
          marginBottom: 18,
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', gap: 7, marginBottom: 18 }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <motion.span
              key={i}
              style={{
                width: 11,
                height: 11,
                border: '1.5px solid var(--ink)',
                background: i <= idx ? 'var(--accent)' : 'transparent',
                borderColor: i <= idx ? 'var(--accent)' : 'var(--ink)',
              }}
              animate={i === idx ? { scale: [1, 1.35, 1] } : {}}
              transition={{ repeat: Infinity, duration: 1.1 }}
            />
          ))}
        </div>
        <div
          className="eyebrow"
          style={{ color: rotating ? 'var(--warn)' : 'var(--accent)', marginBottom: 6 }}
        >
          {rotating ? 'Rotating leader, still working' : `Status ${status}`}
        </div>
        <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 21 }}>
          {PHASES[idx].label}
        </div>
        <p style={{ color: 'var(--ink-2)', fontSize: 13.5, marginTop: 8, maxWidth: 360, margin: '8px auto 0' }}>
          An AI write takes one to five minutes on Bradbury. Timeouts are normal: the
          network rotates the leader and keeps going.
        </p>
      </div>

      <div style={{ display: 'grid', gap: 8 }}>
        {PHASES.map((p, i) => (
          <div
            key={p.key}
            className="mono"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 12.5,
              color: i <= idx ? 'var(--ink)' : 'var(--ink-3)',
            }}
          >
            <span
              style={{
                width: 18,
                textAlign: 'center',
                color: i < idx ? 'var(--ok)' : i === idx ? 'var(--accent)' : 'var(--ink-3)',
              }}
            >
              {i < idx ? '\u2713' : i === idx ? '\u203A' : '\u00B7'}
            </span>
            {p.label}
          </div>
        ))}
      </div>

      {draft && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="panel"
          style={{ marginTop: 18, padding: 16, borderColor: 'var(--accent)' }}
        >
          <div className="eyebrow" style={{ marginBottom: 8 }}>
            Leader draft, sealing under consensus
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className={`chip chip-${(draft.decision || '').toLowerCase()}`}>
              {draft.decision}
            </span>
            {typeof draft.score === 'number' && (
              <span className="mono" style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>
                persuasion {draft.score}/100
              </span>
            )}
          </div>
          {draft.note && (
            <p style={{ fontSize: 13.5, color: 'var(--ink-2)', marginTop: 10 }}>{draft.note}</p>
          )}
        </motion.div>
      )}
    </div>
  );
}
