import type {Metadata} from 'next';
import {PolicyPage} from '@/components/policy-page';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Terms | HARLEN WEST'};
export default function Page(){return <PolicyPage policy="terms_policy"/>;}
