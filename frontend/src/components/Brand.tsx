export function Brand({ size = 30 }: { size?: number }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        style={{ flexShrink: 0 }}
      >
        <rect x="1" y="1" width="30" height="30" stroke="var(--ink)" strokeWidth="1.6" />
        <path d="M6 21 L13 13 L18 18 L26 9" stroke="var(--accent)" strokeWidth="2" fill="none" />
        <circle cx="13" cy="13" r="2" fill="var(--ink)" />
        <circle cx="18" cy="18" r="2" fill="var(--ink)" />
        <circle cx="26" cy="9" r="2.4" fill="var(--accent)" />
      </svg>
      <span
        style={{
          fontFamily: 'var(--display)',
          fontWeight: 700,
          fontSize: size * 0.62,
          letterSpacing: '-0.03em',
        }}
      >
        Counteroffer
      </span>
    </span>
  );
}
