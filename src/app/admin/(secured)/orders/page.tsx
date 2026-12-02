import Link from 'next/link';import {ClipboardList,ArrowUpRight} from 'lucide-react';
import {createAdminClient,requireStaff} from '@/lib/supabase/admin-server';
export const dynamic='force-dynamic';export const metadata={title:'Orders | HARLEN WEST Admin'};
export default async function OrdersPage({searchParams}:{searchParams:Promise<{status?:string}>}){
 await requireStaff(['owner','manager','fulfilment']);const params=await searchParams;
 const client=await createAdminClient();
 let query=client.from('orders').select('id,public_reference,shipping_name,total_lkr,status,payment_status,payment_method,created_at').order('created_at',{ascending:false}).limit(100);
 if(['pending','confirmed','fulfilling','shipped','delivered','cancelled'].includes(params.status??''))query=query.eq('status',params.status);
 const {data,error}=await query;
 if(error)throw new Error('Unable to load orders. Apply the commerce migration and verify staff permissions.');
 return <><div className="hw-admin-page-head"><div><div className="hw-admin-eyebrow">OPERATIONS / CUSTOMER ORDERS</div><h1>Orders in motion.</h1><p>Private order queue, payment state and fulfilment. Never ship an unverified card payment.</p></div></div>
 <section className="hw-admin-panel"><div className="hw-commerce-toolbar"><strong><ClipboardList size={18}/> {data?.length??0} recent orders</strong><form><select name="status" defaultValue={params.status??''}><option value="">All statuses</option>{['pending','confirmed','fulfilling','shipped','delivered','cancelled'].map(s=><option key={s}>{s}</option>)}</select><button type="submit">FILTER</button></form></div><div className="hw-admin-table-wrap"><table className="hw-admin-table"><thead><tr><th>ORDER</th><th>CUSTOMER</th><th>TOTAL</th><th>PAYMENT</th><th>STATUS</th><th></th></tr></thead><tbody>{(data??[]).map(o=><tr key={o.id}><td><strong>{o.public_reference}</strong><small>{new Date(o.created_at).toLocaleDateString('en-LK')}</small></td><td>{o.shipping_name}</td><td>LKR {o.total_lkr.toLocaleString('en-LK')}</td><td>{o.payment_status} / {o.payment_method}</td><td>{o.status.toUpperCase()}</td><td><Link href={`/admin/orders/${o.id}`}>OPEN <ArrowUpRight size={15}/></Link></td></tr>)}</tbody></table></div>{!data?.length&&<p className="hw-commerce-empty">No orders yet. Real orders will appear here once checkout is configured and enabled.</p>}</section></>;
}
