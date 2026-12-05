import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../features/auth/hooks/useAuth';

const Spinner: React.FC = () => (
  <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas">
    <div className="size-10 animate-spin rounded-full border-[3px] border-neutral-200 border-t-brand-600 motion-reduce:animate-none" />
    <p className="text-sm font-medium tracking-wide text-neutral-500">Loading your account…</p>
  </div>
);

export const ProtectedRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) return <Spinner />;
  return isAuthenticated
    ? <Outlet />
    : <Navigate to="/auth" replace state={{ from: location }} />;
};

export const PublicRoute: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return <Spinner />;
  return isAuthenticated ? <Navigate to="/home" replace /> : <Outlet />;
};
