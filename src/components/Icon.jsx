const PATHS = {
  ringkasan: <path d="M3.5 16.5h4v-5h4.5v-4h4.5v-4" />,
  transaksi: <path d="M4 5.5h12M4 10h12M4 14.5h7" />,
  anggaran: <path d="M3 6.5h14M3 13.5h14M12.5 4v5M7 11v5" />,
  lainnya: <path d="M4.5 10h.01M10 10h.01M15.5 10h.01" strokeWidth="2.6" />,
  plus: <path d="M10 4v12M4 10h12" />,
  left: <path d="M12 4.5 6.5 10l5.5 5.5" />,
  right: <path d="M8 4.5 13.5 10 8 15.5" />,
  close: <path d="m5 5 10 10M15 5 5 15" />,
  up: <path d="M10 16V4.5M5 9.5l5-5 5 5" />,
  down: <path d="M10 4v11.5M5 10.5l5 5 5-5" />,
  warning: <path d="M10 3.5 17.5 16h-15zM10 8.5v3.2M10 13.8h.01" />,
  moon: <path d="M16.500 11.800A6.800 6.800 0 0 1 8.200 3.500a6.800 6.800 0 1 0 8.300 8.300z" />,
  sun: (
    <path d="M10 13.300a3.300 3.300 0 1 0 0-6.600 3.300 3.300 0 0 0 0 6.600zM10 2.500v1.300M10 16.200v1.300M2.500 10h1.300M16.200 10h1.300M4.700 4.700l.9.9M14.400 14.400l.9.9M4.700 15.300l.9-.9M14.400 5.600l.9-.9" />
  ),
  search: <path d="M9 14.5a5.5 5.5 0 1 0 0-11 5.5 5.5 0 0 0 0 11zM13 13l4 4" />,
}

export default function Icon({ name, size = 20 }) {
  return (
    <svg
      className="icon"
      viewBox="0 0 20 20"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  )
}
