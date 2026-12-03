'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { saveBrowserPreference, useBrowserPreference } from '@/lib/browser-preferences';
import { StorefrontDialog } from './storefront-dialog';

function PreferenceActions({ onSave }: { onSave?: () => void }) {
  return (
    <div className="preference-actions">
      <button type="button" onClick={() => { saveBrowserPreference('essential'); onSave?.(); }}>Essential only</button>
      <button type="button" onClick={() => { saveBrowserPreference('remember'); onSave?.(); }}>Remember my lists</button>
    </div>
  );
}

export function CookieNotice() {
  const preference = useBrowserPreference();
  const pathname = usePathname();
  if (preference !== null || pathname === '/admin' || pathname.startsWith('/admin/')) return null;

  return (
    <aside className="cookie-notice" aria-labelledby="cookie-notice-title">
      <h2 id="cookie-notice-title">Cookies &amp; browser storage</h2>
      <p>Your shopping bag is saved on this device. You can also let this browser remember your wishlist and comparisons. <Link href="/cookies">Learn more</Link></p>
      <PreferenceActions />
    </aside>
  );
}

export function CookieSettingsButton() {
  const [open, setOpen] = useState(false);
  const preference = useBrowserPreference();
  const close = () => setOpen(false);

  return (
    <>
      <button className="cookie-settings-trigger" type="button" onClick={() => setOpen(true)}>Cookie settings</button>
      {open && (
        <StorefrontDialog label="Cookie settings" className="cookie-settings-layer" onDismiss={close}>
          <section className="cookie-settings">
            <div className="cookie-settings-heading">
              <h2>Cookie settings</h2>
              <button className="icon-button" type="button" data-dialog-focus aria-label="Close cookie settings" onClick={close}><X size={21} aria-hidden="true" /></button>
            </div>
            <dl>
              <dt>Essential storage</dt>
              <dd>Remembers your bag and this choice. Always on.</dd>
              <dt>Saved lists</dt>
              <dd>Remembers your wishlist and comparisons between visits when you allow it.</dd>
            </dl>
            <p className="cookie-current">Current selection: {preference === 'remember' ? 'Remember my lists' : preference === 'essential' ? 'Essential only' : 'No choice saved'}</p>
            <PreferenceActions onSave={close} />
          </section>
        </StorefrontDialog>
      )}
    </>
  );
}
