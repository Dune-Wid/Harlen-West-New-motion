import Link from 'next/link';
import { ArrowUpRight, Boxes, CircleCheck, Layers, ShieldCheck, Shirt, Sparkles } from 'lucide-react';
import { catalogSource, getStorefrontProducts } from '@/lib/supabase/catalog-source';
import { createAdminClient, mayManageCatalog, requireStaff, roleLabel } from '@/lib/supabase/admin-server';

export const metadata = { title: 'Overview | HARLEN WEST Admin' };
export const dynamic = 'force-dynamic';

export default async function AdminOverview() {
  const staff = await requireStaff();
  const canSeeCatalog = mayManageCatalog(staff.role);
  const products = canSeeCatalog ? await getStorefrontProducts() : [];
  const colors = products.reduce((sum, product) => sum + product.colors.length, 0);
  const db=await createAdminClient();
  const {count:orderCount}=await db.from('orders').select('id',{count:'exact',head:true});

  const stats = canSeeCatalog ? [
    { label: 'Published shirts', value: String(products.length).padStart(2, '0'), Icon: Shirt, note: 'Visible in storefront' },
    { label: 'Colourways', value: String(colors).padStart(2, '0'), Icon: Layers, note: 'Across published shirts' },
    { label: 'Orders', value: orderCount==null?'—':String(orderCount), Icon: Boxes, note: 'Customer orders in database' },
  ] : [
    { label: 'Assigned role', value: 'STAFF', Icon: ShieldCheck, note: 'Fulfilment access verified' },
    { label: 'Orders', value: orderCount==null?'—':String(orderCount), Icon: Layers, note: 'Staff-only order register' },
    { label: 'Workspace', value: 'READY', Icon: CircleCheck, note: 'Secure sign-in active' },
  ];

  return <>
    <div className="hw-admin-page-head"><div><div className="hw-admin-eyebrow">THE CONTROL ROOM / 001</div><h1>Good to have you back.</h1><p>Welcome to the HARLEN WEST workspace. Your access level is <strong>{roleLabel(staff.role)}</strong>.</p></div><div className="hw-admin-status"><span/> STAFF SESSION VERIFIED</div></div>
    <div className="hw-admin-metrics">{stats.map(({ label, value, Icon, note }) => <div className="hw-admin-metric" key={label}><div className="hw-admin-metric-title"><span>{label}</span><Icon size={21} strokeWidth={1.5}/></div><strong>{value}</strong><small>{note}</small></div>)}</div>
    <div className="hw-admin-panel-grid"><section className="hw-admin-panel hw-admin-panel--large"><span className="hw-admin-eyebrow">YOUR WORKSPACE</span><h2>Built to grow with the brand.</h2><p>Your storefront is already connected to Supabase. Product management, stock adjustments, photography and order operations are in the same workspace. Configure delivery settings and test checkout before launch.</p><div className="hw-admin-next-step"><Sparkles size={20}/><div><strong>Next milestone: Launch preparation</strong><span>Verify real photographs, accurate inventory, customer policies, hosted payments and shipping before accepting orders.</span></div></div></section><section className="hw-admin-panel"><span className="hw-admin-eyebrow">QUICK ACCESS</span><h2>Where next?</h2><div className="hw-admin-shortcuts">{canSeeCatalog && <Link href="/admin/catalog">VIEW CATALOGUE <ArrowUpRight size={17}/></Link>}<Link href="/admin/orders">ORDERS <ArrowUpRight size={17}/></Link><Link href="/admin/settings">ACCOUNT DETAILS <ArrowUpRight size={17}/></Link></div></section></div>
    <div className="hw-admin-notice"><ShieldCheck size={20}/><span>Commerce release candidate: Staff access is enforced. Live checkout stays disabled until you explicitly enable it after launch testing.</span></div>
  </>;
}
