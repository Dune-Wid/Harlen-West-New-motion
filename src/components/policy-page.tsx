import Link from 'next/link';
import {Header} from '@/components/header';
import {Footer} from '@/components/footer';
import {getPublishedPolicy,policyLabels} from '@/lib/commerce/policies';
import type {PolicyKey} from '@/lib/commerce/policies';
export async function PolicyPage({policy}:{policy:PolicyKey}){
 const text=await getPublishedPolicy(policy);
 return <><Header/><main id="storefront-main" className="section-container minimalist-page policy-page">
   <span className="eyebrow eyebrow--gold">HARLEN WEST / CUSTOMER INFORMATION</span>
   <h1 className="display-heading">{policyLabels[policy].toUpperCase()}</h1>
   {text.trim()?<div className="hw-policy-content">{text.trim().split(/\n\s*\n/).map((paragraph,i)=><p key={i}>{paragraph}</p>)}</div>:
     <div className="guide-note"><strong>POLICY PENDING</strong><p>This policy has not been published yet. This website is in development; purchasing should remain disabled until the final terms have been confirmed and added by the store owner.</p></div>}
   {policy === 'privacy_policy' && <section className="hw-policy-content" aria-labelledby="browser-privacy-title">
     <h2 id="browser-privacy-title">Your browser and your data</h2>
     <p>The shopping bag is stored on your device. You can choose whether the site also remembers your wishlist and comparisons. The storefront uses these lists for shopping features and does not send them for advertising or analytics.</p>
     <p>If you contact us through a published support channel, your message and contact details are used to respond. See the cookie notice for storage choices.</p>
     <Link href="/cookies" className="edition-text-link">Cookies &amp; browser storage</Link>
   </section>}
   <Link href="/shop" className="editorial-link">RETURN TO COLLECTION</Link>
 </main><Footer/></>;
}
