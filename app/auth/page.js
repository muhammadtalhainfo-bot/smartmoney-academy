'use client';
import Image from 'next/image';
import { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { safeRedirect, finishSession } from '@/lib/auth-flow.mjs';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';
import { trackEvent, trackLogin, trackSignUp } from '@/lib/analytics';
import { CURRICULUM_STATS } from '@/lib/curriculum';
function AuthPageInner() {

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchParams = useSearchParams();
  const [error, setError] = useState(searchParams?.get('error')
    ? 'Sign-in could not be completed. Open the latest link in the same browser or sign in again.' : '');
  const [success, setSuccess] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showForgot, setShowForgot] = useState(searchParams?.get('mode') === 'forgot');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const [isLogin, setIsLogin] = useState(searchParams?.get('mode') !== 'signup');
  const requestedRedirect = searchParams?.get('redirect') || searchParams?.get('next') || '';
  const redirectTo = safeRedirect(requestedRedirect);
  const signupRedirectTo = safeRedirect(requestedRedirect, '/foundations?welcome=1');

  function guard(action) {
    return async (event) => {
      event?.preventDefault();
      if (loading) return;
      try { await action(event); }
      catch (err) {
        setError(err?.message === 'session_storage'
          ? 'Session could not be saved. Allow cookies for ICT Flow and try again.'
          : 'Could not complete the request. Check your connection and try again.');
        setLoading(false);
      }
    };
  }

  const resendConfirmation = async () => {
    if (!confirmation) return;
    setLoading(true);
    setError('');
    setSuccess('');
    const { error } = await createClient().auth.resend({
      type: 'signup',
      email: confirmation,
      options: { emailRedirectTo: window.location.origin + '/auth/callback?next=' + encodeURIComponent(signupRedirectTo) },
    });
    setLoading(false);
    if (error) {
      setError(error.status === 429 ? 'Please wait before requesting another link.' : 'Could not resend the link. Try again later.');
    } else {
      setConfirmation('');
      setSuccess('Check your inbox and spam folder. Open the latest confirmation link in this browser.');
    }
  };

  const handleGoogle = async () => {
    if (loading) return;
    try { trackEvent('login_started', { method: 'google' }); } catch {}
    setLoading(true);
    setError('');
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + '/auth/callback' +
          (redirectTo === '/dashboard' ? '' : '?next=' + encodeURIComponent(redirectTo)),
      }
    });
    if (error) {
      setError('Unable to start Google sign-in. Please try again.');
      setLoading(false);
    }
  };

  const handleAuth = async (event) => {
    event?.preventDefault();
    if (loading) return;
    const supabase = createClient();
    setLoading(true);
    setError('');
    setSuccess('');

    setConfirmation('');
    const fields = new FormData(event.currentTarget);
    const normalizedEmail = String(fields.get('email') || '').trim().toLowerCase();
    const password = String(fields.get('password') || '');
    if (!normalizedEmail || normalizedEmail.length > 254) {
      setError('Enter a valid email address');
      setLoading(false);
      return;
    }

    if (isLogin) {
      const { data: loginData, error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
      if (error) {
        if (error.code === 'email_not_confirmed') setConfirmation(normalizedEmail);
        setError(error.status === 429 ? 'Too many attempts. Please wait and try again.'
          : error.status >= 500 || error.status === 0 ? 'Sign-in is temporarily unavailable. Please try again later.'
          : error.code === 'email_not_confirmed'
          ? 'Please confirm your email address, then try logging in again.'
          : 'Unable to sign in. Please check your email and password and try again.');
      } else if (loginData?.session) {
        await finishSession(supabase.auth, loginData.session, redirectTo, trackLogin, url => window.location.replace(url));
        return;
      } else {
        setError('Login failed. Please try again.');
      }
    } else {
      const normalizedUsername = String(fields.get('username') || '').trim();
      if (!normalizedUsername || normalizedUsername.length > 30) {
        setError('Choose a username up to 30 characters');
        setLoading(false);
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters');
        setLoading(false);
        return;
      }
      const { data: signUpData, error } = await supabase.auth.signUp({ 
        email: normalizedEmail, 
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(signupRedirectTo)}`,
          data: { name: normalizedUsername, username: normalizedUsername }
        }
      });
      if (error) {
        setError('Unable to create your account. Please check your details and try again.');
      } else if (signUpData?.session) {
        await finishSession(supabase.auth, signUpData.session, signupRedirectTo, trackSignUp, url => window.location.replace(url));
        return;
      } else {
        setConfirmation(normalizedEmail);
        setSuccess('Check your inbox for a confirmation link. If already confirmed, log in or reset your password.');
      }
    }
    setLoading(false);
  };

  const handleForgotPassword = async (event) => {
    if (loading) return;
    setError('');
    const normalizedForgotEmail = String(new FormData(event.currentTarget).get('email') || '').trim().toLowerCase();
    if (!normalizedForgotEmail || normalizedForgotEmail.length > 254) { setError('Enter a valid email address'); return; }
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(normalizedForgotEmail, {
      redirectTo: window.location.origin + '/auth/reset',
    });
    setLoading(false);
    if (error) {
      if (error.status === 429 || error.code === 'over_email_send_rate_limit') {
        setError('Too many email requests. Wait before requesting another link.');
      } else if (error.code === 'email_address_not_authorized' || error.status >= 500) {
        setError('Password reset email is unavailable right now. Please try again later.');
      } else {
        setError('Could not request a reset link. Check your connection and try again.');
      }
    } else { setForgotSent(true); }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: "'DM Sans', sans-serif", padding: '24px', flexDirection: 'column' }}>
      <h1 className="font-display text-4xl md:text-6xl text-white mb-8 text-center">{showForgot ? 'Reset password' : isLogin ? 'Sign In' : 'Create account'}</h1>
      {requestedRedirect.startsWith('/pricing?plan=') && !showForgot && (
        <p style={{color:'#e8c547',textAlign:'center',marginBottom:24}}>Continue to review your {requestedRedirect.endsWith('annual') ? 'annual' : 'monthly'} Pro plan. Signing in is free.</p>
      )}
      <style>{`

        .auth-input { background: #141414; border: 1px solid #E8C547; border-radius: 10px; color: #F5F5F5; padding: 12px 16px; font-size: 15px; font-family: 'DM Sans', sans-serif; outline-offset: 3px; width: 100%; transition: border-color 0.2s; }
        .auth-input:focus { border-color: #E8C547; }
        .auth-input::placeholder { color: #B9C1CC; }
      `}</style>

      <div style={{ width: '100%', maxWidth: '420px' }}>

        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px', textDecoration: 'none', justifyContent: 'center' }}>
          <Image src="/ictflow-symbol.svg" alt="ICT Flow" width={40} height={40} priority style={{ borderRadius: '10px' }} />
          <div>
            <div style={{ fontFamily: 'Bebas Neue', fontSize: '20px', letterSpacing: '0.15em', color: '#F5F5F5' }}>ICT FLOW</div>
            <div style={{ fontFamily: 'DM Mono', fontSize: '9px', color: '#D4A843', letterSpacing: '0.2em' }}>TRADING EDUCATION</div>
          </div>
        </Link>

        {/* Card */}
        <div style={{ background: '#0F0F0F', border: '1px solid rgba(212,168,67,0.22)', borderRadius: '20px', padding: '36px' }}>

          {/* Tabs */}
          <div style={{ display: 'flex', background: '#141414', borderRadius: '12px', padding: '4px', marginBottom: '28px' }}>
            {['Login', 'Sign Up'].map((tab, i) => (
              <button type="button" key={tab} disabled={loading} aria-pressed={isLogin === (i === 0)} onClick={() => { setConfirmation(''); setIsLogin(i === 0); setShowForgot(false); setForgotSent(false); setShowPassword(false); setError(''); setSuccess(''); }}
                style={{ flex: 1, padding: '10px', borderRadius: '9px', border: 'none', cursor: 'pointer', fontFamily: 'DM Mono', fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase', transition: 'all 0.2s',
                  background: isLogin === (i === 0) ? 'linear-gradient(135deg, #E8C547, #F0C96A)' : 'transparent',
                  color: isLogin === (i === 0) ? '#080808' : 'rgba(255,255,255,0.7)',
                  fontWeight: isLogin === (i === 0) ? '700' : '400',
                }}>
                {tab}
              </button>
            ))}
          </div>

          <form method="post" onSubmit={guard(showForgot ? handleForgotPassword : handleAuth)} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

            {!showForgot && <>
            {/* Email */}
            <div>
              <label htmlFor="email" style={{ fontFamily: 'DM Mono', fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '8px' }}>Email</label>
              <button type="button" onClick={guard(handleGoogle)} disabled={loading} aria-busy={loading} style={{ width: '100%', padding: '13px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', color: 'white', fontSize: '14px', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', marginBottom: '16px' }}>
                <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                Continue with Google
              </button>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
                <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.18)' }} />
                <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: '#B9C1CC', letterSpacing: '0.1em' }}>OR</span>
                <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.18)' }} />
              </div>
{!isLogin && (
              <div>
                <label htmlFor="username" style={{ fontFamily: 'DM Mono', fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '8px' }}>Username</label>
                <input id="username" required name="username" aria-label="Username" className="auth-input" type="text" placeholder="your_trader_name" value={username} maxLength={30} onChange={e => setUsername(e.target.value)} />
              </div>
            )}
              <input id="email" required name="email" aria-label="Email address" autoComplete="email" className="auth-input" type="email" placeholder="you@example.com" value={email} onChange={e => { setEmail(e.target.value); setConfirmation(''); setSuccess(''); }} />
            </div>

            {/* Password */}
            <div>
              <label htmlFor="password" style={{ fontFamily: 'DM Mono', fontSize: '10px', letterSpacing: '0.15em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: '8px' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input id="password" required name="password" aria-label="Password" autoComplete={isLogin ? 'current-password' : 'new-password'} className="auth-input" type={showPassword ? 'text' : 'password'} placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} style={{ paddingRight: '44px' }} />
                <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px', color: 'rgba(255,255,255,0.7)', padding: '4px' }}>
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {/* Forgot Password Link */}
            {isLogin && !showForgot && (
              <div style={{ textAlign: 'right', marginTop: '-4px' }}>
                <button type="button" disabled={loading} onClick={() => { setConfirmation(''); setForgotEmail(email); setShowForgot(true); setSuccess(''); setError(''); }}
                  style={{ background: 'none', border: 'none', color: '#E8C547', fontFamily: 'DM Mono', fontSize: '11px', cursor: 'pointer', letterSpacing: '0.05em', padding: 0 }}>
                  Forgot password?
                </button>
              </div>
            )}

            </>}
            {/* Forgot Password Panel */}
            {showForgot && (
              <div style={{ background: 'rgba(212,168,67,0.05)', border: '1px solid rgba(232,197,71,0.95)', borderRadius: '12px', padding: '18px' }}>
                <div style={{ fontFamily: 'DM Mono', fontSize: '10px', color: '#E8C547', marginBottom: '12px', letterSpacing: '0.12em' }}>{'// RESET PASSWORD'}</div>
                <p className="mb-3 text-sm leading-6 text-gray-200">Open the newest link in this browser. If you normally sign in with Google, use the same Google account instead.</p>
                {forgotSent ? (
                  <div style={{ color: '#34D399', fontFamily: 'DM Sans', fontSize: '13px' }}>If your account exists, check your inbox and spam folder for the reset email.</div>
                ) : (
                  <>
                    <input name="email" required autoComplete="email" aria-label="Password reset email address" value={forgotEmail} onChange={e => setForgotEmail(e.target.value)}
                      placeholder="Enter your email" type="email"
                      style={{ width: '100%', background: '#080808', border: '1px solid #E8C547', borderRadius: '8px', padding: '10px 14px', color: 'white', fontFamily: 'DM Sans', fontSize: '14px', marginBottom: '10px', boxSizing: 'border-box', outline: 'none' }} />
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button type="submit" disabled={loading}
                        style={{ flex: 1, background: 'linear-gradient(135deg, #E8C547, #F0C96A)', color: '#080808', border: 'none', borderRadius: '8px', padding: '10px', fontFamily: 'DM Mono', fontSize: '11px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1 }}>
                        {loading ? 'SENDING...' : 'SEND RESET LINK'}
                      </button>
                      <button type="button" disabled={loading} onClick={() => { setShowForgot(false); setForgotSent(false); setForgotEmail(''); }}
                        style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.6)', borderRadius: '8px', padding: '10px 14px', color: 'rgba(255,255,255,0.7)', fontFamily: 'DM Mono', fontSize: '11px', cursor: 'pointer' }}>
                        CANCEL
                      </button>
                    </div>
                  </>
                )}
                <button type="button" disabled={loading} onClick={guard(handleGoogle)} className="mt-4 w-full rounded-lg border border-[#786847] px-3 py-3 text-sm text-white">Continue with Google</button>
              </div>
            )}

            {/* Error / Success */}
            {error && <div role="alert" aria-live="assertive" style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)', borderRadius: '8px', padding: '12px', color: '#FCA5A5', fontSize: '13px' }}>{error}</div>}
            {success && <div role="status" aria-live="polite" style={{ background: 'rgba(74,222,128,0.1)', border: '1px solid rgba(74,222,128,0.3)', borderRadius: '8px', padding: '12px', color: '#4ADE80', fontSize: '13px' }}>{success}</div>}

            {confirmation && !showForgot && (
              <button type="button" disabled={loading} className="text-sm text-[#E8C547] underline" onClick={guard(resendConfirmation)}>Resend confirmation email</button>
            )}
            {!showForgot && (
            <button type="submit" disabled={loading}
              style={{ background: 'linear-gradient(135deg, #E8C547, #F0C96A)', color: '#080808', border: 'none', borderRadius: '12px', padding: '14px', fontFamily: 'DM Mono', fontSize: '13px', fontWeight: '700', letterSpacing: '0.1em', textTransform: 'uppercase', cursor: loading ? 'not-allowed' : 'pointer', opacity: loading ? 0.7 : 1, marginTop: '4px' }}>
              {loading ? 'Please wait...' : isLogin ? 'Login →' : 'Create Account →'}
            </button>)}

          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '24px', fontFamily: 'DM Mono', fontSize: '11px', color: '#B9C1CC' }}>
          Free access to all {CURRICULUM_STATS.moduleCount} modules
        </p>

      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ fontFamily: 'DM Mono, monospace', color: 'rgba(232,197,71,0.95)', fontSize: '12px', letterSpacing: '0.2em' }}>LOADING...</div>
      </div>
    }>
      <AuthPageInner />
    </Suspense>
  );
}
