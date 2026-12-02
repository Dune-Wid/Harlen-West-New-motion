import Link from 'next/link';
import { randomUUID } from 'node:crypto';
import { ArrowUpRight, Boxes, CircleAlert, ClipboardList, PackageCheck } from 'lucide-react';
import { requireStaff, createAdminClient } from '@/lib/supabase/admin-server';
import { INVENTORY_REASONS, stockStatus } from '@/lib/supabase/inventory-validation';
import { adjustStockAction, setStockThresholdAction } from './actions';

export const dynamic = 'force-dynamic';
export const metadata = {title:'Inventory | HARLEN WEST Admin'};

type Product = {id:string; name:string; slug:string; is_published:boolean; archived_at:string|null};
type Colour = {id:string; name:string; product_id:string; products: Product | null};
type Variant = {id:string; sku:string; size:string; is_active:boolean; colorway_id:string; product_colorways:Colour | null};
type InventoryRow = {variant_id:string; on_hand:number; reserved:number; low_stock_threshold:number; updated_at:string; product_variants:Variant | null};
type Adjustment = {id:string; variant_id:string; event_type:'adjustment'|'threshold'; delta:number; before_on_hand:number; after_on_hand:number; before_threshold:number; after_threshold:number; reason:string; reference:string|null; actor_user_id:string; created_at:string};

function getStatus(available:number, threshold:number) {
  return available === 0 ? ['OUT OF STOCK','out'] as const : available <= threshold ? ['LOW STOCK','low'] as const : ['IN STOCK','ok'] as const;
}
function friendlyTime(value:string) {
  return new Intl.DateTimeFormat('en-LK',{dateStyle:'medium',timeStyle:'short'}).format(new Date(value));
}
export default async function InventoryPage({searchParams}: {searchParams:Promise<{q?:string;status?:string;sku?:string;error?:string;notice?:string}>}) {
  const staff = await requireStaff(['owner','manager','fulfilment']);
  const client = await createAdminClient();
  const params = await searchParams;
  const {data:raw,error} = await client.from('inventory_levels')
    .select('variant_id,on_hand,reserved,low_stock_threshold,updated_at,product_variants(id,sku,size,is_active,colorway_id,product_colorways(id,name,product_id,products(id,name,slug,is_published,archived_at)))')
    .order('updated_at',{ascending:false}).limit(1000);
  if (error) {
    console.error('[HARLEN WEST] inventory read failed:', {code:error.code,message:error.message,hint:error.hint});
    throw new Error('Unable to load inventory. Verify Phase 3C.3 migration and permissions.');
  }
  const stock = (raw ?? []) as unknown as InventoryRow[];
  const clean = stock.filter(row=>row.product_variants?.product_colorways?.products);
  const totalAvailable = clean.reduce((sum,row)=>sum + Math.max(0,row.on_hand-row.reserved),0);
  const lowCount = clean.filter(row=>stockStatus(row.on_hand,row.reserved,row.low_stock_threshold)==='low').length;
  const outCount = clean.filter(row=>stockStatus(row.on_hand,row.reserved,row.low_stock_threshold)==='out').length;
  const q = (params.q ?? '').toLowerCase().trim().slice(0,100);
  const status = ['all','low','out','ok'].includes(params.status ?? '') ? params.status : 'all';
  const matching = clean.filter(row=>{
    const v = row.product_variants!;
    const c = v.product_colorways!;
    const product = c.products!;
    const label = `${product.name} ${product.slug} ${c.name} ${v.size} ${v.sku}`.toLowerCase();
    return (!q || label.includes(q)) && (status === 'all' || stockStatus(row.on_hand,row.reserved,row.low_stock_threshold)===status);
  });
  const selected = clean.find(row=>row.variant_id===params.sku) ?? null;
  const {data:events,error:historyError} = await client.from('inventory_adjustments')
    .select('id,variant_id,event_type,delta,before_on_hand,after_on_hand,before_threshold,after_threshold,reason,reference,actor_user_id,created_at')
    .order('created_at',{ascending:false}).limit(50);
  if (historyError) {
    console.error('[HARLEN WEST] inventory history read failed:',{code:historyError.code,message:historyError.message});
    throw new Error('Unable to load inventory history. Check staff RLS permissions.');
  }
  const history = (events ?? []) as Adjustment[];
  const byVariant = new Map(clean.map(row=>[row.variant_id,row]));
  const canSetThreshold = staff.role !== 'fulfilment';
  return <>
    <div className="hw-admin-page-head"><div><span className="hw-admin-eyebrow">OPERATIONS / INVENTORY CONTROL</span><h1>Every shirt accounted for.</h1><p>Track physical stock, reserved units and available sizes. Every adjustment is recorded.</p></div><Link className="hw-inventory-minor-link" href="/admin/catalog">VIEW CATALOGUE <ArrowUpRight size={16}/></Link></div>
    {params.error && <p className="hw-inventory-message hw-inventory-message--error" role="alert">{params.error.slice(0,220)}</p>}
    {params.notice && <p className="hw-inventory-message" role="status">{params.notice.slice(0,220)}</p>}
    <section className="hw-inventory-stats" aria-label="Inventory overview">
      <div><span><Boxes size={18}/> AVAILABLE UNITS</span><strong>{totalAvailable.toLocaleString('en-LK')}</strong><small>On hand minus reserved</small></div>
      <div><span><CircleAlert size={18}/> LOW-STOCK SKUS</span><strong>{lowCount}</strong><small>Available and at threshold</small></div>
      <div><span><PackageCheck size={18}/> OUT-OF-STOCK SKUS</span><strong>{outCount}</strong><small>No available units</small></div>
    </section>
    {selected && <section className="hw-admin-panel hw-inventory-editor" id="stock-adjust" tabIndex={-1} aria-labelledby="stock-adjust-title">
      <div className="hw-inventory-section-head"><div><span className="hw-admin-eyebrow">ADJUST AN INDIVIDUAL SKU</span><h2 id="stock-adjust-title">{selected.product_variants!.sku}</h2><p>{selected.product_variants!.product_colorways!.products!.name} / {selected.product_variants!.product_colorways!.name} / {selected.product_variants!.size}</p></div><Link href="/admin/inventory" className="hw-inventory-minor-link">CLOSE</Link></div>
      <div className="hw-inventory-editor-grid"><form action={adjustStockAction} className="hw-inventory-form">
        <input type="hidden" name="variant_id" value={selected.variant_id}/>
        <input type="hidden" name="request_id" value={randomUUID()}/>
        <label>QUANTITY CHANGE <input required name="delta" type="number" min={-10000} max={10000} step={1} placeholder="e.g. +10 or -2"/></label>
        <p className="hw-inventory-help">Positive adds units; negative removes units. Available stock can never become negative or drop below reserved stock.</p>
        <label>REASON <select name="reason" required defaultValue=""><option value="" disabled>Choose a reason</option>{INVENTORY_REASONS.map(value=><option key={value} value={value}>{value}</option>)}</select></label>
        <label>REFERENCE (OPTIONAL) <input name="reference" type="text" maxLength={120} placeholder="Delivery note / count reference"/></label>
        <button type="submit" className="hw-inventory-button hw-inventory-button--primary">SAVE STOCK ADJUSTMENT</button>
      </form>
      <div className="hw-inventory-control-box"><h3>STOCK SNAPSHOT</h3><dl><div><dt>On hand</dt><dd>{selected.on_hand}</dd></div><div><dt>Reserved</dt><dd>{selected.reserved}</dd></div><div><dt>Available</dt><dd>{selected.on_hand-selected.reserved}</dd></div></dl>
        {canSetThreshold ? <form action={setStockThresholdAction} className="hw-inventory-threshold-form">
          <input type="hidden" name="variant_id" value={selected.variant_id}/><input type="hidden" name="request_id" value={randomUUID()}/>
          <label>LOW-STOCK THRESHOLD <input type="number" name="threshold" required min={0} max={1000} step={1} defaultValue={selected.low_stock_threshold}/></label>
          <button type="submit" className="hw-inventory-button hw-inventory-button--outline">UPDATE THRESHOLD</button>
        </form> : <p className="hw-inventory-help">Owner or Manager permission is required to change alert thresholds.</p>}
      </div></div>
    </section>}
    <section className="hw-admin-panel hw-inventory-panel" aria-labelledby="inventory-list-title">
      <div className="hw-inventory-section-head"><div><span className="hw-admin-eyebrow">SKU LEVEL</span><h2 id="inventory-list-title">Inventory register</h2></div><p>{matching.length} of {clean.length} SKUs</p></div>
      <form className="hw-inventory-filters" method="get" action="/admin/inventory">
        <label>FIND A SKU <input type="search" name="q" defaultValue={q} placeholder="Product, colour, size or SKU"/></label>
        <label>AVAILABILITY <select name="status" defaultValue={status}><option value="all">All stock</option><option value="low">Low stock</option><option value="out">Out of stock</option><option value="ok">In stock</option></select></label>
        <button type="submit" className="hw-inventory-button hw-inventory-button--outline">FILTER</button>
      </form>
      <div className="hw-admin-table-wrap"><table className="hw-admin-table hw-inventory-table"><thead><tr><th>PRODUCT / SKU</th><th>ON HAND</th><th>RESERVED</th><th>AVAILABLE</th><th>LOW AT</th><th>STATUS</th><th></th></tr></thead><tbody>
        {matching.map(row=>{
          const v = row.product_variants!, colour = v.product_colorways!, product = colour.products!;
          const available = row.on_hand-row.reserved;
          const [label,style] = getStatus(available,row.low_stock_threshold);
          return <tr key={row.variant_id}>
            <td><strong className="hw-inventory-product-title">{product.name}</strong><small>{colour.name} · {v.size} · <code>{v.sku}</code>{!v.is_active?' · Inactive':''}{product.archived_at?' · Archived':''}</small></td>
            <td>{row.on_hand}</td><td>{row.reserved}</td><td><strong>{available}</strong></td><td>{row.low_stock_threshold}</td>
            <td><span className={`hw-inventory-status hw-inventory-status--${style}`}>{label}</span></td>
            <td><Link className="hw-inventory-row-link" href={`/admin/inventory?sku=${encodeURIComponent(row.variant_id)}#stock-adjust`} aria-label={`Manage stock for ${v.sku}`}>MANAGE <ArrowUpRight size={15}/></Link></td>
          </tr>;
        })}
      </tbody></table></div>
      {matching.length===0 && <p className="hw-inventory-empty">No SKUs match this search.</p>}
      {raw?.length===1000 && <p className="hw-inventory-note">Only the first 1,000 stock records are shown. Pagination will be added as the catalogue expands.</p>}
    </section>
    <section className="hw-admin-panel hw-inventory-panel" aria-labelledby="inventory-history-title">
      <div className="hw-inventory-section-head"><div><span className="hw-admin-eyebrow">ACCOUNTABILITY</span><h2 id="inventory-history-title">Recent inventory history</h2></div><ClipboardList size={22}/></div>
      <div className="hw-admin-table-wrap"><table className="hw-admin-table hw-inventory-table"><thead><tr><th>WHEN</th><th>SKU</th><th>CHANGE</th><th>RESULT</th><th>REASON / REFERENCE</th><th>STAFF</th></tr></thead><tbody>
        {history.map(event=>{
          const v=byVariant.get(event.variant_id)?.product_variants;
          return <tr key={event.id}><td>{friendlyTime(event.created_at)}</td><td><code>{v?.sku??event.variant_id.slice(0,8)}</code></td><td>{event.event_type==='threshold'?'THRESHOLD':event.delta>0?`+${event.delta}`:event.delta}</td><td>{event.event_type==='threshold'?`${event.before_threshold} → ${event.after_threshold}`:`${event.before_on_hand} → ${event.after_on_hand}`}</td><td>{event.reason}<small>{event.reference??''}</small></td><td>{event.actor_user_id===staff.userId?'You':`Staff ${event.actor_user_id.slice(0,8)}`}</td></tr>;
        })}
      </tbody></table></div>
      {history.length===0 && <p className="hw-inventory-empty">No adjustments have been recorded yet.</p>}
      <p className="hw-inventory-note">Showing the latest 50 events. Entries are append-only, and order-driven stock reservation is not enabled yet.</p>
    </section>
  </>;
}
