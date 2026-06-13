'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Brand } from './Brand';
import { Wallet, ChevronDown, Copy, Check, ArrowUpRight } from './icons';
import { WalletState } from '@/hooks/useWallet';
import { CONTRACT_ADDRESS, EXPLORER } from '@/lib/contract';
import { copyText, shortAddr } from '@/lib/format';

export function Header({ wallet }: { wallet: WalletState }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const doCopy = async () => {
    if (!wallet.address) return;
    if (await copyText(wallet.address)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 60,
        background: 'rgba(244,242,236,0.86)',
        backdropFilter: 'blur(8px)',
        borderBottom: '1.5px solid var(--ink)',
      }}
    >
      <div
        className="container"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 64,
        }}
      >
        <a href="#top" aria-label="Counteroffer home">
          <Brand />
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            className="chip"
            style={{ borderColor: 'var(--line-soft)' }}
            title="GenLayer Bradbury Testnet"
          >
            <span className={`dot ${wallet.onChain ? 'live' : ''}`} />
            <span className="hide-sm">Bradbury</span>
          </span>

          {!wallet.address ? (
            <button
              className="btn btn-accent btn-sm"
              onClick={wallet.connect}
              disabled={wallet.connecting}
            >
              <Wallet size={15} />
              {wallet.connecting ? 'Connecting' : 'Connect'}
            </button>
          ) : (
            <div style={{ position: 'relative' }}>
              <button
                className="btn btn-sm"
                onClick={() => setOpen((o) => !o)}
                aria-haspopup="true"
                aria-expanded={open}
              >
                <span
                  className="dot"
                  style={{
                    width: 7,
                    height: 7,
                    background: wallet.onChain ? 'var(--accent)' : 'var(--ink-3)',
                  }}
                />
                <span className="mono">{shortAddr(wallet.address)}</span>
                <ChevronDown size={14} />
              </button>
              <AnimatePresence>
                {open && (
                  <>
                    <div
                      style={{ position: 'fixed', inset: 0, zIndex: 1 }}
                      onClick={() => setOpen(false)}
                    />
                    <motion.div
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      className="panel"
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 'calc(100% + 8px)',
                        width: 268,
                        padding: 14,
                        zIndex: 2,
                        background: 'var(--paper)',
                        boxShadow: '5px 5px 0 var(--ink)',
                      }}
                    >
                      <div className="eyebrow" style={{ marginBottom: 6 }}>
                        Connected wallet
                      </div>
                      <div
                        className="mono"
                        style={{ fontSize: 12.5, wordBreak: 'break-all', marginBottom: 10 }}
                      >
                        {wallet.address}
                      </div>
                      {!wallet.onChain && (
                        <div
                          className="mono"
                          style={{
                            fontSize: 11.5,
                            color: 'var(--warn)',
                            marginBottom: 10,
                          }}
                        >
                          Wrong network. Switch to Bradbury.
                        </div>
                      )}
                      <button className="btn btn-sm btn-block" onClick={doCopy} style={{ marginBottom: 8 }}>
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? 'Copied' : 'Copy address'}
                      </button>
                      <a
                        className="btn btn-sm btn-block"
                        href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ marginBottom: 8 }}
                      >
                        Contract <ArrowUpRight size={14} />
                      </a>
                      <button
                        className="btn btn-sm btn-block"
                        onClick={() => {
                          wallet.disconnect();
                          setOpen(false);
                        }}
                      >
                        Disconnect
                      </button>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
      <style>{`@media(max-width:520px){.hide-sm{display:none}}`}</style>
    </header>
  );
}
