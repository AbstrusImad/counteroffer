# Counteroffer

**An on-chain AI broker that negotiates prices under GenLayer validator consensus.**

Counteroffer is a price-negotiation desk where the AI judgment *is* the on-chain
settlement. A seller posts an item with a public asking price and a confidential
reserve. A buyer names a price and writes a short case. An injection-resistant AI
broker decides **ACCEPT**, **REJECT**, or **COUNTER**, and multiple validators
independently re-run the same judgment until they agree. Deterministic code then
enforces the rules the model can never break: it clamps every counter inside legal
bounds and blocks any accept below the hidden reserve. The verdict settles on-chain.

- Live dApp: https://abstrusimad.github.io/counteroffer/
- Contract (Bradbury Testnet): [`0xF266a7a92451c17D59Fb769248aa90bb08D15aB1`](https://explorer-bradbury.genlayer.com/address/0xF266a7a92451c17D59Fb769248aa90bb08D15aB1)
- Network: GenLayer Bradbury Testnet (chain id 4221)

---

## Why this needs GenLayer

A normal backend could run an LLM and return a price, but nobody could verify the
decision was fair, reproducible, or free of tampering. Counteroffer puts the
negotiation under consensus instead:

- The **leader** runs the broker prompt and proposes a decision plus a persuasion
  score.
- Every **validator** re-runs the exact same judgment. The transaction only lands
  when they agree on the **decision** field exactly and on the **score** within a
  defined tolerance (the `validator_fn` in `_broker`).
- Because the LLM output differs slightly per validator, the contract never wraps
  the call in `strict_eq`. It uses a custom validator via `gl.vm.run_nondet_unsafe`,
  comparing the fields that drive state exactly and the soft fields with tolerance.

The equivalence principle is the heart of the design: subjective judgment becomes a
reproducible, auditable settlement that no single party controls.

## Architecture

```
                         GenLayer Bradbury Testnet
+-----------------------------------------------------------------+
|  Counteroffer (Intelligent Contract  =  the backend)            |
|                                                                 |
|   storage:  listings (TreeMap)   listing_ids (DynArray)         |
|             ledger (DynArray)    seq / total_offers / deals     |
|                                                                 |
|   create_listing()  -> deterministic validation + store         |
|   make_offer()      -> guards -> AI broker (consensus) ->        |
|                        deterministic backstops -> settle state   |
|                                                                 |
|   _broker():  leader_fn (exec_prompt)  +  validator_fn          |
|               (re-run, exact decision match, score tolerance)   |
|                                                                 |
|   views:  get_listings / get_listing / get_ledger / get_stats   |
|           (the confidential reserve is stripped from all of em) |
+-----------------------------------------------------------------+
                              ^   reads (paged, 95s poll)
                              |   writes (genlayer-js)
+-----------------------------------------------------------------+
|  Static SPA (Next.js, GitHub Pages)                             |
|   wallet, polling, consensus theater, derived stats, previews   |
+-----------------------------------------------------------------+
```

There is no server and no database. The contract owns all authoritative state; the
frontend is a pure static client that talks to the chain through `genlayer-js`.

## Contract methods

| Method | Kind | Signature | Notes |
| --- | --- | --- | --- |
| `create_listing` | write | `(title: str, description: str, list_price: str, reserve: str, stance: str) -> str` | Deterministic. Validates input, stores the listing, returns its id. The reserve is stored but never returned. |
| `make_offer` | write | `(listing_id: str, offer_price: str, pitch: str) -> None` | The AI write. Guards, then one consensus round, then deterministic backstops, then state settlement. |
| `get_listings` | view | `(start: u256) -> list` | Newest-first page of up to 20 listings, reserve stripped. |
| `get_listing` | view | `(listing_id: str) -> dict` | One listing, reserve stripped. |
| `get_ledger` | view | `(start: u256) -> list` | Newest-first page of settlement events. |
| `get_stats` | view | `() -> dict` | `{ listings, open, offers, deals }`. |

### Consensus design in `make_offer`

1. **Deterministic guards** reject unknown or closed listings and malformed input
   before any LLM round is spent.
2. **One consensus round** (`_broker`) returns `{ decision, score, note }`. The
   prompt treats the buyer case as untrusted data and instructs the model to reject
   any attempt to override the rules or reveal the reserve.
3. **Deterministic backstops** run after consensus: an `ACCEPT` below the hidden
   reserve is downgraded to a `COUNTER`, and every counter price is computed in code
   (never by the model) inside `(max(offer, reserve), list_price]`, scaled by the
   persuasion score.
4. **State settlement**: the listing updates, a settlement event is appended to the
   ledger, and an accepted offer marks the listing `SOLD`.

The persuasion score earns a buyer a counter closer to their offer, but the reserve
floor is enforced by code, not by the prompt. Prompt rules deter; code rules enforce.

## Frontend

- **Stack**: Next.js 14 (App Router, static export), TypeScript, Framer Motion,
  `genlayer-js`, hand-written CSS design system, `lucide-react` icons.
- **Design**: a Swiss-grid, light art direction. Warm paper background, a single
  signal-red accent, exposed hairline grid rules, sharp corners, tabular numerals,
  Space Grotesk and Manrope with a Space Mono detail face. No gradients, no emojis.
- **Key UX**: a live hero canvas plotting two converging negotiation curves; a
  four-cell mechanism grid; a live listing desk that reads real chain state; and a
  consensus stage that turns the multi-minute AI round into staged theater, peeking
  the leader's draft verdict while validators seal it.
- **Resilience**: reads are paged and polled every 95 seconds, polling pauses while
  a transaction is in flight, RPC calls retry with exponential backoff, and a failed
  read swaps only the data section to an error card while the rest of the page keeps
  rendering.

## Quick start

```bash
# contract lint
pip install genvm-linter
genvm-lint lint contracts/contract.py

# frontend
cd frontend
npm install
npm run dev      # http://localhost:3000
npm run build    # static export to frontend/out
```

## Deploy your own

```bash
genlayer network set testnet-bradbury
genlayer account                     # fund the address from the faucet first
genlayer deploy --contract contracts/contract.py
genlayer call <address> get_stats    # confirm the deploy is readable
```

Claim test GEN at https://testnet-faucet.genlayer.foundation/ before deploying. The
faucet is manual and protected by Cloudflare. After deploying, put the new address in
`frontend/src/lib/contract.ts`, rebuild, and run `npm run deploy` to publish the
static site to GitHub Pages.

## License

MIT.
