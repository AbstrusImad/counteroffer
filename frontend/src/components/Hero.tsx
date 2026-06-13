'use client';

import { motion } from 'framer-motion';
import { HeroCanvas } from './HeroCanvas';
import { ArrowRight, Plus, Wallet, ShieldCheck } from './icons';
import { WalletState } from '@/hooks/useWallet';
import { Stats } from '@/lib/contract';

interface HeroProps {
  wallet: WalletState;
  stats: Stats | null;
  onCreate: () => void;
  onBrowse: () => void;
}

export function Hero({ wallet, stats, onCreate, onBrowse }: HeroProps) {
  const figures = [
    { k: 'Listings', v: stats ? stats.listings : '-' },
    { k: 'Open', v: stats ? stats.open : '-' },
    { k: 'Offers brokered', v: stats ? stats.offers : '-' },
    { k: 'Deals settled', v: stats ? stats.deals : '-' },
  ];

  return (
    <section
      id="top"
      style={{ position: 'relative', borderBottom: '1.5px solid var(--ink)', overflow: 'hidden' }}
    >
      <div style={{ position: 'absolute', inset: 0, opacity: 0.9 }}>
        <HeroCanvas />
      </div>
      <div
        className="container"
        style={{ position: 'relative', padding: '92px 0 64px', zIndex: 1 }}
      >
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="chip chip-open"
          style={{ marginBottom: 22 }}
        >
          <span className="dot live" />
          AI broker live on GenLayer Bradbury
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.05 }}
          style={{ fontSize: 'clamp(40px, 7vw, 78px)', maxWidth: 920, lineHeight: 0.98 }}
        >
          Negotiate price with an
          <br />
          <span style={{ color: 'var(--accent)' }}>on-chain AI broker.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.12 }}
          style={{
            fontSize: 'clamp(16px, 2vw, 19px)',
            color: 'var(--ink-2)',
            maxWidth: 600,
            marginTop: 22,
          }}
        >
          Sellers post a listing with a confidential reserve. Buyers argue their case. An
          AI broker decides accept, reject, or counter, and validators independently re-run
          the call until they agree. The verdict settles on-chain.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18 }}
          style={{ display: 'flex', gap: 12, marginTop: 32, flexWrap: 'wrap' }}
        >
          {wallet.address ? (
            <button className="btn btn-accent" onClick={onCreate}>
              <Plus size={16} /> Post a listing
            </button>
          ) : (
            <button className="btn btn-accent" onClick={wallet.connect} disabled={wallet.connecting}>
              <Wallet size={16} /> {wallet.connecting ? 'Connecting' : 'Connect wallet'}
            </button>
          )}
          <button className="btn" onClick={onBrowse}>
            Browse the desk <ArrowRight size={16} />
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.28 }}
          className="panel"
          style={{
            marginTop: 52,
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            background: 'var(--paper)',
            maxWidth: 720,
          }}
        >
          {figures.map((f, i) => (
            <div
              key={f.k}
              style={{
                padding: '18px 16px',
                borderLeft: i === 0 ? 'none' : '1.5px solid var(--line-soft)',
              }}
            >
              <div className="num" style={{ fontFamily: 'var(--display)', fontSize: 30, fontWeight: 700 }}>
                {f.v}
              </div>
              <div className="eyebrow" style={{ marginTop: 4 }}>
                {f.k}
              </div>
            </div>
          ))}
        </motion.div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            marginTop: 20,
            color: 'var(--ink-3)',
            fontSize: 13,
          }}
        >
          <ShieldCheck size={15} />
          No deposits, no custody. You only pay network fees.
        </div>
      </div>
      <style>{`@media(max-width:680px){#top .panel{grid-template-columns:repeat(2,1fr)!important}#top .panel>div:nth-child(3){border-left:none!important}}`}</style>
    </section>
  );
}
