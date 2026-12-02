import type {Metadata} from 'next';
import {PolicyPage} from '@/components/policy-page';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Privacy | HARLEN WEST'};
export default function Page(){return <PolicyPage policy="privacy_policy"/>;}
