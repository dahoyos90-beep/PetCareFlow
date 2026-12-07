import type { ReactNode } from 'react';

export type IconName =
  | 'paw'
  | 'owner'
  | 'dog'
  | 'cat'
  | 'other'
  | 'service'
  | 'clock'
  | 'ready'
  | 'delivered'
  | 'cancelled'
  | 'search'
  | 'download'
  | 'whatsapp'
  | 'plus'
  | 'mail'
  | 'printer'
  | 'arrowRight';

const ICONS: Record<IconName, ReactNode> = {
  paw: (
    <>
      <ellipse cx="6.2" cy="8" rx="1.8" ry="2.4" />
      <ellipse cx="11" cy="5.8" rx="1.8" ry="2.4" />
      <ellipse cx="16.8" cy="7.1" rx="1.8" ry="2.4" />
      <ellipse cx="20" cy="11.5" rx="1.5" ry="2" />
      <path d="M12.8 11.2c-2.7 0-7.3 4.4-7.3 7.2 0 2.1 1.8 3.1 3.6 2.5 2.3-.8 4.7-.8 7 0 1.8.6 3.6-.4 3.6-2.5 0-2.8-4.3-7.2-6.9-7.2Z" />
    </>
  ),
  owner: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 21c.7-4.1 3.2-6.2 7.5-6.2s6.8 2.1 7.5 6.2" />
    </>
  ),
  dog: (
    <>
      <path d="m6 8-2.5-3v8.5A8.5 8.5 0 0 0 12 22a8.5 8.5 0 0 0 8.5-8.5V5.8L18 8l-3-2H9L6 8Z" />
      <path d="M9 13h.01M15 13h.01M10 17c1.2 1 2.8 1 4 0" />
    </>
  ),
  cat: (
    <>
      <path d="m5 10-1-6 6 3h4l6-3-1 6a8.5 8.5 0 1 1-14 0Z" />
      <path d="M9 13h.01M15 13h.01M10 17c1.2 1 2.8 1 4 0M4 16l4 1m12-1-4 1" />
    </>
  ),
  other: (
    <>
      <path d="m12 3 2.2 5.2 5.6.5-4.2 3.8 1.2 5.5-4.8-2.9-4.8 2.9 1.2-5.5-4.2-3.8 5.6-.5L12 3Z" />
      <path d="M5 21h14" />
    </>
  ),
  service: (
    <>
      <path d="M4 7h16M4 12h16M4 17h10" />
      <circle cx="7" cy="7" r="1" />
      <circle cx="17" cy="12" r="1" />
      <circle cx="9" cy="17" r="1" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  ready: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8 12 2.5 2.5L16.5 9" />
    </>
  ),
  delivered: (
    <>
      <path d="M3 8.5 12 4l9 4.5v10L12 23l-9-4.5v-10Z" />
      <path d="M3.5 8.8 12 13l8.5-4.2M12 13v9.5M8 6l9 4.5" />
    </>
  ),
  cancelled: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m9 9 6 6m0-6-6 6" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4.5 4.5" />
    </>
  ),
  download: (
    <>
      <path d="M12 3v12m-5-5 5 5 5-5M4 18v3h16v-3" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M20.2 11.8a8.2 8.2 0 0 1-12.1 7.1L4 20l1.2-4A8.2 8.2 0 1 1 20.2 11.8Z" />
      <path d="M8.2 8.1c.3-.7.7-.7 1-.7h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4 0 .6.6 1 1.5 1.8 2.6 2.3.2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5 0 .3-.1 1-.5 1.4-.4.4-1.1.7-1.8.6-1.3-.2-2.7-.9-4.1-2.1-1.1-1-2-2.4-2.2-3.5-.2-.9.1-1.7.6-2.1Z" />
    </>
  ),
  plus: <path d="M12 5v14m-7-7h14" />,
  arrowRight: <path d="M5 12h14m-6-6 6 6-6 6" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  printer: (
    <>
      <path d="M6 9V3h12v6" />
      <rect x="4" y="9" width="16" height="8" rx="2" />
      <path d="M7 14h10v7H7z" />
    </>
  ),
};

interface IconProps {
  name: IconName;
  size?: number;
  className?: string;
}

export default function Icon({ name, size = 18, className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
      width={size}
    >
      {ICONS[name]}
    </svg>
  );
}
