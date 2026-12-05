import React, { useState, useCallback, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, ArrowLeft, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { OtpInput } from '../components/ui/OtpInput';
import { Alert } from '../components/ui/Alert';
import { useAuth } from '../features/auth/hooks/useAuth';
import { useOtpCountdown } from '../features/auth/hooks/useOtpCountdown';
import { authService } from '../features/auth/services/authService';
import { tokenStorage } from '../utils/tokenStorage';
import { ApiClientError } from '../api/client';
import type { AuthMode, AuthStep } from '../types/auth.types';

const emailSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .max(254)
    .email('Please enter a valid email')
    .transform((val) => val.trim().toLowerCase()),
});

type EmailForm = z.infer<typeof emailSchema>;

type AuthNavigationState = {
  from?: { pathname?: string; search?: string; hash?: string };
  pendingCartAction?: { productId: number; quantity: number };
};

const BackgroundDecor: React.FC = () => (
  <div className="fixed inset-0 -z-10 bg-canvas" aria-hidden="true" />
);

/* ─────────────── Main Auth Page ─────────────── */
const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loginWithTokens } = useAuth();
  const completeSignIn = useCallback(() => {
    const redirectState = location.state as AuthNavigationState | null;
    const from = redirectState?.from;
    const safePath = from?.pathname?.startsWith('/') && !from.pathname.startsWith('//') && from.pathname !== '/auth'
      ? `${from.pathname}${from.search ?? ''}${from.hash ?? ''}`
      : '/home';
    const action = redirectState?.pendingCartAction;
    const pendingCartAction = action && Number.isSafeInteger(action.productId) && action.productId > 0 && Number.isSafeInteger(action.quantity) && action.quantity > 0
      ? { pendingCartAction: action }
      : undefined;
    navigate(safePath, { replace: true, state: pendingCartAction });
  }, [location.state, navigate]);

  const [mode, setMode] = useState<AuthMode>('signin');
  const [step, setStep] = useState<AuthStep>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [signInMethod, setSignInMethod] = useState<'otp' | 'password'>('otp');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);

  const { otpExpirySeconds, resendCooldown, canResend, isOtpExpired, startTimers, resetTimers } =
    useOtpCountdown();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset: resetForm,
  } = useForm<EmailForm>({ resolver: zodResolver(emailSchema) });

  // Clear any stale/orphaned access and refresh tokens from storage when landing on the auth page
  useEffect(() => {
    tokenStorage.clearTokens();
  }, []);

  /* ── mode switch ── */
  const switchMode = useCallback(
    (newMode: AuthMode) => {
      setMode(newMode);
      setStep('email');
      setOtp('');
      setPassword('');
      setSignInMethod('otp');
      setAlert(null);
      resetForm();
      resetTimers();
    },
    [resetForm, resetTimers],
  );

  /* ── back to email ── */
  const backToEmail = useCallback(() => {
    setStep('email');
    setOtp('');
    setAlert(null);
    resetTimers();
  }, [resetTimers]);

  /* ── submit email (request OTP) ── */
  const onEmailSubmit = useCallback(
    async (data: EmailForm) => {
      const normalizedEmail = data.email.trim().toLowerCase();
      setIsSubmitting(true);
      setAlert(null);
      try {
        if (mode === 'signup') {
          await authService.signUp({ email: normalizedEmail });
        } else {
          await authService.signIn({ email: normalizedEmail });
        }
        setEmail(normalizedEmail);
        setStep('otp');
        startTimers();
        setAlert({ type: 'info', message: `Verification code sent to ${normalizedEmail}` });
      } catch (err) {
        const msg = err instanceof ApiClientError ? err.message : 'Something went wrong';
        setAlert({ type: 'error', message: msg });
      } finally {
        setIsSubmitting(false);
      }
    },
    [mode, startTimers],
  );

  const onPasswordLogin = useCallback(async (data: EmailForm) => {
    const normalizedEmail = data.email.trim().toLowerCase();
    if (!password.trim()) {
      setAlert({ type: 'error', message: 'Password is required' });
      return;
    }
    setIsSubmitting(true);
    setAlert(null);
    try {
      const tokens = await authService.passwordLogin({ email: normalizedEmail, password });
      loginWithTokens(tokens);
      completeSignIn();
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Sign in failed';
      setAlert({ type: 'error', message: msg });
    } finally {
      setIsSubmitting(false);
    }
  }, [password, loginWithTokens, completeSignIn]);

  /* ── verify OTP ── */
  const onVerifyOtp = useCallback(async () => {
    const cleanOtp = otp.trim();
    if (cleanOtp.length !== 6) return;
    const normalizedEmail = email.trim().toLowerCase();
    setIsSubmitting(true);
    setAlert(null);
    try {
      if (mode === 'signup') {
        await authService.verifySignUpOtp({ email: normalizedEmail, otp: cleanOtp });
        setAlert({ type: 'success', message: 'Account created! Sign in to continue.' });
        setStep('email');
        setMode('signin');
        setOtp('');
        resetTimers();
        resetForm({ email: normalizedEmail });
      } else {
        const tokens = await authService.verifySignInOtp({ email: normalizedEmail, otp: cleanOtp });
        loginWithTokens(tokens);
        completeSignIn();
      }
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Verification failed';
      setAlert({ type: 'error', message: msg });
      setOtp('');
    } finally {
      setIsSubmitting(false);
    }
  }, [otp, mode, email, loginWithTokens, completeSignIn, resetTimers, resetForm]);

  /* ── resend OTP ── */
  const onResend = useCallback(async () => {
    const normalizedEmail = email.trim().toLowerCase();
    setIsSubmitting(true);
    setAlert(null);
    try {
      if (mode === 'signup') {
        await authService.signUp({ email: normalizedEmail });
      } else {
        await authService.signIn({ email: normalizedEmail });
      }
      startTimers();
      setOtp('');
      setAlert({ type: 'info', message: 'A new code has been sent to your email' });
    } catch (err) {
      const msg = err instanceof ApiClientError ? err.message : 'Failed to resend';
      setAlert({ type: 'error', message: msg });
    } finally {
      setIsSubmitting(false);
    }
  }, [mode, email, startTimers]);

  /* ── helpers ── */
  const fmtTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  const isSignin = mode === 'signin';

  return (
    <div className="relative flex min-h-screen items-center justify-center px-4 py-16 sm:px-6">
      <BackgroundDecor />
      <Link to="/home" className="absolute left-4 top-5 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-sm font-medium text-neutral-600 transition hover:bg-white hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 sm:left-8">
        <ArrowLeft className="size-4" aria-hidden="true" /> Continue browsing
      </Link>

      <div className="w-full max-w-md animate-fade-in">
        {/* ── Logo ── */}
        <div className="mb-8 text-center">
          <div className="mb-4 inline-flex size-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-sm">
            <Sparkles className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Avenquo</h1>
          <p className="mt-1 text-sm text-gray-500">Your marketplace, simplified</p>
        </div>

        {/* ── Card ── */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-[0_18px_48px_rgba(17,24,39,0.08)] sm:p-8">
          {step === 'email' ? (
            /* ═══════════ EMAIL STEP ═══════════ */
            <div className="animate-slide-up" key={`email-${mode}`}>
              {/* Tab switcher */}
              <div className="flex rounded-xl bg-gray-100/80 p-1 mb-6">
                <button
                  type="button"
                  onClick={() => switchMode('signin')}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all duration-200 ${
                    isSignin
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Sign in
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('signup')}
                  className={`flex-1 rounded-lg py-2 text-sm font-medium transition-all duration-200 ${
                    !isSignin
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Create account
                </button>
              </div>

              {isSignin && (
                <div className="flex rounded-lg bg-gray-100 p-1 mb-5" aria-label="Sign-in method">
                  <button
                    type="button"
                    onClick={() => { setSignInMethod('otp'); setPassword(''); setAlert(null); }}
                    aria-pressed={signInMethod === 'otp'}
                    className={`flex-1 rounded-md py-2 text-sm font-medium ${signInMethod === 'otp' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >Email code</button>
                  <button
                    type="button"
                    onClick={() => { setSignInMethod('password'); setAlert(null); }}
                    aria-pressed={signInMethod === 'password'}
                    className={`flex-1 rounded-md py-2 text-sm font-medium ${signInMethod === 'password' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >Password</button>
                </div>
              )}

              <h2 className="text-xl font-semibold text-gray-900 mb-1">
                {isSignin ? 'Welcome back' : 'Get started'}
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                {isSignin
                  ? signInMethod === 'password' ? 'Sign in with your email and password' : 'Enter your email to receive a sign-in code'
                  : 'Enter your email to create an account'}
              </p>

              {alert && (
                <div className="mb-5">
                  <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />
                </div>
              )}

              <form
                onSubmit={handleSubmit(isSignin && signInMethod === 'password' ? onPasswordLogin : onEmailSubmit)}
                className="space-y-5"
              >
                <Input
                  label="Email address"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  error={errors.email?.message}
                  {...register('email')}
                />

                {isSignin && signInMethod === 'password' && (
                  <Input
                    label="Password"
                    type="password"
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                )}

                <Button type="submit" fullWidth isLoading={isSubmitting} size="lg">
                  {isSignin && signInMethod === 'password' ? 'Sign in' : (
                    <><Mail className="h-4 w-4" />{isSignin ? 'Send sign-in code' : 'Send verification code'}</>
                  )}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs leading-relaxed text-neutral-500">
                By continuing, you agree to our Terms &amp; Privacy Policy.
              </p>
            </div>
          ) : (
            /* ═══════════ OTP STEP ═══════════ */
            <div className="animate-slide-up" key="otp">
              <button
                type="button"
                onClick={backToEmail}
                className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors mb-5"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>

              <div className="flex items-center gap-2.5 mb-1">
                <ShieldCheck className="h-5 w-5 text-brand-600" />
                <h2 className="text-xl font-semibold text-gray-900">Verify your email</h2>
              </div>
              <p className="text-sm text-gray-500 mb-6">
                Enter the 6-digit code sent to{' '}
                <span className="font-medium text-gray-700">{email}</span>
              </p>

              {alert && (
                <div className="mb-5">
                  <Alert type={alert.type} message={alert.message} onDismiss={() => setAlert(null)} />
                </div>
              )}

              <div className="space-y-6">
                <OtpInput
                  value={otp}
                  onChange={setOtp}
                  error={isOtpExpired}
                  disabled={isOtpExpired || isSubmitting}
                />

                {/* Timer & resend */}
                <div className="text-center">
                  {isOtpExpired ? (
                    <p className="text-sm text-red-500 font-medium">Code expired</p>
                  ) : (
                    <p className="text-sm text-gray-400">
                      Code expires in{' '}
                      <span className="font-mono font-medium text-gray-600">{fmtTime(otpExpirySeconds)}</span>
                    </p>
                  )}
                </div>

                <Button
                  type="button"
                  fullWidth
                  size="lg"
                  isLoading={isSubmitting}
                  disabled={otp.length !== 6 || isOtpExpired}
                  onClick={onVerifyOtp}
                >
                  {mode === 'signup' ? 'Create account' : 'Sign in'}
                </Button>

                <div className="text-center">
                  {canResend ? (
                    <button
                      type="button"
                      onClick={onResend}
                      disabled={isSubmitting}
                      className="text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
                    >
                      Resend code
                    </button>
                  ) : !isOtpExpired ? (
                    <p className="text-xs text-gray-400">
                      Resend available in{' '}
                      <span className="font-mono">{resendCooldown}s</span>
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={onResend}
                      disabled={isSubmitting}
                      className="text-sm font-medium text-brand-600 hover:text-brand-700 transition-colors"
                    >
                      Send a new code
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AuthPage;
