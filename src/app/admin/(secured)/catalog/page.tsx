import Link from 'next/link';
import Image from 'next/image';
import { Plus, ArrowUpRight } from 'lucide-react';
import { createAdminClient, requireStaff } from '@/lib/supabase/admin-server';

export const metadata = {title:'Manage Products | HARLEN WEST Admin'};
export const dynamic = 'force-dynamic';
type CatalogRow = {
  id:string; name:string; slug:string; family:string; price_lkr:number;
  is_published:boolean; archived_at:string|null; is_demo:boolean;
  product_colorways:{id:string;is_active:boolean;image_path:string;}[] | null;
};

export default async function AdminCatalog({searchParams}:{searchParams:Promise<{q?:string;error?:string;notice?:string;show?:string}>}) {
  await requireStaff(['owner','manager']);
  const client = await createAdminClient();
  const params = await searchParams;
  const {data,error} = await client.from('products')
    .select('id,name,slug,family,price_lkr,is_published,archived_at,is_demo,product_colorways(id,is_active,image_path)')
    .order('created_at',{ascending:false});
  if(error) throw new Error('Could not load the catalogue. Verify the Phase 3C migration and staff permissions.');
  const all = (data??[]) as CatalogRow[];
  const query=(params.q??'').toLowerCase().trim().slice(0,100);
  const showArchived = params.show === 'archived';
  const items=all.filter(p => (showArchived ? !!p.archived_at : !p.archived_at) && (!query || `${p.name} ${p.slug} ${p.family}`.toLowerCase().includes(query)));
  const published=all.filter(p=>p.is_published && !p.archived_at).length;
  const drafts=all.filter(p=>!p.is_published && !p.archived_at).length;
  const archived=all.filter(p=>!!p.archived_at).length;
  return <>
    <div className="hw-admin-page-head"><div><span className="hw-admin-eyebrow">CATALOGUE / PRODUCT MANAGEMENT</span><h1>The product edit.</h1><p>Create drafts, organize colours, assign SKUs and publish when ready.</p></div><Link href="/admin/catalog/new" className="hw-catalog-button hw-catalog-button--navy"><Plus size={16}/> ADD PRODUCT</Link></div>
    {params.error && <p className="hw-catalog-feedback hw-catalog-feedback--error" role="alert">{params.error.slice(0,200)}</p>}
    {params.notice && <p className="hw-catalog-feedback" role="status">{params.notice.slice(0,200)}</p>}
    <div className="hw-catalog-metrics"><div><small>PUBLISHED</small><strong>{published}</strong></div><div><small>DRAFTS</small><strong>{drafts}</strong></div><div><small>ARCHIVED</small><strong>{archived}</strong></div></div>
    <form className="hw-catalog-toolbar" action="/admin/catalog" method="get"><label>Find a shirt <input name="q" type="search" placeholder="Search by name, slug or family" defaultValue={query}/></label><label>View <select name="show" defaultValue={showArchived?'archived':'current'}><option value="current">Current</option><option value="archived">Archived</option></select></label><button className="hw-catalog-button" type="submit">FILTER</button></form>
    <div className="hw-admin-panel hw-catalog-list-panel"><div className="hw-admin-table-wrap"><table className="hw-admin-table"><thead><tr><th>PRODUCT</th><th>FAMILY</th><th>ACTIVE COLOURS</th><th>PRICE</th><th>STATUS</th><th></th></tr></thead><tbody>
      {items.map(p=><tr key={p.id}><td><div className="hw-admin-product-cell">{p.product_colorways?.[0]?.image_path && <div className="hw-admin-product-image"><Image src={p.product_colorways[0].image_path} fill sizes="48px" alt=""/></div>}<span><strong>{p.name}</strong><small>{p.slug}{p.is_demo?' · demo':''}</small></span></div></td><td>{p.family}</td><td>{p.product_colorways?.filter(c=>c.is_active).length??0}</td><td>LKR {p.price_lkr.toLocaleString('en-LK')}</td><td><span className={`hw-catalog-pill ${p.archived_at?'hw-catalog-pill--muted':p.is_published?'hw-catalog-pill--published':'hw-catalog-pill--draft'}`}>{p.archived_at?'ARCHIVED':p.is_published?'PUBLISHED':'DRAFT'}</span></td><td><Link className="hw-catalog-table-link" href={`/admin/catalog/${encodeURIComponent(p.id)}`} aria-label={`Edit ${p.name}`}>EDIT <ArrowUpRight size={15}/></Link></td></tr>)}
    </tbody></table></div>{items.length===0 && <div className="hw-catalog-empty">No matching products found. <Link href="/admin/catalog/new">Create a draft.</Link></div>}</div>
    <p className="hw-admin-table-note">Products are never permanently deleted here. Archiving removes them from the storefront while preserving future order relationships. Stock editing and uploads are separate upcoming phases.</p>
  </>;
}
