'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createAdminClient, requireStaff } from '@/lib/supabase/admin-server';
import { InventoryInputError, parseAdjustment, parseThreshold } from '@/lib/supabase/inventory-validation';

type InventoryActionError = {code?: string; message?: string};

function readableError(error: unknown): string {
  if (error instanceof InventoryInputError) return error.message;
  const e = error as InventoryActionError | null;
  if (e?.code === '23514') return 'Cannot reduce stock below reserved quantity or below zero.';
  if (e?.code === '23505') return 'This request identifier has already been used for another adjustment.';
  if (e?.code === '42501') return 'You do not have permission to make this change.';
  if (e?.code === '42883' || e?.code === 'PGRST202') return 'Inventory migration not installed. Run the Phase 3C.3 SQL migration.';
  if (e?.code === '22023') return 'The stock change is invalid or conflicts with its current value.';
  console.error('[HARLEN WEST] inventory operation failed', e?.code ?? 'unknown', e?.message ?? 'unknown');
  return 'Unable to save the stock change. Check your connection or the server logs.';
}
function field(form: FormData, name: string): unknown { return form.get(name); }
async function apply(form: FormData, kind: 'adjust' | 'threshold') {
  await requireStaff(kind === 'threshold' ? ['owner', 'manager'] : ['owner','manager','fulfilment']);
  const client = await createAdminClient();
  let errorText: string | null = null;
  let selected: string | null = null;
  try {
    if (kind === 'adjust') {
      const data = parseAdjustment({variantId:field(form,'variant_id'), requestId:field(form,'request_id'),
        delta:field(form,'delta'), reason:field(form,'reason'), reference:field(form,'reference')});
      selected = data.variantId;
      const {error} = await client.rpc('hw_adjust_stock', {
        p_variant_id:data.variantId, p_delta:data.delta, p_reason:data.reason,
        p_reference:data.reference, p_request_id:data.requestId,
      });
      if (error) throw error;
    } else {
      const data = parseThreshold({variantId:field(form,'variant_id'), requestId:field(form,'request_id'),threshold:field(form,'threshold')});
      selected = data.variantId;
      const {error} = await client.rpc('hw_set_stock_threshold', {
        p_variant_id:data.variantId, p_threshold:data.threshold, p_request_id:data.requestId,
      });
      if (error) throw error;
    }
  } catch (error) { errorText = readableError(error); }

  revalidatePath('/admin/inventory');
  revalidatePath('/admin');
  const query = new URLSearchParams();
  if (selected) query.set('sku', selected);
  query.set(errorText ? 'error' : 'notice', errorText ?? (kind === 'adjust' ? 'Stock adjustment recorded.' : 'Low-stock threshold updated.'));
  redirect(`/admin/inventory?${query.toString()}`);
}
export async function adjustStockAction(form: FormData) { await apply(form, 'adjust'); }
export async function setStockThresholdAction(form: FormData) { await apply(form, 'threshold'); }
