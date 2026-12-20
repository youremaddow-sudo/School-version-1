interface BrandMarkProps {
  size?: number;
  variant?: 'gold' | 'emerald';
}

export function BrandMark({ size = 40, variant = 'gold' }: BrandMarkProps) {
  const stroke = variant === 'gold' ? '#E6C675' : '#064E3B';
  const fillBg =
    variant === 'gold'
      ? 'linear-gradient(145deg, rgba(212,169,74,0.28) 0%, rgba(6,78,59,0.55) 100%)'
      : 'linear-gradient(145deg, rgba(6,78,59,0.12) 0%, rgba(212,169,74,0.18) 100%)';

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-[14px]"
      style={{
        width: size,
        height: size,
        background: fillBg,
        border: variant === 'gold' ? '1px solid rgba(230,198,117,0.5)' : '1px solid rgba(212,169,74,0.45)',
        boxShadow: variant === 'gold' ? '0 8px 20px -8px rgba(0,0,0,0.4)' : 'none',
      }}
      aria-hidden="true"
    >
      <svg
        width={Math.round(size * 0.6)}
        height={Math.round(size * 0.6)}
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Minimal architectural arch framing an open ledger */}
        <path
          d="M5 23V12.5C5 7.25329 9.02944 3 14 3C18.9706 3 23 7.25329 23 12.5V23"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M9 17.5C11.2 16.4 12.9 16.8 14 18C15.1 16.8 16.8 16.4 19 17.5V12.5C16.8 11.4 15.1 11.8 14 13C12.9 11.8 11.2 11.4 9 12.5V17.5Z"
          stroke={stroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M14 13V18" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" />
        <path d="M3.5 23H24.5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="14" cy="7.5" r="1.2" fill={stroke} />
      </svg>
    </div>
  );
}
