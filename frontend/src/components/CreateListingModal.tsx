'use client';

import { useEffect, useMemo, useState } from 'react';
import { Modal } from './Modal';
import { ConsensusStage } from './ConsensusStage';
import { ArrowRight, AlertTriangle } from './icons';
import { isValidAmount } from '@/lib/format';
import { WalletState } from '@/hooks/useWallet';
import { useTransaction } from '@/hooks/useTransaction';
import { createListing } from '@/lib/contract';
import { useToast } from './Toast';

interface Props {
  open: boolean;
  onClose: () => void;
  wallet: WalletState;
  onBusy: (b: boolean) => void;
  onConfirmed: () => void;
}

const STANCES = [
  { v: 'firm', label: 'Firm', desc: 'Rarely concedes' },
  { v: 'balanced', label: 'Balanced', desc: 'Rewards good cases' },
  { v: 'eager', label: 'Eager', desc: 'Leans to close' },
];

export function CreateListingModal({ open, onClose, wallet, onBusy, onConfirmed }: Props) {
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [list, setList] = useState('');
  const [reserve, setReserve] = useState('');
  const [stance, setStance] = useState('balanced');
  const [confirm, setConfirm] = useState(false);
  const toast = useToast();
  const { state, run, reset } = useTransaction();

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (title && (title.trim().length < 3 || title.trim().length > 80))
      e.title = 'Title must be 3 to 80 characters';
    if (desc && (desc.trim().length < 10 || desc.trim().length > 600))
      e.desc = 'Description must be 10 to 600 characters';
    if (list && !isValidAmount(list)) e.list = 'Enter a positive decimal amount';
    if (reserve && !isValidAmount(reserve)) e.reserve = 'Enter a positive decimal amount';
    if (list && reserve && isValidAmount(list) && isValidAmount(reserve)) {
      if (parseFloat(reserve) > parseFloat(list)) e.reserve = 'Reserve cannot exceed the asking price';
    }
    return e;
  }, [title, desc, list, reserve]);

  const valid =
    title.trim().length >= 3 &&
    desc.trim().length >= 10 &&
    isValidAmount(list) &&
    isValidAmount(reserve) &&
    Object.keys(errors).length === 0;

  const busy = state.phase !== 'idle' && state.phase !== 'error' && state.phase !== 'confirmed';

  const close = () => {
    if (busy) return;
    reset();
    setConfirm(false);
    onClose();
  };

  const resetForm = () => {
    setTitle('');
    setDesc('');
    setList('');
    setReserve('');
    setStance('balanced');
  };

  const submit = async () => {
    if (!wallet.address) return;
    setConfirm(false);
    const tid = toast.push({ kind: 'loading', title: 'Posting listing', message: 'Confirm in your wallet' });
    await run({
      account: wallet.address,
      onBusy,
      send: (c) => createListing(c, title.trim(), desc.trim(), list.trim(), reserve.trim(), stance),
      onConfirmed: () => {
        toast.update(tid, {
          kind: 'success',
          title: 'Listing posted',
          message: `${title.trim()} is live on the desk`,
        });
        onConfirmed();
        resetForm();
      },
    });
  };

  useEffect(() => {
    if (state.phase === 'error') {
      toast.push({
        kind: 'error',
        title: 'Could not post listing',
        message: state.error ?? undefined,
      });
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

  return (
    <Modal open={open} onClose={close} title="Post a listing" eyebrow="Seller desk">
      {busy ? (
        <ConsensusStage status={state.liveStatus || 'PENDING'} draft={null} />
      ) : confirm ? (
        <div>
          <div className="panel" style={{ padding: 16, background: 'var(--paper-2)', marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <AlertTriangle size={18} style={{ color: 'var(--warn)', flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>
                This submits a transaction on Bradbury Testnet. Network fees apply and are
                mostly refunded. Your reserve of {reserve} GEN stays confidential on-chain.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-block" onClick={() => setConfirm(false)}>
              Back
            </button>
            <button className="btn btn-accent btn-block" onClick={submit}>
              Confirm and post <ArrowRight size={15} />
            </button>
          </div>
        </div>
      ) : (
        <div>
          <Field label="Item title" error={errors.title} count={`${title.length}/80`}>
            <input
              className="input"
              value={title}
              maxLength={80}
              placeholder="Vintage field camera"
              onChange={(e) => setTitle(e.target.value)}
            />
          </Field>
          <Field label="Description" error={errors.desc} count={`${desc.length}/600`}>
            <textarea
              className="textarea"
              value={desc}
              maxLength={600}
              placeholder="Condition, provenance, what makes it worth the ask."
              onChange={(e) => setDesc(e.target.value)}
            />
          </Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
            <Field label="Asking price (GEN)" error={errors.list}>
              <input
                className="input"
                value={list}
                inputMode="decimal"
                placeholder="120"
                onChange={(e) => setList(e.target.value)}
              />
            </Field>
            <Field label="Reserve (private)" error={errors.reserve}>
              <input
                className="input"
                value={reserve}
                inputMode="decimal"
                placeholder="90"
                onChange={(e) => setReserve(e.target.value)}
              />
            </Field>
          </div>

          <div className="field">
            <label>Negotiation stance</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
              {STANCES.map((s) => (
                <button
                  key={s.v}
                  type="button"
                  onClick={() => setStance(s.v)}
                  className="panel"
                  style={{
                    padding: '10px 8px',
                    textAlign: 'left',
                    background: stance === s.v ? 'var(--ink)' : 'var(--paper)',
                    color: stance === s.v ? 'var(--paper)' : 'var(--ink)',
                    borderColor: stance === s.v ? 'var(--ink)' : 'var(--line-soft)',
                  }}
                >
                  <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 14 }}>
                    {s.label}
                  </div>
                  <div style={{ fontSize: 11, opacity: 0.75 }}>{s.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <button
            className="btn btn-accent btn-block"
            disabled={!valid || !wallet.address}
            onClick={() => setConfirm(true)}
            style={{ marginTop: 6 }}
          >
            {wallet.address ? 'Review listing' : 'Connect wallet first'}
          </button>
        </div>
      )}
    </Modal>
  );
}

function Field({
  label,
  error,
  count,
  children,
}: {
  label: string;
  error?: string;
  count?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="field">
      <div className="field-row">
        <label>{label}</label>
        {count && <span className="counter">{count}</span>}
      </div>
      {children}
      {error && <span className="field-err">{error}</span>}
    </div>
  );
}
