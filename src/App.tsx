import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, PublicRoute } from './components/RouteGuards';
import { MobileBottomNav } from './components/navigation/MobileBottomNav';
import { StorefrontFooter } from './components/navigation/StorefrontFooter';
import HomePage from './pages/HomePage';

const AuthPage = lazy(() => import('./pages/AuthPage'));
const UserProfilePage = lazy(() => import('./pages/UserProfilePage'));
const AccountSecurityPage = lazy(() => import('./pages/AccountSecurityPage'));
const UserAddressesPage = lazy(() => import('./pages/UserAddressesPage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));

function App() {
  return (
    <>
      <Suspense fallback={<div className="flex min-h-[70vh] items-center justify-center bg-canvas px-4 text-sm text-muted" role="status">Loading your Avenquo experience…</div>}>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/auth" element={<AuthPage />} />
          </Route>

          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<HomePage />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/profile" element={<UserProfilePage />} />
            <Route path="/security/password" element={<AccountSecurityPage />} />
            <Route path="/security/sessions" element={<AccountSecurityPage />} />
            <Route path="/security" element={<Navigate to="/security/password" replace />} />
            <Route path="/addresses" element={<UserAddressesPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <StorefrontFooter />
      <MobileBottomNav />
    </>
  );
}

export default App;
