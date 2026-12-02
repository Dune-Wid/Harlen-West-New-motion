import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, LockKeyhole } from 'lucide-react';
import { adminSignIn } from './actions';

export const metadata = { title: 'Staff Sign In | HARLEN WEST', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

type Props = { searchParams: Promise<{ error?: string }> };
export default async function StaffLogin({ searchParams }: Props) {
  const { error } = await searchParams;
  const feedback = error === 'restricted'
    ? 'This account is not authorised for the HARLEN WEST administration area.'
    : error === 'invalid'
      ? 'Unable to sign in. Check your email and password.'
      : null;

  return <main className="hw-admin-login-screen">
    <div className="hw-admin-login-side" aria-hidden="true">
      <Image src="/images/campaign/hero-main.webp" alt="" fill sizes="(max-width: 800px) 100vw, 53vw" priority className="hw-admin-login-photo" />
      <div className="hw-admin-login-veil" />
      <span className="hw-admin-login-edition">HARLEN WEST / PRIVATE WORKSPACE</span>
      <div className="hw-admin-login-quote">THE WORK<br/><em>BEHIND THE DETAIL.</em></div>
    </div>
    <div className="hw-admin-login-form-area">
      <Link href="/" className="hw-admin-back"><ArrowLeft size={15}/> BACK TO STORE</Link>
      <div className="hw-admin-login-card">
        <div className="hw-admin-brand">HARLEN WEST<span>ADMINISTRATION</span></div>
        <div className="hw-admin-login-icon"><LockKeyhole size={21} strokeWidth={1.5}/></div>
        <span className="hw-admin-eyebrow">STAFF ACCESS ONLY</span>
        <h1>Welcome back.</h1>
        <p>Sign in with your approved staff account to manage the HARLEN WEST workspace.</p>
        {feedback && <div className="hw-admin-alert" role="alert">{feedback}</div>}
        <form action={adminSignIn} className="hw-admin-login-form">
          <label htmlFor="staff-email">EMAIL ADDRESS</label>
          <input type="email" id="staff-email" name="email" autoComplete="username" maxLength={254} placeholder="name@example.com" required />
          <label htmlFor="staff-password">PASSWORD</label>
          <input type="password" id="staff-password" name="password" autoComplete="current-password" placeholder="Your password" required />
          <button type="submit" className="hw-admin-primary">SIGN IN TO DASHBOARD <ArrowRight size={17}/></button>
        </form>
        <span className="hw-admin-login-help">Access is granted by the store owner. Public account creation is disabled.</span>
      </div>
      <span className="hw-admin-login-foot">© HARLEN WEST · PRIVATE ADMIN PORTAL</span>
    </div>
  </main>;
}
