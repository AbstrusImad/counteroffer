import { createClient } from 'genlayer-js';
import { testnetBradbury } from 'genlayer-js/chains';

// Live deployed Counteroffer contract on Bradbury Testnet.
export const CONTRACT_ADDRESS =
  '0xF266a7a92451c17D59Fb769248aa90bb08D15aB1' as `0x${string}`;
export const DEPLOY_TX =
  '0x186aebc87da016fd4c3d2fd3705c09d9f8e7e30c1810756da352d5460636646a';
export const EXPLORER = 'https://explorer-bradbury.genlayer.com';
export const FAUCET = 'https://testnet-faucet.genlayer.foundation/';

export const readClient = createClient({ chain: testnetBradbury });

export const makeWalletClient = (account: `0x${string}`) =>
  createClient({ chain: testnetBradbury, account });

export type WalletClient = ReturnType<typeof makeWalletClient>;

// ---- shapes returned by the contract views -----------------------------

export interface OfferSummary {
  buyer: string;
  offer_atto: string;
  decision: 'ACCEPT' | 'REJECT' | 'COUNTER' | string;
  score: number;
  counter_atto: string;
  note: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  seller: string;
  stance: 'firm' | 'balanced' | 'eager' | string;
  list_atto: string;
  status: 'OPEN' | 'SOLD' | string;
  offers: number;
  best_offer_atto: string;
  sold_price_atto: string;
  buyer: string;
  last_decision: string;
  last_note: string;
  recent: OfferSummary[];
}

export interface LedgerEvent {
  listing: string;
  title: string;
  buyer: string;
  offer_atto: string;
  decision: string;
  score: number;
  counter_atto: string;
  note: string;
  sold_price_atto?: string;
}

export interface Stats {
  listings: number;
  open: number;
  offers: number;
  deals: number;
}

// ---- resilient reads ----------------------------------------------------

export async function withRpcRetry<T>(fn: () => Promise<T>, tries = 4): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
      if (!/rate limit|429|timeout|network|fetch|too many/i.test(String(e))) throw e;
      await new Promise((r) => setTimeout(r, 2500 * 2 ** i));
    }
  }
  throw last;
}

function toRecord<T>(value: unknown): T {
  // genlayer-js may return Map instances for dicts.
  if (value instanceof Map) {
    const obj: Record<string, unknown> = {};
    for (const [k, v] of value.entries()) obj[String(k)] = normalize(v);
    return obj as T;
  }
  return value as T;
}

function normalize(value: unknown): unknown {
  if (value instanceof Map) return toRecord(value);
  if (Array.isArray(value)) return value.map(normalize);
  if (typeof value === 'bigint') return value.toString();
  return value;
}

export async function fetchListings(start = 0): Promise<Listing[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_listings',
      args: [start],
    }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map((r) => toRecord<Listing>(r));
}

export async function fetchListing(id: string): Promise<Listing> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_listing',
      args: [id],
    }),
  );
  return toRecord<Listing>(normalize(raw));
}

export async function fetchLedger(start = 0): Promise<LedgerEvent[]> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_ledger',
      args: [start],
    }),
  );
  const arr = (normalize(raw) as unknown[]) ?? [];
  return arr.map((r) => toRecord<LedgerEvent>(r));
}

export async function fetchStats(): Promise<Stats> {
  const raw = await withRpcRetry(() =>
    readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: 'get_stats',
      args: [],
    }),
  );
  return toRecord<Stats>(normalize(raw));
}

// ---- writes -------------------------------------------------------------

export function createListing(
  client: WalletClient,
  title: string,
  description: string,
  listPrice: string,
  reserve: string,
  stance: string,
) {
  return client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: 'create_listing',
    args: [title, description, listPrice, reserve, stance],
    value: 0n,
  });
}

export function makeOffer(
  client: WalletClient,
  listingId: string,
  offerPrice: string,
  pitch: string,
) {
  return client.writeContract({
    address: CONTRACT_ADDRESS,
    functionName: 'make_offer',
    args: [listingId, offerPrice, pitch],
    value: 0n,
  });
}

// ---- transaction polling ------------------------------------------------

const STATUS_NAME: Record<string, string> = {
  '1': 'PENDING',
  '2': 'PROPOSING',
  '3': 'COMMITTING',
  '4': 'REVEALING',
  '5': 'ACCEPTED',
  '6': 'UNDETERMINED',
  '7': 'FINALIZED',
  '8': 'CANCELED',
  '12': 'VALIDATORS_TIMEOUT',
  '13': 'LEADER_TIMEOUT',
};

export const statusName = (s: unknown): string =>
  STATUS_NAME[String(s)] ?? String(s ?? 'PENDING').toUpperCase();

// LEADER_TIMEOUT / VALIDATORS_TIMEOUT are intentionally absent: the network
// rotates the leader and retries, so keep polling through them.
const TERMINAL = new Set(['ACCEPTED', 'FINALIZED', 'UNDETERMINED', 'CANCELED']);

export interface LeaderDraft {
  decision: string;
  score?: number;
  note?: string;
}

function pick(obj: unknown, key: string): unknown {
  if (obj instanceof Map) return obj.get(key);
  if (obj && typeof obj === 'object') return (obj as Record<string, unknown>)[key];
  return undefined;
}

export function extractLeaderDraft(tx: unknown): LeaderDraft | null {
  try {
    const receipts = pick(pick(tx, 'consensus_data'), 'leader_receipt');
    const first = Array.isArray(receipts) ? receipts[0] : receipts;
    const b64 = pick(pick(first, 'eq_outputs'), '0');
    if (typeof b64 !== 'string' || b64.length === 0) return null;
    const text = atob(b64);
    for (let i = text.length - 1; i >= 0; i--) {
      if (text[i] !== '{') continue;
      try {
        const obj = JSON.parse(text.slice(i));
        if (obj && typeof obj === 'object' && 'decision' in obj) return obj as LeaderDraft;
      } catch {
        /* keep scanning */
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function pollUntilDecided(
  client: WalletClient,
  hash: `0x${string}`,
  onUpdate?: (status: string, draft: LeaderDraft | null) => void,
): Promise<{ status: string; draft: LeaderDraft | null }> {
  let draft: LeaderDraft | null = null;
  for (let i = 0; i < 150; i++) {
    const tx = await client
      .getTransaction({ hash } as Parameters<typeof client.getTransaction>[0])
      .catch(() => null);
    const status = statusName(tx ? (tx as { status?: unknown }).status : 'PENDING');
    draft = extractLeaderDraft(tx) ?? draft;
    onUpdate?.(status, draft);
    if (TERMINAL.has(status)) return { status, draft };
    await new Promise((r) => setTimeout(r, 8000));
  }
  return { status: 'TIMEOUT', draft };
}
