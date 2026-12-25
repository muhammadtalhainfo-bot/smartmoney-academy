import { billingReady } from '@/lib/billing-ready';
import PricingClient from './PricingClient';

export default function PricingPage() {
  return <PricingClient available={billingReady()} />;
}
