export function toAtto(s: string): bigint {
  const m = s.trim().match(/^(\d+)(?:\.(\d{0,18}))?$/);
  if (!m) return 0n;
  return BigInt(m[1]) * 10n ** 18n + BigInt((m[2] ?? '').padEnd(18, '0') || '0');
}

export function fromAtto(v: string | bigint, maxFrac = 4): string {
  const n = typeof v === 'bigint' ? v : BigInt(v || '0');
  const whole = n / 10n ** 18n;
  const frac = (n % 10n ** 18n)
    .toString()
    .padStart(18, '0')
    .slice(0, maxFrac)
    .replace(/0+$/, '');
  return frac ? `${whole}.${frac}` : whole.toString();
}

export const shortAddr = (a: string): string =>
  a && a.length > 12 ? `${a.slice(0, 6)}\u2026${a.slice(-4)}` : a;

export function isValidAmount(s: string): boolean {
  return /^\d+(\.\d{1,18})?$/.test(s.trim()) && toAtto(s) > 0n;
}

export function decisionLabel(d: string): string {
  switch ((d || '').toUpperCase()) {
    case 'ACCEPT':
      return 'Accepted';
    case 'REJECT':
      return 'Rejected';
    case 'COUNTER':
      return 'Countered';
    default:
      return d || 'Pending';
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
