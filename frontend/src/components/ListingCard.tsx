'use client';

import { motion } from 'framer-motion';
import { Listing } from '@/lib/contract';
import { fromAtto, shortAddr, decisionLabel } from '@/lib/format';
import { Scale, TrendingUp } from './icons';

const STANCE_LABEL: Record<string, string> = {
  firm: 'Firm seller',
  balanced: 'Balanced seller',
  eager: 'Eager seller',
};

export function ListingCard({
  listing,
  pending,
  flash,
  onOffer,
}: {
  listing: Listing;
  pending?: boolean;
  flash?: boolean;
  onOffer: (l: Listing) => void;
}) {
  const sold = listing.status === 'SOLD';
  const last = listing.recent && listing.recent[0];

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: pending ? 0.6 : 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className={`panel ${flash ? 'flash' : ''}`}
      style={{
        padding: 0,
        background: 'var(--paper)',
        borderStyle: pending ? 'dashed' : 'solid',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <div
        style={{
          padding: '16px 18px',
          borderBottom: '1.5px solid var(--line-soft)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)' }}>
          {listing.id} / {STANCE_LABEL[listing.stance] ?? listing.stance}
        </span>
        <span className={`chip ${sold ? 'chip-sold' : 'chip-open'}`}>
          {sold ? 'Sold' : 'Open'}
        </span>
      </div>

      <div style={{ padding: '18px 18px 0', flex: 1 }}>
        <h3 style={{ fontSize: 21, lineHeight: 1.1 }}>{listing.title}</h3>
        <p
          style={{
            color: 'var(--ink-2)',
            fontSize: 14,
            marginTop: 8,
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {listing.description}
        </p>

        <div
          style={{
            display: 'flex',
            gap: 0,
            marginTop: 16,
            border: '1.5px solid var(--line-soft)',
          }}
        >
          <Figure label="Asking" value={`${fromAtto(listing.list_atto)} GEN`} />
          <Figure
            label="Best offer"
            value={
              listing.best_offer_atto !== '0' ? `${fromAtto(listing.best_offer_atto)} GEN` : '-'
            }
            border
          />
          {sold ? (
            <Figure label="Sold for" value={`${fromAtto(listing.sold_price_atto)} GEN`} border accent />
          ) : (
            <Figure label="Offers" value={String(listing.offers)} border />
          )}
        </div>

        {last && (
          <div
            style={{
              marginTop: 14,
              padding: '12px 12px',
              background: 'var(--paper-2)',
              border: '1px solid var(--line-soft)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <Scale size={13} />
              <span className="eyebrow">Latest verdict</span>
              <span className={`chip chip-${(last.decision || '').toLowerCase()}`} style={{ marginLeft: 'auto' }}>
                {decisionLabel(last.decision)}
              </span>
            </div>
            <p style={{ fontSize: 13, color: 'var(--ink-2)' }}>{last.note}</p>
            {last.decision === 'COUNTER' && last.counter_atto !== '0' && (
              <div
                className="mono"
                style={{ fontSize: 12, marginTop: 8, display: 'flex', alignItems: 'center', gap: 6, color: 'var(--warn)' }}
              >
                <TrendingUp size={13} /> Counter at {fromAtto(last.counter_atto)} GEN
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ padding: 16 }}>
        {sold ? (
          <div
            className="mono"
            style={{ fontSize: 12, color: 'var(--ink-3)', textAlign: 'center' }}
          >
            Closed with {shortAddr(listing.buyer)}
          </div>
        ) : (
          <button className="btn btn-block btn-ink btn-sm" onClick={() => onOffer(listing)}>
            Make an offer
          </button>
        )}
      </div>
    </motion.article>
  );
}

function Figure({
  label,
  value,
  border,
  accent,
}: {
  label: string;
  value: string;
  border?: boolean;
  accent?: boolean;
}) {
  return (
    <div
      style={{
        flex: 1,
        padding: '10px 12px',
        borderLeft: border ? '1.5px solid var(--line-soft)' : 'none',
      }}
    >
      <div className="eyebrow" style={{ fontSize: 10 }}>
        {label}
      </div>
      <div
        className="num"
        style={{
          fontFamily: 'var(--display)',
          fontWeight: 700,
          fontSize: 16,
          marginTop: 3,
          color: accent ? 'var(--accent)' : 'var(--ink)',
        }}
      >
        {value}
      </div>
    </div>
  );
}
