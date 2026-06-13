'use client';

import { motion } from 'framer-motion';
import { LedgerEvent } from '@/lib/contract';
import { fromAtto, shortAddr, decisionLabel } from '@/lib/format';

export function Ledger({ events }: { events: LedgerEvent[] }) {
  if (!events || events.length === 0) return null;
  return (
    <section style={{ borderBottom: '1.5px solid var(--ink)' }}>
      <div className="container" style={{ padding: '64px 0' }}>
        <div className="eyebrow" style={{ marginBottom: 10 }}>
          Settlement ledger
        </div>
        <h2 style={{ fontSize: 'clamp(26px, 3.5vw, 38px)', marginBottom: 28 }}>
          Every verdict, on the record.
        </h2>

        <div className="panel" style={{ background: 'var(--paper)', overflow: 'hidden' }}>
          {events.slice(0, 12).map((e, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, delay: Math.min(i, 6) * 0.04 }}
              style={{
                display: 'grid',
                gridTemplateColumns: '88px 1fr auto',
                gap: 14,
                alignItems: 'center',
                padding: '14px 18px',
                borderBottom: i < Math.min(events.length, 12) - 1 ? '1.5px solid var(--line-soft)' : 'none',
              }}
            >
              <span className="mono" style={{ fontSize: 12, color: 'var(--ink-3)' }}>
                {e.listing}
              </span>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontFamily: 'var(--display)', fontSize: 15 }}>
                  {e.title}
                </div>
                <div
                  className="mono"
                  style={{ fontSize: 12, color: 'var(--ink-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                >
                  {shortAddr(e.buyer)} offered {fromAtto(e.offer_atto)} GEN
                  {e.sold_price_atto && ` / sold ${fromAtto(e.sold_price_atto)} GEN`}
                  {e.decision === 'COUNTER' && e.counter_atto !== '0' && ` / counter ${fromAtto(e.counter_atto)} GEN`}
                </div>
              </div>
              <span className={`chip chip-${(e.decision || '').toLowerCase()}`}>
                {decisionLabel(e.decision)}
              </span>
            </motion.div>
          ))}
        </div>
      </div>
      <style>{`@media(max-width:560px){.container .panel [style*="grid-template-columns: 88px"]{grid-template-columns:1fr auto!important}}`}</style>
    </section>
  );
}
