import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const destinations = [
  { label: 'Profile', to: '/profile' },
  { label: 'Addresses', to: '/addresses' },
  { label: 'Password', to: '/security/password' },
  { label: 'Sessions', to: '/security/sessions' },
];

export const AccountNavigation: React.FC = () => {
  const { pathname } = useLocation();

  return (
    <nav aria-label="Account sections" className="no-scrollbar flex w-full gap-1 overflow-x-auto rounded-xl border border-line bg-surface p-1 sm:w-fit">
      {destinations.map(({ label, to }) => {
        const active = pathname === to;
        return (
          <Link
            key={to}
            to={to}
            aria-current={active ? 'page' : undefined}
            className={`flex min-h-10 shrink-0 items-center justify-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 ${active ? 'bg-brand-600 text-white' : 'text-neutral-600 hover:bg-canvas hover:text-neutral-900'}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
};
