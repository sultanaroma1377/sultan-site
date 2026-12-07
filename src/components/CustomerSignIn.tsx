import { useState } from 'react';
import { Button } from './ui/button';
import { supabase } from '@/integrations/supabase/client';
import { syncCloudCustomer } from '@/lib/customer-sync';
import { sessionEndpoint } from '@/lib/otp-session';

export function CustomerSignIn({ signup, onDone, onBack }: { signup:boolean; onDone:()=>void; onBack:()=>void }) {
  const [step,setStep] = useState<'email'|'code'>('email'); const [emailCode,setEmailCode] = useState(signup);
  const [email,setEmail] = useState(''); const [code,setCode] = useState(''); const [password,setPassword] = useState(''); const [token,setToken] = useState(''); const [expiresAt,setExpiresAt] = useState(0); const [busy,setBusy] = useState(false); const [error,setError] = useState('');
  async function submit() {
    setBusy(true); setError('');
    try {
      if (emailCode && step==='email') { const r = await postOtp('send-otp',{email}); if(r.success!==true || typeof r.token!=='string' || typeof r.expiresAt!=='number') throw new Error('Could not send the code. Please try again.'); setToken(r.token); setExpiresAt(r.expiresAt); setStep('code'); return; }
      if (emailCode && step==='code') {
        const proof = {email,otp:code,token,expiresAt};
        const r = await postOtp('verify-otp',proof); if(r.verified!==true) throw new Error('Invalid or expired code.');
        const response = await fetch(sessionEndpoint(window.location.origin), {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(proof)});
        const body = await response.json().catch(()=>({}));
        if(!response.ok || !body.session) throw new Error(body.error || 'Could not sign in. Request a new code.');
        const { error } = await supabase.auth.setSession(body.session); if(error) throw error;
        setToken(''); setCode(''); setExpiresAt(0);
      }
      else { const { error } = await supabase.auth.signInWithPassword({email:email.trim(),password}); if(error) throw error; }
      const customer = await syncCloudCustomer();
      if(!customer) throw new Error('Could not open your shopping account. Please try again.');
      onDone();
    } catch(e) { setError(e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); }
  }
  async function postOtp(name:string, body:object) { const res = await fetch(`/.netlify/functions/${name}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}); const r = await res.json().catch(()=>({})) as Record<string,unknown>; if(!res.ok) throw new Error(typeof r['error']==='string' ? r['error'] : 'Please try again.'); return r; }
  return <div className="mt-6 space-y-5 px-4"><h3 className="font-serif text-2xl">{signup ? 'Create account' : emailCode ? 'Sign in with email code' : 'Login'}</h3>{emailCode && <p className="text-sm text-muted-foreground">{step==='email' ? '1 · Verify your email' : '2 · Enter your verification code'}</p>}<form className="space-y-4" onSubmit={e => { e.preventDefault(); void submit(); }}>
    <label className="block text-sm">Email address<input type="email" autoComplete="email" className="mt-1 w-full rounded-md border bg-background px-3 py-2" value={email} onChange={e=>setEmail(e.target.value)} required disabled={busy || (emailCode && step!=='email')}/></label>
    {emailCode && step==='code' && <label className="block text-sm">Verification code<input aria-label="Verification code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} className="mt-1 w-full rounded-md border bg-background px-3 py-2" value={code} onChange={e=>setCode(e.target.value)} required disabled={busy}/></label>}
    {!emailCode && <label className="block text-sm">Password<input type="password" autoComplete="current-password" className="mt-1 w-full rounded-md border bg-background px-3 py-2" value={password} onChange={e=>setPassword(e.target.value)} minLength={6} required disabled={busy}/></label>}
    {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}<Button type="submit" disabled={busy} className="w-full">{busy ? 'Please wait…' : !emailCode ? 'Login' : step==='email' ? 'Send OTP' : 'Verify OTP'}</Button>
  </form>{!signup && <Button variant="outline" className="w-full" disabled={busy} onClick={()=>{setEmailCode(!emailCode);setStep('email');setCode('');setToken('');setExpiresAt(0);setError('');}}>{emailCode ? 'Use email and password' : 'Sign in with email code'}</Button>}{emailCode && step==='code' && <Button variant="outline" disabled={busy} onClick={()=>{setCode('');setToken('');setExpiresAt(0);setStep('email');}}>Change email or resend</Button>}<Button variant="link" className="w-full" disabled={busy} onClick={onBack}>Back</Button></div>;
}
