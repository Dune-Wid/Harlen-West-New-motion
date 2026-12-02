import Link from 'next/link';import { ArrowRight } from 'lucide-react';
export default function NotFound(){return <main className="not-found"><h1 className="display-heading">A different path.</h1><p>We couldn&apos;t find that page.</p><Link href="/" className="button button--dark">RETURN HOME <ArrowRight size={16}/></Link></main>}
