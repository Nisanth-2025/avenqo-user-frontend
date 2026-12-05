import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../features/auth/hooks/useAuth';

export const StorefrontFooter: React.FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="border-t border-neutral-200/80 bg-white">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-8 md:flex-row md:items-end md:justify-between md:py-10">
        <div className="max-w-sm">
          <Link to="/home" className="inline-flex items-center gap-3 text-neutral-950">
            <span className="flex size-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <ShoppingBag className="size-5" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="text-lg font-semibold tracking-tight">Avenquo</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-neutral-500">
            A thoughtful place to discover the things you&apos;ll use every day.
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
          <Link className="text-neutral-600 transition hover:text-brand-700" to="/home">Shop</Link>
          <Link className="text-neutral-600 transition hover:text-brand-700" to="/home#categories">Categories</Link>
          <Link className="text-neutral-600 transition hover:text-brand-700" to="/cart">Cart</Link>
          <Link className="inline-flex items-center gap-1 text-neutral-600 transition hover:text-brand-700" to={isAuthenticated ? '/profile' : '/auth'}>
            {isAuthenticated ? 'My account' : 'Sign in'} <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </Link>
        </nav>

        <p className="text-xs text-neutral-400">© {new Date().getFullYear()} Avenquo</p>
      </div>
    </footer>
  );
};
