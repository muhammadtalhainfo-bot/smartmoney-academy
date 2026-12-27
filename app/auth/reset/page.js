'use client';
import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import { openRecovery } from '@/lib/auth-flow.mjs';
import Link from 'next/link';
import { createClient } from '@/lib/supabase';

export default function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const [recoveryUser, setRecoveryUser] = useState(undefined);
  const exchange = useRef(null);
  useEffect(() => {
    let active = true;
    exchange.current ??= openRecovery(window.location.href,
      path => window.history.replaceState(window.history.state, '', path), createClient);
    exchange.current.then(id => {
      if (active) setRecoveryUser(id);
    }).catch(() => { if (active) setRecoveryUser(null); });
    return () => { active = false; };
  }, []);

  const redirectTimerRef = useRef(null);

  useEffect(() => () => {
    if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
  }, []);

  const handleReset = async (event) => {
    event?.preventDefault();
    if (loading || !recoveryUser) return;
    if (password !== confirm) { setError('Passwords do not match'); return; }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setLoading(true);
    let error;
    try {
      const supabase = createClient();
      const { data, error: sessionError } = await supabase.auth.getUser();
      if (sessionError || data?.user?.id !== recoveryUser) {
        setError('This link is invalid or expired. Request a new reset email in this browser.');
        setLoading(false);
        return;
      }
      ({ error } = await supabase.auth.updateUser({ password }));
    } catch {
      setError('Unable to connect. Please try again.');
      setLoading(false);
      return;
    }
    setLoading(false);
    if (error) {
      setError('Unable to update your password. Please request a new reset link and try again.');
    } else {
      setSuccess(true);
      redirectTimerRef.current = setTimeout(() => window.location.replace('/dashboard'), 800);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#080808', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px', flexDirection: 'column', fontFamily: 'DM Sans, sans-serif' }}>
      <h1 className="font-display text-4xl md:text-6xl text-white mb-8 text-center">Reset Password</h1>
      <div style={{ background: '#111111', border: '1px solid rgba(232,197,71,0.95)', borderRadius: '20px', padding: '40px', width: '100%', maxWidth: '420px' }}>
        <Image src="/ictflow-symbol.svg" alt="ICT Flow" width={48} height={48} priority style={{ borderRadius: '12px', display: 'block', margin: '0 auto 20px' }} />
        <div style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '32px', color: 'white', textAlign: 'center', marginBottom: '8px' }}>SET NEW PASSWORD</div>
        <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px', color: 'rgba(232,197,71,0.95)', textAlign: 'center', marginBottom: '28px', letterSpacing: '0.1em' }}>ICT FLOW — ACCOUNT RECOVERY</div>

        {recoveryUser === undefined ? (
          <p role="status" className="text-gray-200">Checking your reset link…</p>
        ) : !recoveryUser ? (
          <div className="text-sm leading-6 text-gray-200">
            <p role="alert">This reset link is missing, expired or already used. Open the newest email in the browser where you requested it.</p>
            <Link href="/auth?mode=forgot" className="mt-4 block text-[#E8C547] underline">Request a new reset link</Link>
          </div>
        ) : success ? (
          <div role="status" aria-live="polite" style={{ textAlign: 'center', color: '#34D399', fontFamily: 'DM Mono, monospace', fontSize: '13px' }}>✓ Password updated! Redirecting...</div>
        ) : (
          <form method="post" onSubmit={handleReset}>
          <>
            <div style={{ marginBottom: '14px' }}>
              <label htmlFor="new-password" style={{ display: 'block', fontFamily: 'DM Mono, monospace', fontSize: '10px', color: '#E8C547', marginBottom: '6px', letterSpacing: '0.1em' }}>NEW PASSWORD</label>
              <input id="new-password" type="password" value={password} onChange={e => setPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Min 8 characters"
                style={{ width: '100%', background: '#080808', border: '1px solid #E8C547', borderRadius: '8px', padding: '12px 14px', color: 'white', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }} />
            </div>
            <div style={{ marginBottom: '20px' }}>
              <label htmlFor="confirm-password" style={{ display: 'block', fontFamily: 'DM Mono, monospace', fontSize: '10px', color: '#E8C547', marginBottom: '6px', letterSpacing: '0.1em' }}>CONFIRM PASSWORD</label>
              <input id="confirm-password" type="password" value={confirm} onChange={e => setConfirm(e.target.value)}
                autoComplete="new-password"
                placeholder="Repeat password"
                style={{ width: '100%', background: '#080808', border: '1px solid #E8C547', borderRadius: '8px', padding: '12px 14px', color: 'white', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }} />
            </div>
            {error && <div role="alert" aria-live="assertive" style={{ color: '#FCA5A5', fontFamily: 'DM Mono, monospace', fontSize: '12px', marginBottom: '14px' }}>{error} <Link href="/auth" className="underline">Return to sign in</Link></div>}
            <button type="submit" disabled={loading}
              style={{ width: '100%', background: 'linear-gradient(135deg, #E8C547, #F0C96A)', color: '#080808', border: 'none', borderRadius: '10px', padding: '14px', fontFamily: 'DM Mono, monospace', fontSize: '12px', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer', letterSpacing: '0.1em', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'UPDATING...' : 'UPDATE PASSWORD'}
            </button>
          </>
          </form>
        )}
      </div>
    </div>
  );
}
