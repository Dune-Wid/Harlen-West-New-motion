import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { requireStaff } from '@/lib/supabase/admin-server';
import { ProductFields } from '@/components/admin/catalog-fields';

export const metadata={title:'New Product | HARLEN WEST Admin'};
export const dynamic='force-dynamic';
export default async function NewProduct({searchParams}:{searchParams:Promise<{error?:string}>}){
  await requireStaff(['owner','manager']);
  const feedback=await searchParams;
  return <>
    <Link href="/admin/catalog" className="hw-catalog-back"><ArrowLeft size={15}/> BACK TO CATALOGUE</Link>
    <div className="hw-admin-page-head"><div><div className="hw-admin-eyebrow">CATALOGUE / NEW PRODUCT</div><h1>A new essential.</h1><p>Start as a private draft. Colours and sizes come next.</p></div></div>
    {feedback.error && <p className="hw-catalog-feedback hw-catalog-feedback--error" role="alert">{feedback.error.slice(0,200)}</p>}
    <div className="hw-admin-panel hw-catalog-editor-panel"><ProductFields/></div>
  </>;
}
