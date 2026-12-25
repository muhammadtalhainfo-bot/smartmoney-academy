import assert from 'node:assert/strict';
import { billingReady, matchesOffer } from '../lib/billing-ready.js';

const config = {
  VERCEL_ENV: 'production', NEXT_PUBLIC_APP_URL: 'https://ictflow.com',
  NEXT_PUBLIC_SUPABASE_URL: 'example', NEXT_PUBLIC_SUPABASE_ANON_KEY: 'example',
  SUPABASE_SERVICE_KEY: 'example', STRIPE_WEBHOOK_SECRET: 'whsec_fixture',
  STRIPE_SECRET_KEY: 'sk_live_' + 'fixture',
  NEXT_PUBLIC_STRIPE_MONTHLY_PRICE: 'price_month', NEXT_PUBLIC_STRIPE_YEARLY_PRICE: 'price_year',
};
assert.equal(billingReady(config), true);
for (const key of Object.keys(config)) assert.equal(billingReady({...config, [key]: ''}), false, key);
const test = {...config, STRIPE_SECRET_KEY: 'sk_test_' + 'fixture'};
assert.equal(billingReady(test), false);
assert.equal(billingReady({...test, VERCEL_ENV:'preview'}), true);
assert.equal(billingReady({...config, VERCEL_ENV:'preview'}), false);
assert.equal(billingReady({...config, NEXT_PUBLIC_STRIPE_MONTHLY_PRICE:'price_year'}), false);
for (const annual of [true,false]) {
  const price = {active:true,livemode:true,currency:'usd',billing_scheme:'per_unit',
    unit_amount:annual ? 14900 : 1900,
    recurring:{interval:annual ? 'year':'month',interval_count:1,usage_type:'licensed'}};
  assert.ok(matchesOffer(price, annual, true));
  assert.ok(!matchesOffer(price, !annual, true));
  for (const change of [{active:false},{livemode:false},{currency:'eur'},{unit_amount:1},{recurring:null},
    {recurring:{...price.recurring,interval_count:2}},{recurring:{...price.recurring,usage_type:'metered'}}])
    assert.ok(!matchesOffer({...price,...change}, annual, true));
}
console.log('Billing configuration and price checks passed.');
