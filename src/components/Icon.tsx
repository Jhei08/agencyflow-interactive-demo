const paths = {
  stored: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
  high: 'm4 15 8-8 8 8M4 21l8-8 8 8',
  processed: 'M2 12h5l3-8 4 16 3-8h5',
  duplicates: 'M8 8h12v12H8zM4 15V4h11',
  replays: 'M4 11a8 8 0 1 1 2 7M4 4v7h7',
  errors: 'M12 4 2 21h20L12 4ZM12 10v4m0 3v.3',
  lead: 'M4 21v-3a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v3M7 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M20 7v6m-3-3h6',
  workflow: 'M3 3h6v6H3zM15 15h6v6h-6zM9 6h6a3 3 0 0 1 3 3v6M3 18h7',
  play: 'M6 4 20 12 6 20Z',
  external: 'M8 5h-4v15h15v-4M11 13 21 3M13 3h8v8',
  receive: 'M4 13v7h16v-7M12 3v12m-5-5 5 5 5-5',
  validation: 'M12 2 4 5v6q0 7 8 11 8-4 8-11V5ZM8 11l3 3 5-5',
  scoring: 'M4 19v-5m8 5V5m8 14V9',
  fingerprint: 'M10 3 6 21m12-18-4 18M4 9h17M3 15h17',
  lookup: 'M3 10a7 7 0 1 1 14 0 7 7 0 1 1-14 0m12 5 6 6',
  idempotency: 'M14 12a5 5 0 1 0-2-2L3 19v3h4v-3h3v-3Z',
  deduplication: 'M4 4h3q5 0 5 8t5 8h4M4 20h3q5 0 5-8t5-8h4',
  storage: 'M4 3h13l4 4v14H4ZM8 3v6h8V3M8 21v-7h9v7',
  response: 'M3 10 21 3l-7 18-3-8-8-3Zm8 3L21 3',
  completed: 'm5 12 4 4L19 6',
  failed: 'M6 6l12 12M6 18 18 6',
  skipped: 'M5 12h14',
  pending: 'M12 5v7l4 2',
  processing: 'M20 12a8 8 0 1 1-8-8',
  code: 'm8 6-6 6 6 6m8-12 6 6-6 6M14 3l-4 18',
  arrow: 'M4 12h16m-6-6 6 6-6 6',
  score: 'M3 18a10 10 0 1 1 18 0M12 15l5-6',
  globe: 'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
  table: 'M3 5h18v14H3zM3 10h18M3 15h18M10 10v9',
};
export function Icon({ name, size = 18 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
