import type {Metadata} from 'next';
import {PolicyPage} from '@/components/policy-page';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Returns | HARLEN WEST'};
export default function Page(){return <PolicyPage policy="returns_policy"/>;}
