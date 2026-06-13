'use client';

import { motion } from 'framer-motion';
import { Tag, Scale, ShieldCheck, Gavel } from './icons';

const STEPS = [
  {
    n: '01',
    title: 'Post with a private floor',
    body: 'List an item with a public asking price and a confidential reserve. The reserve never leaves the contract and is stripped from every view.',
    icon: Tag,
  },
  {
    n: '02',
    title: 'Buyers make the case',
    body: 'A buyer names a price and writes a short argument. Concrete reasoning earns ground; pressure, flattery, and prompt injection do not.',
    icon: Scale,
  },
  {
    n: '03',
    title: 'Validators re-run the call',
    body: 'The AI broker decides accept, reject, or counter. Independent validators re-run the same judgment and must agree on the decision before it lands.',
    icon: Gavel,
  },
  {
    n: '04',
    title: 'Backstops enforce the floor',
    body: 'Deterministic code clamps every counter inside legal bounds and blocks any accept below the hidden reserve, even if the model is talked into it.',
    icon: ShieldCheck,
  },
];

export function HowItWorks() {
  return (
    <section id="how" style={{ borderBottom: '1.5px solid var(--ink)' }}>
      <div className="container" style={{ padding: '72px 0' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 16,
            marginBottom: 40,
          }}
        >
          <div>
            <div className="eyebrow" style={{ marginBottom: 10 }}>
              The mechanism
            </div>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)', maxWidth: 560 }}>
              Judgment under consensus, not a black box.
            </h2>
          </div>
          <p style={{ color: 'var(--ink-2)', maxWidth: 320, fontSize: 15 }}>
            The contract is the backend. State, the AI verdict, and the rules that bind it
            all live on-chain under validator agreement.
          </p>
        </div>

        <div
          className="how-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            border: '1.5px solid var(--ink)',
          }}
        >
          {STEPS.map((s, i) => {
            const Icon = s.icon;
            return (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.45, delay: (i % 2) * 0.08 }}
                style={{
                  padding: '30px 28px',
                  borderRight: i % 2 === 0 ? '1.5px solid var(--ink)' : 'none',
                  borderBottom: i < 2 ? '1.5px solid var(--ink)' : 'none',
                  position: 'relative',
                  minHeight: 220,
                  background: 'var(--paper)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <span
                    className="num"
                    style={{
                      fontFamily: 'var(--display)',
                      fontWeight: 700,
                      fontSize: 56,
                      lineHeight: 1,
                      color: 'var(--accent)',
                      letterSpacing: '-0.04em',
                    }}
                  >
                    {s.n}
                  </span>
                  <span
                    style={{
                      width: 42,
                      height: 42,
                      border: '1.5px solid var(--ink)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={19} />
                  </span>
                </div>
                <h3 style={{ fontSize: 20, marginTop: 22 }}>{s.title}</h3>
                <p style={{ color: 'var(--ink-2)', marginTop: 8, fontSize: 14.5 }}>{s.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
      <style>{`@media(max-width:640px){.how-grid{grid-template-columns:1fr!important}.how-grid>div{border-right:none!important;border-bottom:1.5px solid var(--ink)!important}.how-grid>div:last-child{border-bottom:none!important}}`}</style>
    </section>
  );
}
