import { PRO_ANNUAL_PRICE_USD, PRO_MONTHLY_PRICE_USD } from './pricing.js'

// Server only. Send only the boolean to the pricing page.
export function billingReady(env = process.env) {
  const production = env.VERCEL_ENV === 'production';
  const secret = env.STRIPE_SECRET_KEY || '';
  const prices = [env.NEXT_PUBLIC_STRIPE_MONTHLY_PRICE, env.NEXT_PUBLIC_STRIPE_YEARLY_PRICE];
  return Boolean(
    env.NEXT_PUBLIC_SUPABASE_URL && env.NEXT_PUBLIC_SUPABASE_ANON_KEY && env.SUPABASE_SERVICE_KEY &&
    env.STRIPE_WEBHOOK_SECRET?.trim().startsWith('whsec_') &&
    (production ? /^(sk|rk)_live_/.test(secret) : /^(sk|rk)_test_/.test(secret)) &&
    prices.every(id => id?.startsWith('price_')) && prices[0] !== prices[1] &&
    (!production || /^https:\/\/(www\.)?ictflow\.com\/?$/.test(env.NEXT_PUBLIC_APP_URL || ''))
  );
}

export function matchesOffer(price, annual, production) {
  return price.active && price.livemode === production &&
    price.currency === 'usd' && price.billing_scheme === 'per_unit' &&
    price.unit_amount === 100 * (annual ? PRO_ANNUAL_PRICE_USD : PRO_MONTHLY_PRICE_USD) &&
    price.recurring?.interval === (annual ? 'year' : 'month') &&
    price.recurring.interval_count === 1 && price.recurring.usage_type === 'licensed';
}
