import Link from 'next/link';
import {Header} from '@/components/header';import {Footer} from '@/components/footer';
import {getContactDetails} from '@/lib/commerce/policies';
export const dynamic='force-dynamic';export const metadata={title:'Contact HARLEN WEST'};
export default async function Page(){
 const {email,whatsapp}=await getContactDetails();const digits=whatsapp.replace(/[^0-9]/g,'');
 return <><Header/><main id="storefront-main" className="section-container minimalist-page policy-page"><span className="eyebrow eyebrow--gold">HARLEN WEST / CUSTOMER CARE</span>
 <h1 className="display-heading">CONTACT US.</h1><p>Questions about a shirt, fit or an order? Our team will be happy to help.</p>
 {email||digits?<div className="hw-policy-content">{email&&<p><a href={`mailto:${email}`}>Email: {email}</a></p>}{digits&&<p><a href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer">WhatsApp: {whatsapp}</a></p>}</div>:<div className="guide-note"><strong>CONTACT DETAILS PENDING</strong><p>Contact details will be published once our support channels are ready.</p></div>}
 <Link href="/shop" className="editorial-link">RETURN TO COLLECTION</Link></main><Footer/></>;
}
