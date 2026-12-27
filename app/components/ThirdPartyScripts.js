'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';

import { analyticsAllowed, initAnalytics } from '@/lib/analytics';
const CONSENT_EVENT = 'ictflow-cookie-consent';

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '';

export function AdSenseScript({ onReady, onError }) {
  return (
    <>
      {ADSENSE_CLIENT ? (
        <Script async crossOrigin="anonymous" strategy="afterInteractive"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
          onReady={onReady} onError={onError} />
      ) : null}
    </>
  );
}

export default function ThirdPartyScripts() {
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    const sync = () => {
      const allowed = analyticsAllowed();
      if (allowed) initAnalytics();
      setConsent(allowed);
    };
    sync();
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  if (!consent) return null;

  return (
    <>
      <Script
        strategy="lazyOnload"
        src="https://www.googletagmanager.com/gtag/js?id=G-HRGZYFXQ5W"
      />


      <Script
        src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js"
        strategy="lazyOnload"
      />
      <Script id="onesignal-init" strategy="lazyOnload">{`
        window.OneSignalDeferred = window.OneSignalDeferred || [];
        OneSignalDeferred.push(async function(OneSignal) {
          await OneSignal.init({
            appId: "7091f3f0-0cf1-4afa-9587-0c3040b520c7",
            notifyButton: { enable: true },
            allowLocalhostAsSecureOrigin: false,
            serviceWorkerPath: "/OneSignalSDKWorker.js",
          });
        });
      `}</Script>
    </>
  );
}
