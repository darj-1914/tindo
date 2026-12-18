interface Props {
  className?: string;
}

export function MarcaTindo({ className }: Props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4 10.5h16v8.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M2.5 7.5h19v3h-19z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M12 7.5v12.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 7.5C12 7.5 10.8 3 8.4 3 6.7 3 5.8 4.4 5.8 5.4c0 1.4 1.4 2.1 3 2.1z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path
        d="M12 7.5C12 7.5 13.2 3 15.6 3c1.7 0 2.6 1.4 2.6 2.4 0 1.4-1.4 2.1-3 2.1z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
