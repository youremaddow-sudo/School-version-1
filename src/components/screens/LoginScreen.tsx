import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth';
import { BrandMark } from '../BrandMark';
import { LanguageSwitcher } from '../LanguageSwitcher';
import { ASSETS } from '../../data/seedData';
import { auth, googleProvider } from '../../lib/firebase';
import type { TranslationDict } from '../../i18n';
import type { Account, Language } from '../../types';

interface LoginScreenProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  t: TranslationDict;
  accounts: Account[];
  onCredentialLogin: (account: Account) => void;
}

export function LoginScreen({
  language,
  onLanguageChange,
  t,
  accounts,
  onCredentialLogin,
}: LoginScreenProps) {
  const [adminMode, setAdminMode] = useState(false);

  // School 6-digit username/password login (Teachers & Students)
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Admin Firebase Email/Password login
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const mapAuthError = (err: unknown): string => {
    const code =
      typeof err === 'object' && err !== null && 'code' in err
        ? String((err as { code?: string }).code)
        : '';
    if (code === 'auth/operation-not-allowed') {
      return 'Admin Email/Password login is not enabled yet in Firebase Console.';
    }
    if (
      code === 'auth/invalid-credential' ||
      code === 'auth/wrong-password' ||
      code === 'auth/user-not-found'
    ) {
      return 'Incorrect admin email or password.';
    }
    if (code === 'auth/unauthorized-domain') {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
      return `Domain "${host}" is not authorized in Firebase Console. Add it under Authentication → Settings → Authorized domains.`;
    }
    if (code === 'auth/popup-blocked') {
      return 'Login popup was blocked by the browser. Please allow popups for this site and try again.';
    }
    if (code === 'auth/network-request-failed') {
      return 'Network error while reaching Firebase. Please check your internet connection and try again.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Login popup was closed before completing.';
    }
    return err instanceof Error ? err.message : 'Unable to login right now.';
  };

  const handleSchoolLogin = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const u = username.replace(/\D/g, '').slice(0, 6);
    const p = password.replace(/\D/g, '').slice(0, 6);

    if (u.length !== 6 || p.length !== 6) {
      setError(t.login.invalidCreds);
      return;
    }

    const matched = accounts.find((acc) => acc.username === u && acc.password === p);
    if (!matched) {
      setError(t.login.invalidCreds);
      return;
    }

    if (matched.status !== 'active') {
      setError('This account is disabled. Please contact the school Admin.');
      return;
    }

    onCredentialLogin(matched);
  };

  const handleAdminEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (!adminEmail.trim() || adminPassword.length < 6) {
      setError('Enter a valid admin email and password.');
      return;
    }
    setBusy(true);
    try {
      await signInWithEmailAndPassword(auth, adminEmail.trim(), adminPassword);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleAdmin = async () => {
    setError('');
    setNotice('');
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleAdminReset = async () => {
    setError('');
    setNotice('');
    if (!adminEmail.trim()) {
      setError('Enter your admin email address first.');
      return;
    }
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, adminEmail.trim());
      setNotice('Password reset link sent to your email.');
    } catch (err) {
      setError(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fatuga-gradient-bg relative flex min-h-screen w-full flex-col overflow-hidden text-[#FAF8F3]">
      <img
        src={ASSETS.loginBg}
        alt=""
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(6,78,59,0.18) 0%, rgba(16,38,44,0.58) 100%)',
        }}
      />

      <header className="relative z-10 flex items-center justify-between gap-4 px-8 py-6">
        <div className="flex items-center gap-3">
          <BrandMark size={38} variant="gold" />
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif-display text-2xl font-semibold tracking-wide text-[#FAF8F3]">
              {t.schoolName}
            </span>
            <span className="text-xs text-[#E6C675]/80" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-medium tracking-wide text-[#FAF8F3]/80">
              {t.screens.login}
            </span>
          </div>
        </div>

        <LanguageSwitcher language={language} onChange={onLanguageChange} tone="dark" />
      </header>

      <main className="relative z-10 flex flex-1 items-center justify-center px-6 pb-12 pt-2">
        <div className="fatuga-glass-dark w-full max-w-[460px] rounded-[22px] p-9">
          <div className="mb-7 flex flex-col items-center text-center">
            <BrandMark size={54} variant="gold" />
            <h1 className="font-serif-display mt-4 text-[32px] font-semibold leading-tight text-[#FAF8F3]">
              {t.login.title}
            </h1>
            <p className="mt-2 max-w-[350px] text-[13px] leading-relaxed text-[#FAF8F3]/78">
              {adminMode
                ? 'School Admin login via verified email and password.'
                : t.login.subtitle}
            </p>
          </div>

          {!adminMode ? (
            <form onSubmit={handleSchoolLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="login-username"
                  className="text-xs font-medium tracking-wide text-[#E6C675]"
                >
                  {t.login.usernameLabel}
                </label>
                <input
                  id="login-username"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value.replace(/\D/g, '').slice(0, 6));
                    setError('');
                  }}
                  placeholder={t.login.usernamePlaceholder}
                  className="font-mono-num h-12 rounded-[14px] border border-[#FAF8F3]/22 bg-[#072622]/45 px-4 text-base tracking-[0.22em] text-[#FAF8F3] placeholder:tracking-normal placeholder:text-[#FAF8F3]/35 focus:border-[#E6C675] focus:outline-none focus:ring-2 focus:ring-[#D4A94A]/30"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="login-password"
                  className="text-xs font-medium tracking-wide text-[#E6C675]"
                >
                  {t.login.passwordLabel}
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    inputMode="numeric"
                    maxLength={6}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value.replace(/\D/g, '').slice(0, 6));
                      setError('');
                    }}
                    placeholder={t.login.passwordPlaceholder}
                    className="font-mono-num h-12 w-full rounded-[14px] border border-[#FAF8F3]/22 bg-[#072622]/45 px-4 pe-12 text-base tracking-[0.26em] text-[#FAF8F3] placeholder:tracking-widest placeholder:text-[#FAF8F3]/35 focus:border-[#E6C675] focus:outline-none focus:ring-2 focus:ring-[#D4A94A]/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.accounts.hidePassword : t.accounts.showPassword}
                    className="absolute inset-y-0 end-0 flex w-11 cursor-pointer items-center justify-center text-[#FAF8F3]/65 transition-colors hover:text-[#E6C675]"
                  >
                    {showPassword ? <EyeOff size={17} strokeWidth={1.5} /> : <Eye size={17} strokeWidth={1.5} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-[12px] border border-red-300/35 bg-red-900/35 px-3.5 py-2 text-xs leading-relaxed text-red-100">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="fatuga-gold-btn mt-1 flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[14px] px-6 text-sm font-semibold tracking-wide transition-transform duration-150 active:scale-[0.99]"
              >
                <span>{t.login.signIn}</span>
                <ArrowRight size={16} strokeWidth={1.8} className="rtl:rotate-180" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleAdminEmailLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="admin-email"
                  className="text-xs font-medium tracking-wide text-[#E6C675]"
                >
                  Admin email
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={adminEmail}
                  onChange={(e) => {
                    setAdminEmail(e.target.value);
                    setError('');
                  }}
                  placeholder="admin@school.edu"
                  className="h-12 rounded-[14px] border border-[#FAF8F3]/22 bg-[#072622]/45 px-4 text-sm text-[#FAF8F3] placeholder:text-[#FAF8F3]/35 focus:border-[#E6C675] focus:outline-none focus:ring-2 focus:ring-[#D4A94A]/30"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="admin-password"
                    className="text-xs font-medium tracking-wide text-[#E6C675]"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={handleAdminReset}
                    className="cursor-pointer text-[11px] text-[#FAF8F3]/70 underline underline-offset-2 hover:text-[#E6C675]"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="current-password"
                    value={adminPassword}
                    onChange={(e) => {
                      setAdminPassword(e.target.value);
                      setError('');
                    }}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-[14px] border border-[#FAF8F3]/22 bg-[#072622]/45 px-4 pe-12 text-sm text-[#FAF8F3] placeholder:text-[#FAF8F3]/35 focus:border-[#E6C675] focus:outline-none focus:ring-2 focus:ring-[#D4A94A]/30"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t.accounts.hidePassword : t.accounts.showPassword}
                    className="absolute inset-y-0 end-0 flex w-11 cursor-pointer items-center justify-center text-[#FAF8F3]/65 transition-colors hover:text-[#E6C675]"
                  >
                    {showPassword ? <EyeOff size={17} strokeWidth={1.5} /> : <Eye size={17} strokeWidth={1.5} />}
                  </button>
                </div>
              </div>

              {error && (
                <p className="rounded-[12px] border border-red-300/35 bg-red-900/35 px-3.5 py-2 text-xs leading-relaxed text-red-100">
                  {error}
                </p>
              )}

              {notice && (
                <p className="rounded-[12px] border border-[#E6C675]/45 bg-[#064E3B]/55 px-3.5 py-2 text-xs leading-relaxed text-[#FAF8F3]">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="fatuga-gold-btn mt-1 flex h-12 cursor-pointer items-center justify-center gap-2 rounded-[14px] px-6 text-sm font-semibold tracking-wide transition-transform duration-150 active:scale-[0.99] disabled:opacity-60"
              >
                <span>{busy ? 'Logging in…' : t.login.signIn}</span>
                {!busy && <ArrowRight size={16} strokeWidth={1.8} className="rtl:rotate-180" />}
              </button>
            </form>
          )}

          {/* Admin Gmail Login & optional Admin email/password toggle */}
          <div className="mt-6 flex flex-col items-center gap-3 border-t border-[#FAF8F3]/14 pt-5">
            <div className="text-[11px] font-medium tracking-wide text-[#FAF8F3]/62">
              Admin access (Gmail)
            </div>
            <button
              type="button"
              disabled={busy}
              onClick={handleGoogleAdmin}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2.5 rounded-[14px] border border-[#E6C675]/45 bg-white/10 px-4 text-xs font-semibold text-[#FAF8F3] transition-colors hover:border-[#E6C675] hover:bg-white/16 disabled:opacity-50"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M21.8 12.23c0-.72-.06-1.41-.18-2.07H12v3.92h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.49Z"
                  fill="#E6C675"
                />
                <path
                  d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.56c-.91.61-2.08.98-3.46.98-2.66 0-4.91-1.8-5.72-4.22H2.87v2.64A10 10 0 0 0 12 22Z"
                  fill="#FAF8F3"
                />
                <path
                  d="M6.28 13.73a5.98 5.98 0 0 1 0-3.46V7.63H2.87a10 10 0 0 0 0 8.74l3.41-2.64Z"
                  fill="#D4A94A"
                />
                <path
                  d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.06 2.99 14.76 2 12 2a10 10 0 0 0-9.13 5.63l3.41 2.64C7.09 7.85 9.34 6.05 12 6.05Z"
                  fill="#FAF8F3"
                />
              </svg>
              <span>{t.login.googleAdmin}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAdminMode((prev) => !prev);
                setError('');
                setNotice('');
              }}
              className="inline-flex cursor-pointer items-center gap-1.5 text-[11.5px] text-[#FAF8F3]/70 transition-colors hover:text-[#E6C675]"
            >
              <ShieldCheck size={13} strokeWidth={1.6} />
              <span>
                {adminMode ? 'Back to 6-digit Username & Password Login' : 'Admin email login'}
              </span>
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
