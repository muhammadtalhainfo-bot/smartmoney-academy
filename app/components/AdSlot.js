'use client';

import { useEffect, useRef, useState } from 'react';
import Script from 'next/script';
import { createClient } from '@/lib/supabase';

// Public identifiers from the ICT Flow responsive display unit.
const publisher = 'ca-pub-4615893071983318';
const unit = '1147573749';

export default function AdSlot({ className = '' }) {
  const [eligible, setEligible] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const placement = useRef(null);

  useEffect(() => {
    if (window.location.hostname !== 'ictflow.com' ||
        !/^\/(?:blog|lesson)\/[^/]+\/?$/.test(window.location.pathname)) return;
    const client = createClient();
    let lastAccount;
    let revision = 0;
    let timer;
    let active = true;

    function refresh() {
      const request = ++revision;
      clearTimeout(timer);
      timer = setTimeout(async () => {
        let allowed = false;
        try {
          if (localStorage.getItem('cookies_accepted') === 'true' &&
              localStorage.getItem('cookies_declined') !== 'true') {
            const { data, error } = await client.auth.getSession();
            if (!error && !data.session) allowed = true;
            else if (!error && data.session?.user?.id) {
              const result = await client.from('profiles').select('is_pro')
                .eq('id', data.session.user.id).maybeSingle();
              allowed = !result.error && result.data?.is_pro === false;
            }
          }
        } catch { /* Unknown consent or account status keeps ads off. */ }
        if (active && revision === request) setEligible(allowed);
      }, 0);
    }

    function reset() {
      setEligible(false);
      refresh();
    }
    function syncStorage(event) {
      if (!event.key || ['cookies_accepted', 'cookies_declined'].includes(event.key)) reset();
    }
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      const account = session?.user?.id;
      if (account !== lastAccount || event === 'SIGNED_OUT' || event === 'USER_UPDATED') reset();
      else refresh();
      lastAccount = account;
    });
    window.addEventListener('storage', syncStorage);
    window.addEventListener('ictflow-cookie-consent', reset);
    refresh();
    return () => {
      active = false;
      clearTimeout(timer);
      subscription.unsubscribe();
      window.removeEventListener('storage', syncStorage);
      window.removeEventListener('ictflow-cookie-consent', reset);
    };
  }, []);

  useEffect(() => {
    const element = placement.current;
    if (!eligible || !ready || !element || element.hasAttribute('data-adsbygoogle-status')) return;
    const frame = requestAnimationFrame(() => {
      if (!element.isConnected || !element.offsetWidth || element.hasAttribute('data-adsbygoogle-status')) return;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch { setFailed(true); }
    });
    return () => cancelAnimationFrame(frame);
  }, [eligible, ready]);

  if (!eligible || failed) return null;
  return (
    <aside aria-label="Advertisement" className={className + ' ict-ad'}>
      <Script async crossOrigin="anonymous" strategy="afterInteractive"
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${publisher}`}
        onReady={() => setReady(true)} onError={() => setFailed(true)} />
      <div className="mb-2 font-mono text-xs tracking-wider text-gray-400">ADVERTISEMENT</div>
      <ins ref={placement} className="adsbygoogle" style={{ display: 'block' }}
        data-ad-client={publisher} data-ad-slot={unit}
        data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
}
