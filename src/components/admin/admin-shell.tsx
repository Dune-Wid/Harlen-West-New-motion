import Link from 'next/link';
import { Boxes, ChevronRight, ClipboardList, Package, Home, LayoutDashboard, Settings2, ShieldCheck, Users, LogOut, ExternalLink } from 'lucide-react';
import { adminSignOut } from '@/app/admin/login/actions';
import { mayManageCatalog, mayManageTeam, roleLabel, type StaffSession } from '@/lib/supabase/admin-server';

export function AdminShell({ staff, children }: { staff: StaffSession; children: React.ReactNode }) {
  const links = [
    { href: '/admin', label: 'Overview', Icon: LayoutDashboard, show: true },
    { href: '/admin/catalog', label: 'Catalogue', Icon: Boxes, show: mayManageCatalog(staff.role) },
    { href: '/admin/inventory', label: 'Inventory', Icon: Package, show: true },
    { href: '/admin/orders', label: 'Orders', Icon: ClipboardList, show: true },
    { href: '/admin/team', label: 'Team access', Icon: Users, show: mayManageTeam(staff.role) },
    { href: '/admin/settings', label: 'Settings', Icon: Settings2, show: true },
  ].filter(link => link.show);

  return <div className="hw-admin-layout">
    <aside className="hw-admin-sidebar">
      <Link href="/admin" className="hw-admin-sidebar-brand">HARLEN WEST<span>PRIVATE WORKSPACE</span></Link>
      <div className="hw-admin-sidebar-section">WORKSPACE</div>
      <nav className="hw-admin-sidebar-nav" aria-label="Administration navigation">
        {links.map(({ href, label, Icon }) => <Link key={href} href={href}><Icon size={17} strokeWidth={1.65}/><span>{label}</span><ChevronRight size={13} className="hw-admin-link-chevron"/></Link>)}
      </nav>
      <div className="hw-admin-sidebar-bottom">
        <Link href="/" className="hw-admin-sidebar-store"><ExternalLink size={16}/> VIEW STOREFRONT</Link>
        <div className="hw-admin-sidebar-staff"><div className="hw-admin-avatar">{staff.email.slice(0, 1).toUpperCase() || 'H'}</div><div><strong>{roleLabel(staff.role)}</strong><small title={staff.email}>{staff.email}</small></div></div>
        <form action={adminSignOut}><button className="hw-admin-signout" type="submit"><LogOut size={16}/> SIGN OUT</button></form>
      </div>
    </aside>
    <div className="hw-admin-main">
      <header className="hw-admin-topbar">
        <div className="hw-admin-mobile-brand">HARLEN WEST <span>ADMIN</span></div>
        <span className="hw-admin-topbar-label"><ShieldCheck size={17}/> SECURE STAFF WORKSPACE</span>
        <Link href="/" className="hw-admin-topbar-store"><Home size={17}/> STOREFRONT</Link>
      </header>
      <div className="hw-admin-mobile-nav" aria-label="Mobile administration navigation">
        {links.map(({ href, label }) => <Link key={href} href={href}>{label}</Link>)}
      </div>
      <div className="hw-admin-content">{children}</div>
    </div>
  </div>;
}
