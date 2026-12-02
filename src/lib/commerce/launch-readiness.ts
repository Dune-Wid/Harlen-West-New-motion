/** HARLEN WEST launch gate: pure logic so it can be unit-tested offline. */
export type LaunchSettings = {
  shipping_fee_lkr: number;
  free_shipping_threshold_lkr: number;
  shipping_fee_confirmed: boolean;
  policies_approved: boolean;
  inventory_verified: boolean;
  photography_verified: boolean;
  delivery_coverage: string;
  planned_payment_methods: string;
  contact_email: string;
  shipping_policy: string;
  returns_policy: string;
  privacy_policy: string;
  terms_policy: string;
};

export type LaunchAssessment = { ready: boolean; blockers: string[] };
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Never treat unedited bracketed policy templates as approved customer policies.
const hasPlaceholder = (text: string) => /\[[^\]]{2,100}\]|\b(?:TBD|TODO|PLACEHOLDER|DRAFT ONLY)\b/i.test(text);

export function assessLaunchReadiness(settings: LaunchSettings | null | undefined): LaunchAssessment {
  if (!settings) return {ready:false,blockers:['Store configuration is unavailable.']};
  const blockers: string[] = [];
  if (settings.delivery_coverage !== 'sri_lanka_nationwide') blockers.push('Confirm Sri Lanka islandwide delivery coverage.');
  if (settings.planned_payment_methods !== 'cod_and_payhere') blockers.push('Confirm COD and PayHere payment plan.');
  if (!settings.shipping_fee_confirmed || !Number.isInteger(settings.shipping_fee_lkr) || settings.shipping_fee_lkr < 0)
    blockers.push('Confirm the real delivery fee, including if delivery will intentionally be free.');
  if (!Number.isInteger(settings.free_shipping_threshold_lkr) || settings.free_shipping_threshold_lkr < 0)
    blockers.push('Confirm the free-shipping threshold.');
  if (!emailPattern.test(settings.contact_email?.trim() || '')) blockers.push('Provide a working customer-support email address.');
  for (const [key,label] of [
    ['shipping_policy','Delivery'],['returns_policy','Returns'],
    ['privacy_policy','Privacy'],['terms_policy','Purchase terms'],
  ] as const) {
    const value = settings[key]?.trim() || '';
    if (value.length < 80 || hasPlaceholder(value)) blockers.push(`Publish reviewed ${label.toLowerCase()} policy content without placeholders.`);
  }
  if (!settings.policies_approved) blockers.push('Owner must approve the final policy texts.');
  if (!settings.inventory_verified) blockers.push('Owner must verify physical stock and garment measurements.');
  if (!settings.photography_verified) blockers.push('Owner must replace and approve placeholder product photographs.');
  return {ready:blockers.length === 0,blockers};
}
