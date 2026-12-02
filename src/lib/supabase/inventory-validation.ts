/** Server-side stock-input validation. Database repeats the critical checks. */
export class InventoryInputError extends Error { name = 'InventoryInputError'; }

export const INVENTORY_REASONS = [
  'Stock received', 'Stock count correction', 'Damaged stock',
  'Customer return', 'Other stock adjustment',
] as const;

export function parseInventoryUuid(raw: unknown): string {
  if (typeof raw !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(raw)) {
    throw new InventoryInputError('Invalid SKU or request identifier. Refresh the inventory page.');
  }
  return raw;
}

function positiveOrNegativeInteger(raw: unknown, min: number, max: number, label: string): number {
  if (typeof raw !== 'string' || !/^-?(0|[1-9]\d*)$/.test(raw)) throw new InventoryInputError(`${label} must be a whole number.`);
  const value = Number(raw);
  if (!Number.isSafeInteger(value) || value < min || value > max) throw new InventoryInputError(`${label} must be between ${min} and ${max}.`);
  return value;
}

export function parseAdjustment(input: {variantId: unknown; requestId: unknown; delta: unknown; reason: unknown; reference: unknown}) {
  const variantId = parseInventoryUuid(input.variantId);
  const requestId = parseInventoryUuid(input.requestId);
  const delta = positiveOrNegativeInteger(input.delta, -10000, 10000, 'Stock adjustment');
  if (delta === 0) throw new InventoryInputError('Stock adjustment cannot be zero.');
  if (typeof input.reason !== 'string' || !INVENTORY_REASONS.includes(input.reason as (typeof INVENTORY_REASONS)[number])) {
    throw new InventoryInputError('Select an inventory adjustment reason.');
  }
  const reference = typeof input.reference === 'string' ? input.reference.trim() : '';
  if (reference.length > 120) throw new InventoryInputError('Reference must be 120 characters or fewer.');
  return {variantId, requestId, delta, reason: input.reason, reference: reference || null};
}

export function parseThreshold(input: {variantId: unknown; requestId: unknown; threshold: unknown}) {
  return {
    variantId: parseInventoryUuid(input.variantId),
    requestId: parseInventoryUuid(input.requestId),
    threshold: positiveOrNegativeInteger(input.threshold, 0, 1000, 'Low-stock threshold'),
  };
}

export function stockStatus(onHand: number, reserved: number, threshold: number) {
  const available = onHand - reserved;
  return available <= 0 ? 'out' : available <= threshold ? 'low' : 'ok';
}
