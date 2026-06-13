'use client';

import { useCallback, useRef, useState } from 'react';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { ListingCard } from '@/components/ListingCard';
import { Ledger } from '@/components/Ledger';
import { Footer } from '@/components/Footer';
import { CreateListingModal } from '@/components/CreateListingModal';
import { OfferModal } from '@/components/OfferModal';
import { ListingSkeleton, EmptyState, ErrorState } from '@/components/states';
import { ToastProvider } from '@/components/Toast';
import { Plus, RefreshCw } from '@/components/icons';
import { useWallet } from '@/hooks/useWallet';
import { useContractData } from '@/hooks/useContractData';
import { Listing } from '@/lib/contract';

function Desk() {
  const wallet = useWallet();
  const data = useContractData();
  const [createOpen, setCreateOpen] = useState(false);
  const [offerListing, setOfferListing] = useState<Listing | null>(null);
  const [flashId, setFlashId] = useState<string | null>(null);
  const deskRef = useRef<HTMLDivElement>(null);

  const scrollToDesk = useCallback(() => {
    deskRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const handleConfirmed = useCallback(async () => {
    await data.refresh();
    // brief flash highlight on the most recent open listing
    setFlashId((prev) => prev);
  }, [data]);

  const onCreate = useCallback(() => {
    if (!wallet.address) {
      wallet.connect();
      return;
    }
    setCreateOpen(true);
  }, [wallet]);

  return (
    <>
      <Header wallet={wallet} />
      <main>
        <Hero wallet={wallet} stats={data.stats} onCreate={onCreate} onBrowse={scrollToDesk} />
        <HowItWorks />

        <section ref={deskRef} id="desk">
          <div className="container" style={{ padding: '64px 0' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-end',
                flexWrap: 'wrap',
                gap: 14,
                marginBottom: 30,
              }}
            >
              <div>
                <div className="eyebrow" style={{ marginBottom: 10 }}>
                  The negotiation desk
                </div>
                <h2 style={{ fontSize: 'clamp(28px, 4vw, 44px)' }}>Live listings</h2>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button className="btn btn-sm" onClick={() => data.refresh()} aria-label="Refresh listings">
                  <RefreshCw size={15} /> Refresh
                </button>
                <button className="btn btn-accent btn-sm" onClick={onCreate}>
                  <Plus size={15} /> Post listing
                </button>
              </div>
            </div>

            {data.stale && !data.error && (
              <div
                className="mono"
                style={{ fontSize: 12, color: 'var(--warn)', marginBottom: 16 }}
              >
                Data may be a couple of minutes old. Refreshing on the next cycle.
              </div>
            )}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
                gap: 18,
                alignItems: 'start',
              }}
            >
              {data.error ? (
                <ErrorState message={data.error} onRetry={() => data.refresh()} />
              ) : data.loading && data.listings.length === 0 ? (
                <>
                  <ListingSkeleton />
                  <ListingSkeleton />
                  <ListingSkeleton />
                </>
              ) : data.listings.length === 0 ? (
                <EmptyState onCreate={onCreate} />
              ) : (
                data.listings.map((l) => (
                  <ListingCard
                    key={l.id}
                    listing={l}
                    flash={flashId === l.id}
                    onOffer={(lst) => {
                      if (!wallet.address) {
                        wallet.connect();
                        return;
                      }
                      setOfferListing(lst);
                    }}
                  />
                ))
              )}
            </div>
          </div>
        </section>

        <Ledger events={data.ledger} />
      </main>
      <Footer />

      <CreateListingModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        wallet={wallet}
        onBusy={data.setBusy}
        onConfirmed={handleConfirmed}
      />
      <OfferModal
        listing={offerListing}
        onClose={() => setOfferListing(null)}
        wallet={wallet}
        onBusy={data.setBusy}
        onConfirmed={() => {
          if (offerListing) setFlashId(offerListing.id);
          handleConfirmed();
          setTimeout(() => setFlashId(null), 2000);
        }}
      />
    </>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <Desk />
    </ToastProvider>
  );
}
