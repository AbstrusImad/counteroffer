'use client';

import { useEffect, useMemo, useState } from 'react';
import { Modal } from './Modal';
import { ConsensusStage } from './ConsensusStage';
import { ArrowRight, AlertTriangle, Check, ArrowUpRight } from './icons';
import { Listing, EXPLORER, makeOffer } from '@/lib/contract';
import { fromAtto, isValidAmount, decisionLabel } from '@/lib/format';
import { WalletState } from '@/hooks/useWallet';
import { useTransaction } from '@/hooks/useTransaction';
import { useToast } from './Toast';

interface Props {
  listing: Listing | null;
  onClose: () => void;
  wallet: WalletState;
  onBusy: (b: boolean) => void;
  onConfirmed: () => void;
}

export function OfferModal({ listing, onClose, wallet, onBusy, onConfirmed }: Props) {
  const [price, setPrice] = useState('');
  const [pitch, setPitch] = useState('');
  const [confirm, setConfirm] = useState(false);
  const toast = useToast();
  const { state, run, reset } = useTransaction();

  useEffect(() => {
    if (listing) {
      setPrice('');
      setPitch('');
      setConfirm(false);
      reset();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listing?.id]);

  const errors = useMemo(() => {
    const e: Record<string, string> = {};
    if (price && !isValidAmount(price)) e.price = 'Enter a positive decimal amount';
    if (pitch && (pitch.trim().length < 1 || pitch.trim().length > 600))
      e.pitch = 'Your case must be 1 to 600 characters';
    return e;
  }, [price, pitch]);

  const valid = isValidAmount(price) && pitch.trim().length >= 1 && Object.keys(errors).length === 0;
  const busy = state.phase !== 'idle' && state.phase !== 'error' && state.phase !== 'confirmed';

  useEffect(() => {
    if (state.phase === 'error') {
      toast.push({ kind: 'error', title: 'Offer failed', message: state.error ?? undefined });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

  const close = () => {
    if (busy) return;
    reset();
    onClose();
  };

  const submit = async () => {
    if (!wallet.address || !listing) return;
    setConfirm(false);
    const tid = toast.push({
      kind: 'loading',
      title: 'Submitting offer',
      message: 'Confirm in your wallet',
    });
    await run({
      account: wallet.address,
      onBusy,
      send: (c) => makeOffer(c, listing.id, price.trim(), pitch.trim()),
      onConfirmed: (_status, draft) => {
        toast.update(tid, {
          kind: 'success',
          title: `Broker ${decisionLabel(draft?.decision ?? '').toLowerCase() || 'responded'}`,
          message: draft?.note,
          hash: state.hash ?? undefined,
        });
        onConfirmed();
      },
    });
  };

  return (
    <Modal
      open={!!listing}
      onClose={close}
      title={busy || state.phase === 'confirmed' ? 'The desk is deliberating' : 'Make an offer'}
      eyebrow={listing ? `${listing.id} / ${listing.title}` : ''}
    >
      {!listing ? null : busy ? (
        <ConsensusStage status={state.liveStatus || 'PENDING'} draft={state.draft} />
      ) : state.phase === 'confirmed' ? (
        <Outcome listing={listing} draft={state.draft} hash={state.hash} onClose={close} />
      ) : confirm ? (
        <div>
          <div className="panel" style={{ padding: 16, background: 'var(--paper-2)', marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 10 }}>
              <AlertTriangle size={18} style={{ color: 'var(--warn)', flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: 14, color: 'var(--ink-2)' }}>
                This submits a transaction on Bradbury Testnet and triggers a real AI
                consensus round (one to five minutes). Network fees apply and are mostly
                refunded. Continue?
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-block" onClick={() => setConfirm(false)}>
              Back
            </button>
            <button className="btn btn-accent btn-block" onClick={submit}>
              Confirm offer <ArrowRight size={15} />
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div
            className="panel"
            style={{
              padding: 14,
              background: 'var(--paper-2)',
              marginBottom: 18,
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <div>
              <div className="eyebrow">Asking price</div>
              <div className="num" style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 22 }}>
                {fromAtto(listing.list_atto)} GEN
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div className="eyebrow">Seller stance</div>
              <div style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 16, textTransform: 'capitalize' }}>
                {listing.stance}
              </div>
            </div>
          </div>

          <div className="field">
            <div className="field-row">
              <label>Your offer (GEN)</label>
            </div>
            <input
              className="input"
              value={price}
              inputMode="decimal"
              placeholder="95"
              onChange={(e) => setPrice(e.target.value)}
            />
            {errors.price && <span className="field-err">{errors.price}</span>}
          </div>

          <div className="field">
            <div className="field-row">
              <label>Make your case</label>
              <span className="counter">{pitch.length}/600</span>
            </div>
            <textarea
              className="textarea"
              value={pitch}
              maxLength={600}
              placeholder="Give the broker concrete reasons: comparable prices, readiness to transact, why this offer is fair. Pressure and flattery will not move it."
              onChange={(e) => setPitch(e.target.value)}
            />
            {errors.pitch && <span className="field-err">{errors.pitch}</span>}
          </div>

          <button
            className="btn btn-accent btn-block"
            disabled={!valid || !wallet.address}
            onClick={() => setConfirm(true)}
          >
            {wallet.address ? 'Review offer' : 'Connect wallet first'}
          </button>
        </div>
      )}
    </Modal>
  );
}

function Outcome({
  listing,
  draft,
  hash,
  onClose,
}: {
  listing: Listing;
  draft: { decision: string; score?: number; note?: string } | null;
  hash: string | null;
  onClose: () => void;
}) {
  const decision = (draft?.decision ?? '').toUpperCase();
  const color =
    decision === 'ACCEPT' ? 'var(--ok)' : decision === 'REJECT' ? 'var(--danger)' : 'var(--warn)';

  return (
    <div style={{ textAlign: 'center' }}>
      <span
        style={{
          width: 58,
          height: 58,
          border: `1.5px solid ${color}`,
          color,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        <Check size={26} />
      </span>
      <div className="eyebrow" style={{ marginBottom: 6 }}>
        Settled under consensus
      </div>
      <h3 style={{ fontSize: 26 }}>
        Broker {decision ? decisionLabel(decision).toLowerCase() : 'responded'}
      </h3>
      {draft?.note && (
        <p style={{ color: 'var(--ink-2)', maxWidth: 380, margin: '12px auto 0', fontSize: 14.5 }}>
          {draft.note}
        </p>
      )}
      <p className="mono" style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 14 }}>
        The authoritative result is read from the contract. The card on the desk now
        reflects the new state.
      </p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 22 }}>
        {hash && (
          <a
            className="btn btn-sm"
            href={`${EXPLORER}/tx/${hash}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            View transaction <ArrowUpRight size={14} />
          </a>
        )}
        <button className="btn btn-accent btn-sm" onClick={onClose}>
          Done
        </button>
      </div>
    </div>
  );
}
