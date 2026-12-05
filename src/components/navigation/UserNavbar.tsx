import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  KeyRound,
  LogOut,
  MapPin,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../features/auth/hooks/useAuth';
import { useUserProfile } from '../../features/profile/hooks/useUserProfile';
import { useCart } from '../../features/cart/hooks/useCart';

interface UserNavbarProps {
  onSearch?: (term: string) => void;
  searchValue?: string;
  showSearch?: boolean;
}

export const UserNavbar: React.FC<UserNavbarProps> = ({
  onSearch,
  searchValue,
  showSearch = true,
}) => {
  const { user, isAuthenticated, logout } = useAuth();
  const { profile } = useUserProfile();
  const { data: cart } = useCart();
  const cartCount = cart?.cartItems.reduce((total, item) => total + item.quantity, 0) ?? 0;
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [inputTerm, setInputTerm] = useState(searchValue ?? searchParams.get('q') ?? '');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (searchValue !== undefined) setInputTerm(searchValue);
  }, [searchValue]);

  useEffect(() => {
    if (location.hash === '#search') {
      setIsMobileSearchOpen(true);
      setIsMobileMenuOpen(false);
    }
  }, [location.hash]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
        setIsMobileSearchOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = inputTerm.trim();
    if (onSearch) onSearch(trimmed);
    else navigate(`/home?q=${encodeURIComponent(trimmed)}`);
    setIsMobileSearchOpen(false);
    setIsMobileMenuOpen(false);
  };

  const handleClearSearch = () => {
    setInputTerm('');
    if (onSearch) onSearch('');
    else navigate('/home');
  };

  const displayName = profile?.firstName && profile?.lastName
    ? `${profile.firstName} ${profile.lastName}`
    : profile?.firstName || profile?.username || user?.email?.split('@')[0] || 'Account';
  const initials = (profile?.firstName || user?.email || 'A')
    .split(/[\s@._-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200/80 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[68px] w-full max-w-6xl items-center gap-3 px-4 sm:min-h-[76px] sm:px-8">
        <Link to="/home" className="flex shrink-0 items-center gap-2.5 text-neutral-950" aria-label="Avenquo home">
          <span className="flex size-10 items-center justify-center rounded-xl bg-brand-600 text-white sm:size-11">
            <ShoppingBag className="size-5 sm:size-[21px]" strokeWidth={1.65} aria-hidden="true" />
          </span>
          <span className="hidden flex-col sm:flex">
            <span className="text-[20px] font-semibold leading-none tracking-tight">Avenquo</span>
            <span className="mt-1 text-[10px] leading-none text-neutral-500">A considered marketplace</span>
          </span>
          <span className="text-lg font-semibold tracking-tight sm:hidden">Avenquo</span>
        </Link>

        <nav aria-label="Main navigation" className="primary-nav hidden shrink-0 items-center gap-5">
          <Link to="/home" className="text-sm font-medium text-neutral-700 transition hover:text-brand-700">Shop</Link>
          <Link to="/home#categories" className="text-sm font-medium text-neutral-700 transition hover:text-brand-700">Categories</Link>
          <Link to="/home#new-arrivals" className="text-sm font-medium text-neutral-700 transition hover:text-brand-700">New arrivals</Link>
        </nav>

        {showSearch && (
          <form id="search" onSubmit={handleSearchSubmit} role="search" className="relative hidden min-w-0 flex-1 md:block">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
            <label htmlFor="store-search" className="sr-only">Search products and categories</label>
            <input
              id="store-search"
              type="search"
              value={inputTerm}
              onChange={(event) => setInputTerm(event.target.value)}
              placeholder="Search the marketplace"
              className="h-11 w-full rounded-full border border-neutral-200 bg-canvas pl-11 pr-11 text-sm text-neutral-900 placeholder:text-neutral-500 transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
            {inputTerm && (
              <button type="button" onClick={handleClearSearch} className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-500 hover:bg-neutral-200" aria-label="Clear search">
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </form>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          <Link
            to="/cart"
            aria-label={cartCount > 0 ? `Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : 'Cart'}
            className="relative flex size-10 items-center justify-center rounded-full text-neutral-700 transition hover:bg-[#f1f3f5] hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            <ShoppingCart className="size-5" strokeWidth={1.7} aria-hidden="true" />
            {cartCount > 0 && <span aria-hidden="true" className="absolute right-0 top-0 min-w-4 rounded-full bg-brand-600 px-1 text-center text-[9px] font-bold leading-4 text-white">{cartCount > 99 ? '99+' : cartCount}</span>}
          </Link>

          {showSearch && (
            <button
              type="button"
              onClick={() => { setIsMobileSearchOpen((open) => !open); setIsMobileMenuOpen(false); }}
              aria-expanded={isMobileSearchOpen}
              aria-label={isMobileSearchOpen ? 'Close search' : 'Open search'}
              className="flex size-10 items-center justify-center rounded-full text-neutral-700 transition hover:bg-[#f1f3f5] hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 md:hidden"
            >
              {isMobileSearchOpen ? <X className="size-5" aria-hidden="true" /> : <Search className="size-5" aria-hidden="true" />}
            </button>
          )}

          {isAuthenticated ? (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setIsDropdownOpen((open) => !open)}
                aria-expanded={isDropdownOpen}
                aria-haspopup="true"
                aria-controls="account-menu"
                aria-label={`Open ${displayName} account menu`}
                className="flex size-10 items-center justify-center overflow-hidden rounded-full border border-neutral-200 bg-[#f1f3f5] text-sm font-semibold text-neutral-800 transition hover:border-brand-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
              >
                {profile?.imageUrl ? <img src={profile.imageUrl} alt="" className="size-full object-cover" /> : initials}
              </button>
              {isDropdownOpen && (
                <div id="account-menu" className="absolute right-0 z-50 mt-2 w-64 rounded-2xl border border-neutral-200 bg-white p-2 shadow-[0_16px_44px_rgba(0,0,0,0.14)]">
                  <div className="px-3 py-2">
                    <p className="truncate text-sm font-semibold text-neutral-900">{displayName}</p>
                    <p className="truncate text-xs text-neutral-500">{user?.email}</p>
                  </div>
                  <div className="my-1 border-t border-neutral-100" />
                  <AccountLink to="/profile" onClick={() => setIsDropdownOpen(false)} icon={<User aria-hidden="true" />}>Profile</AccountLink>
                  <AccountLink to="/addresses" onClick={() => setIsDropdownOpen(false)} icon={<MapPin aria-hidden="true" />}>Addresses</AccountLink>
                  <AccountLink to="/security/password" onClick={() => setIsDropdownOpen(false)} icon={<KeyRound aria-hidden="true" />}>Password</AccountLink>
                  <AccountLink to="/security/sessions" onClick={() => setIsDropdownOpen(false)} icon={<ShieldCheck aria-hidden="true" />}>Sessions</AccountLink>
                  <button
                    type="button"
                    onClick={() => { setIsDropdownOpen(false); logout(); navigate('/home', { replace: true }); }}
                    className="flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 text-left text-sm text-neutral-700 transition hover:bg-canvas hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
                  >
                    <LogOut className="size-4 text-neutral-500" strokeWidth={1.6} aria-hidden="true" /> Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/auth" state={{ from: { pathname: location.pathname, search: location.search, hash: location.hash } }} className="hidden min-h-10 items-center justify-center rounded-full bg-brand-600 px-4 text-sm font-semibold text-white transition hover:bg-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2 sm:inline-flex">
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={() => { setIsMobileMenuOpen((open) => !open); setIsMobileSearchOpen(false); }}
            aria-expanded={isMobileMenuOpen}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="mobile-menu-toggle flex size-10 items-center justify-center rounded-full text-neutral-700 transition hover:bg-[#f1f3f5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {isMobileMenuOpen ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {showSearch && isMobileSearchOpen && (
        <div className="border-t border-neutral-200 px-4 py-3 md:hidden">
          <form onSubmit={handleSearchSubmit} role="search" className="relative mx-auto max-w-6xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-neutral-400" aria-hidden="true" />
            <label htmlFor="store-search-mobile" className="sr-only">Search products and categories</label>
            <input
              id="store-search-mobile"
              type="search"
              value={inputTerm}
              onChange={(event) => setInputTerm(event.target.value)}
              placeholder="Search the marketplace"
              className="h-11 w-full rounded-full border border-neutral-200 bg-canvas pl-11 pr-4 text-sm text-neutral-900 placeholder:text-neutral-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-200"
            />
          </form>
        </div>
      )}

      {isMobileMenuOpen && (
        <nav aria-label="Mobile navigation" className="mobile-nav-panel border-t border-neutral-200 bg-white px-4 py-3">
          <div className="mx-auto flex max-w-6xl flex-col gap-1">
            <MobileNavLink to="/home" onClick={() => setIsMobileMenuOpen(false)}>Shop all</MobileNavLink>
            <MobileNavLink to="/home#categories" onClick={() => setIsMobileMenuOpen(false)}>Browse categories</MobileNavLink>
            <MobileNavLink to="/home#new-arrivals" onClick={() => setIsMobileMenuOpen(false)}>New arrivals</MobileNavLink>
            {isAuthenticated ? (
              <>
                <MobileNavLink to="/profile" onClick={() => setIsMobileMenuOpen(false)}>My profile</MobileNavLink>
                <MobileNavLink to="/addresses" onClick={() => setIsMobileMenuOpen(false)}>Addresses</MobileNavLink>
              </>
            ) : (
              <MobileNavLink to="/auth" onClick={() => setIsMobileMenuOpen(false)}>Sign in or create an account</MobileNavLink>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};

function AccountLink({ to, onClick, icon, children }: { to: string; onClick: () => void; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <Link to={to} onClick={onClick} className="flex min-h-10 items-center gap-2.5 rounded-xl px-3 text-sm text-neutral-700 transition hover:bg-canvas hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">
      <span className="flex size-4 items-center justify-center text-neutral-500 [&>svg]:size-4">{icon}</span>
      {children}
    </Link>
  );
}

function MobileNavLink({ to, onClick, children }: { to: string; onClick: () => void; children: React.ReactNode }) {
  return <Link to={to} onClick={onClick} className="flex min-h-11 items-center rounded-lg px-3 text-sm font-medium text-neutral-700 transition hover:bg-canvas hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500">{children}</Link>;
}
