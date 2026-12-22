const icon = (path: React.ReactNode) =>
  function Icon({ size = 16 }: { size?: number }) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {path}
      </svg>
    )
  }

export const StudyIcon = icon(<path d="M12 4 2 9l10 5 10-5-10-5ZM6 11.500v5c3.500 3 8.500 3 12 0v-5M22 9v6" />)
export const ProgressIcon = icon(<path d="M4 4h16v16H4zM8 16v-5M12 16V8M16 16v-3" />)
export const StarIcon = icon(<path d="m12 3.500 2.600 5.500 6 .700-4.500 4.100 1.200 5.900L12 16.700l-5.300 3 1.200-5.900-4.500-4.100 6-.700L12 3.500Z" />)
export const CheckIcon = icon(<path d="m4 12.500 5 5L20 6.500" />)
export const CrossIcon = icon(<path d="M6 6l12 12M18 6 6 18" />)
export const AlertIcon = icon(<path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7.500v5.500M12 16.500h.01" />)
export const LockIcon = icon(<path d="M5 10.500h14V20H5zM8 10.500V7.500a4 4 0 0 1 8 0v3" />)
export const ChevronIcon = icon(<path d="m6 9 6 6 6-6" />)
export const ArrowIcon = icon(<path d="M4 12h16M14 6l6 6-6 6" />)
