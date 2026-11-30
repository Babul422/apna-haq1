import React, { useState } from 'react';
import { useApnaHaq } from '../context/ApnaHaqContext';
import { supabase } from '../lib/supabaseClient';

type AuthTab = 'login' | 'signup';

export function AuthModal() {
  const {
    authModalOpen,
    setAuthModalOpen,
    isSupabaseConfigured,
    isAuthenticated,
    profile,
    authUser,
    language,
    signOut,
    redeemEmployerInvite,
    refreshCloudLedger,
    showToast,
  } = useApnaHaq();

  const [tab, setTab] = useState<AuthTab>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmationPending, setConfirmationPending] = useState(false);

  if (!authModalOpen) return null;

  const close = () => {
    setAuthModalOpen(false);
    setErrorMsg(null);
    setConfirmationPending(false);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) {
      setErrorMsg('Supabase environment variables are not configured. Running in local demo mode.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setConfirmationPending(false);

    try {
      if (tab === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim() || 'Apna Haq Worker',
              preferred_language: language,
            },
          },
        });
        if (error) throw error;

        if (!data.session) {
          setConfirmationPending(true);
        } else {
          await refreshCloudLedger();
          showToast('Account created. Signed in as Worker.');
          close();
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        await refreshCloudLedger();
        showToast('Signed in to Apna Haq.');
        close();
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleRedeemInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      await redeemEmployerInvite(inviteCode);
      setInviteCode('');
      close();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Invalid or expired invitation code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-[400px] bg-light-surface-container-lowest rounded-t-[24px] sm:rounded-[20px] p-6 flex flex-col gap-5 shadow-2xl border border-light-outline-variant/40">
        <div className="flex items-center justify-between">
          <h2 id="auth-modal-title" className="font-headline text-[18px] font-semibold text-light-on-surface">
            {isAuthenticated ? 'Cloud Account' : 'Apna Haq Account'}
          </h2>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="w-10 h-10 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {!isSupabaseConfigured ? (
          <div className="p-3.5 rounded-[12px] bg-light-surface-container-low border border-light-outline-variant/60 text-[13px] text-light-on-surface-variant">
            Supabase is not configured in <code className="font-mono">.env</code>. Using offline local demo mode.
          </div>
        ) : isAuthenticated ? (
          <div className="flex flex-col gap-4">
            <div className="p-4 rounded-[14px] bg-light-surface-container-low border border-light-outline-variant/60 flex flex-col gap-1">
              <span className="font-title text-[16px] font-bold text-light-on-surface">
                {profile?.fullName || authUser?.email || 'Authenticated User'}
              </span>
              <span className="font-body text-[13px] text-light-on-surface-variant">
                {authUser?.email}
              </span>
              {authUser?.id && (
                <span className="font-mono text-[11px] text-light-on-surface-variant break-all select-all">
                  ID: {authUser.id}
                </span>
              )}
              <span className="mt-1 inline-flex w-fit items-center px-2.5 py-0.5 rounded-full bg-light-primary text-light-on-primary font-label text-[11px] font-bold uppercase">
                Verified Role: {profile?.role ?? 'worker'}
              </span>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-[10px] bg-light-error-container text-light-on-error-container font-body text-[13px]">
                {errorMsg}
              </div>
            )}

            {profile?.role !== 'employer' && (
              <form onSubmit={handleRedeemInvite} className="flex flex-col gap-2.5 pt-1 border-t border-light-outline-variant/40">
                <label
                  htmlFor="employer-invite-code"
                  className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
                >
                  Employer Invitation Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="employer-invite-code"
                    type="text"
                    placeholder="Paste invite code"
                    value={inviteCode}
                    onChange={(e) => setInviteCode(e.target.value)}
                    className="flex-1 rounded-xl border border-light-outline-variant bg-light-surface px-3 py-2.5 font-body text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                  <button
                    type="submit"
                    disabled={loading || !inviteCode.trim()}
                    className="px-4 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? 'Verifying...' : 'Verify'}
                  </button>
                </div>
              </form>
            )}

            <button
              type="button"
              onClick={async () => {
                await signOut();
                close();
              }}
              className="w-full py-3 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-[14px] font-bold hover:bg-light-surface-container cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-[12px] bg-light-surface-container-low">
              <button
                type="button"
                onClick={() => {
                  setTab('login');
                  setErrorMsg(null);
                }}
                className={`py-2 rounded-[8px] font-label text-[13px] font-bold cursor-pointer ${
                  tab === 'login'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab('signup');
                  setErrorMsg(null);
                }}
                className={`py-2 rounded-[8px] font-label text-[13px] font-bold cursor-pointer ${
                  tab === 'signup'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Create Worker Account
              </button>
            </div>

            {confirmationPending ? (
              <div className="p-4 rounded-[12px] bg-success-container text-on-success-container font-body text-[14px]">
                Verification email sent to <strong>{email}</strong>. Please confirm your email, then sign in.
              </div>
            ) : (
              <form onSubmit={handleAuthSubmit} className="flex flex-col gap-3">
                {tab === 'signup' && (
                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor="auth-full-name"
                      className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
                    >
                      Full Name
                    </label>
                    <input
                      id="auth-full-name"
                      type="text"
                      required
                      placeholder="Ramesh Kumar"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                    />
                  </div>
                )}

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="auth-email"
                    className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
                  >
                    Email
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="auth-password"
                    className="font-label text-[12px] font-bold text-light-on-surface-variant uppercase tracking-wider"
                  >
                    Password
                  </label>
                  <input
                    id="auth-password"
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-light-outline-variant bg-light-surface px-3.5 py-2.5 font-body text-[14px] text-light-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary"
                  />
                </div>

                {errorMsg && (
                  <div className="p-3 rounded-[10px] bg-light-error-container text-light-on-error-container font-body text-[13px]">
                    {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-1 w-full py-3 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-bold hover:opacity-95 disabled:opacity-50 cursor-pointer"
                >
                  {loading
                    ? 'Please wait...'
                    : tab === 'login'
                      ? 'Sign In'
                      : 'Sign Up as Worker'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
