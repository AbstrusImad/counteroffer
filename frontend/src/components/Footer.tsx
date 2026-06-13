'use client';

import { Brand } from './Brand';
import { ArrowUpRight } from './icons';
import { CONTRACT_ADDRESS, DEPLOY_TX, EXPLORER, FAUCET } from '@/lib/contract';
import { shortAddr } from '@/lib/format';

export function Footer() {
  return (
    <footer style={{ background: 'var(--ink)', color: 'var(--paper)' }}>
      <div
        className="container"
        style={{
          padding: '52px 0 36px',
          display: 'grid',
          gridTemplateColumns: '1.4fr 1fr 1fr',
          gap: 32,
        }}
      >
        <div>
          <div style={{ filter: 'invert(1)' }}>
            <Brand />
          </div>
          <p style={{ color: 'rgba(244,242,236,0.65)', fontSize: 14, marginTop: 14, maxWidth: 320 }}>
            An on-chain AI broker that settles price negotiations under GenLayer validator
            consensus. No deposits, no custody.
          </p>
        </div>

        <div>
          <div className="eyebrow" style={{ color: 'rgba(244,242,236,0.5)', marginBottom: 14 }}>
            Resources
          </div>
          <FooterLink href={FAUCET} label="Claim test GEN" />
          <FooterLink href="https://docs.genlayer.com" label="GenLayer docs" />
          <FooterLink href={EXPLORER} label="Block explorer" />
        </div>

        <div>
          <div className="eyebrow" style={{ color: 'rgba(244,242,236,0.5)', marginBottom: 14 }}>
            On-chain
          </div>
          <FooterLink href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`} label={`Contract ${shortAddr(CONTRACT_ADDRESS)}`} />
          <FooterLink href={`${EXPLORER}/tx/${DEPLOY_TX}`} label="Deployment tx" />
        </div>
      </div>
      <div
        className="container"
        style={{
          paddingBottom: 28,
          borderTop: '1px solid rgba(244,242,236,0.16)',
          paddingTop: 18,
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <span className="mono" style={{ fontSize: 12, color: 'rgba(244,242,236,0.5)' }}>
          Bradbury Testnet / settlement is for demonstration
        </span>
        <span className="mono" style={{ fontSize: 12, color: 'rgba(244,242,236,0.5)' }}>
          Built on GenLayer
        </span>
      </div>
    </footer>
  );
}

function FooterLink({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 5,
        color: 'rgba(244,242,236,0.82)',
        fontSize: 14,
        padding: '5px 0',
      }}
    >
      {label} <ArrowUpRight size={13} />
    </a>
  );
}
