'use client';
import Link from 'next/link';
import Image from 'next/image';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer style={{ borderTop: '1px solid rgba(232,197,71,0.95)', background: '#080808', marginTop: '80px' }}>

      {/* DISCLAIMER BAR */}
      <div style={{ background: 'rgba(212,168,67,0.04)', borderBottom: '1px solid rgba(212,168,67,0.22)', padding: '16px 24px' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
          <span aria-hidden="true" style={{ color: '#E8C547', fontSize: '16px', flexShrink: 0, marginTop: '1px' }}>⚠️</span>
          <p style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: 'rgba(255,255,255,0.7)', lineHeight: 1.8, letterSpacing: '0.04em', margin: 0 }}>
            <span style={{ color: '#E8C547', fontWeight: 500 }}>RISK DISCLAIMER: </span>
            Trading foreign exchange, indices, commodities, and other financial instruments involves substantial risk of loss and is not suitable for all investors. The high degree of leverage can work against you as well as for you. Before deciding to trade, you should carefully consider your investment objectives, level of experience, and risk appetite. The possibility exists that you could sustain a loss of some or all of your initial investment. ICT Flow provides educational content only — nothing on this platform constitutes financial advice, investment advice, or a recommendation to buy or sell any financial instrument. Past performance is not indicative of future results. Always seek independent financial advice if required.
          </p>
        </div>
      </div>

      {/* MAIN FOOTER */}
      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '48px 24px 32px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px', marginBottom: '48px' }}>

          {/* BRAND */}
          <div style={{ gridColumn: 'span 1' }}>
            <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <Image src="/ictflow-symbol.svg" alt="ICT Flow" width={34} height={34} style={{ borderRadius: '8px' }} />
              <div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '16px', letterSpacing: '0.15em', color: 'white' }}>ICT FLOW</div>
                <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: '#B8924A', letterSpacing: '0.2em' }}>ACADEMY</div>
              </div>
            </Link>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', lineHeight: 1.7, marginBottom: '16px' }}>
              Free ICT & Smart Money Concepts education. Study structured concepts, practice, and review.
            </p>
            <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: 'rgba(212,168,67,0.85)', letterSpacing: '0.1em' }}>
              © {year} ICT FLOW
            </div>
          </div>

          {/* LEARN */}
          <div>
            <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: 'rgba(212,168,67,0.85)', letterSpacing: '0.15em', marginBottom: '16px' }}>LEARN</div>
            {[['/', 'Home'], ['/foundations', 'Trading Foundations'], ['/courses', 'Courses'], ['/mentorship', '2022 Mentorship'], ['/glossary', 'ICT Glossary'], ['/strategies', 'Strategies'], ['/blog', 'Blog']].map(([href, label]) => (
              <div key={href} style={{ marginBottom: '10px' }}>
                <Link href={href} style={{ textDecoration: 'none', color: 'rgba(255,255,255,0.65)', fontSize: '13px', transition: 'color 0.2s' }} onMouseOver={e => e.target.style.color = '#E8C547'} onMouseOut={e => e.target.style.color = 'rgba(255,255,255,0.65)'}>{label}</Link>
              </div>
            ))}
          </div>

          {/* TOOLS */}
          <div>
            <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: 'rgba(212,168,67,0.85)', letterSpacing: '0.15em', marginBottom: '16px' }}>TOOLS</div>
            {[['/pricing', 'Free vs Pro'], ['/journal', 'Trade Journal'], ['/dashboard', 'Dashboard'], ['/practice', 'Daily Practice'], ['/strategies', 'Strategies'], ['/tools', 'Trading Tools'], ['/leaderboard', 'Leaderboard'], ['/certificate', 'Certificate'], ['/resources', 'Resources']].map(([href, label]) => (
              <div key={href} style={{ marginBottom: '10px' }}>
                <Link href={href} style={{ textDecoration: 'none', color: 'rgba(255,255,255,0.65)', fontSize: '13px', transition: 'color 0.2s' }} onMouseOver={e => e.target.style.color = '#E8C547'} onMouseOut={e => e.target.style.color = 'rgba(255,255,255,0.65)'}>{label}</Link>
              </div>
            ))}
          </div>

          {/* LEGAL */}
          <div>
            <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: 'rgba(212,168,67,0.85)', letterSpacing: '0.15em', marginBottom: '16px' }}>LEGAL</div>
            {[['/about', 'About ICT Flow'], ['/editorial-policy', 'Editorial Standards'], ['/privacy', 'Privacy Policy'], ['/terms', 'Terms of Service'], ['/cookies', 'Cookie Policy']].map(([href, label], i) => (
              <div key={i} style={{ marginBottom: '10px' }}>
                <Link href={href} style={{ textDecoration: 'none', color: 'rgba(255,255,255,0.65)', fontSize: '13px', transition: 'color 0.2s' }} onMouseOver={e => e.target.style.color = '#E8C547'} onMouseOut={e => e.target.style.color = 'rgba(255,255,255,0.65)'}>{label}</Link>
              </div>
            ))}
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '24px', display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: '#B9C1CC', letterSpacing: '0.08em' }}>
            FOR EDUCATIONAL PURPOSES ONLY · NOT FINANCIAL ADVICE
          </div>
          <div style={{ display: 'flex', gap: '16px' }} aria-label="ICT Flow social media">
            {[['𝕏', 'https://x.com/riskfirsttrad', 'X (Twitter)'], ['▶', 'https://youtube.com/@smart_money_academy0', 'YouTube'], ['📱', 'https://www.tiktok.com/@smart.money.academy', 'TikTok']].map(([icon, href, label]) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={`ICT Flow on ${label}`} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '13px', color: 'rgba(255,255,255,0.65)', textDecoration: 'none', transition: 'all 0.2s' }} onMouseOver={e => { e.currentTarget.style.borderColor = '#E8C547'; e.currentTarget.style.color = '#E8C547'; }} onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.85)'; e.currentTarget.style.color = 'rgba(255,255,255,0.65)'; }}>{icon}</a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
