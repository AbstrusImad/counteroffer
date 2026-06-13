'use client';

import { AlertTriangle, Inbox, RefreshCw, Plus, ArrowUpRight } from './icons';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';

export function ListingSkeleton() {
  return (
    <div className="panel" style={{ padding: 20, background: 'var(--paper)' }}>
      <div className="skel" style={{ height: 14, width: '40%', marginBottom: 14 }} />
      <div className="skel" style={{ height: 24, width: '75%', marginBottom: 10 }} />
      <div className="skel" style={{ height: 12, width: '100%', marginBottom: 6 }} />
      <div className="skel" style={{ height: 12, width: '85%', marginBottom: 20 }} />
      <div className="skel" style={{ height: 40, width: '100%' }} />
    </div>
  );
}

export function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div
      className="panel"
      style={{
        padding: '56px 28px',
        textAlign: 'center',
        background: 'var(--paper)',
        gridColumn: '1 / -1',
      }}
    >
      <span
        style={{
          width: 56,
          height: 56,
          border: '1.5px solid var(--ink)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 18,
        }}
      >
        <Inbox size={24} />
      </span>
      <h3 style={{ fontSize: 22 }}>The desk is open and empty</h3>
      <p style={{ color: 'var(--ink-2)', maxWidth: 380, margin: '10px auto 22px' }}>
        No listings yet. Post the first item, set a confidential reserve, and let the AI
        broker field offers.
      </p>
      <button className="btn btn-accent" onClick={onCreate}>
        <Plus size={16} /> Post the first listing
      </button>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      className="panel"
      style={{
        padding: '48px 28px',
        textAlign: 'center',
        background: 'var(--paper)',
        gridColumn: '1 / -1',
        boxShadow: '5px 5px 0 var(--danger)',
      }}
    >
      <span
        style={{
          width: 56,
          height: 56,
          border: '1.5px solid var(--danger)',
          color: 'var(--danger)',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 18,
        }}
      >
        <AlertTriangle size={24} />
      </span>
      <h3 style={{ fontSize: 22 }}>Could not reach the contract</h3>
      <p style={{ color: 'var(--ink-2)', maxWidth: 420, margin: '10px auto 22px' }}>{message}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        <button className="btn" onClick={onRetry}>
          <RefreshCw size={15} /> Retry
        </button>
        <a
          className="btn"
          href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          View on explorer <ArrowUpRight size={15} />
        </a>
      </div>
    </div>
  );
}
