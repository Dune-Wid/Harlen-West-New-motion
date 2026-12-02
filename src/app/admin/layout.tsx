import './admin.css';
import './catalog-editor.css';
import './inventory.css';

export const metadata = { title: 'HARLEN WEST Admin', robots: { index: false, follow: false } };
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="hw-admin-root">{children}</div>;
}
