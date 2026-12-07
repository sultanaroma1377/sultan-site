import { useState } from 'react';
import { Button } from './ui/button';
import { supabase } from '@/integrations/supabase/client';
import { syncCloudCustomer } from '@/lib/customer-sync';
import { UsernameForm } from './UsernameForm';

export function CustomerSignIn({ signup, onDone, onBack }: { signup:boolean; onDone:()=>void; onBack:()=>void }) {
  const [step,setStep] = useState<'email'|'code'|'account'>('email'); const [pickName,setPickName] = useState(false);
  const [email,setEmail] = useState(''); const [code,setCode] = useState(''); const [username,setUsername] = useState(''); const [password,setPassword] = useState(''); const [token,setToken] = useState(''); const [expiresAt,setExpiresAt] = useState(0); const [notice,setNotice] = useState(''); const [busy,setBusy] = useState(false); const [error,setError] = useState('');
  async function submit() {
    setBusy(true); setError(''); setNotice('');
    try {
      if (signup && step==='email') { const r = await postOtp('send-otp',{email}); if(r.success!==true || typeof r.token!=='string' || typeof r.expiresAt!=='number') throw new Error('Could not send the code. Please try again.'); setToken(r.token); setExpiresAt(r.expiresAt); setStep('code'); return; }
      if (signup && step==='code') { const r = await postOtp('verify-otp',{email,otp:code,token,expiresAt}); if(r.verified!==true) throw new Error('Invalid or expired code.'); setStep('account'); return; }
      if (signup) { const { data, error } = await supabase.auth.signUp({email:email.trim(),password,options:{emailRedirectTo:window.location.origin,data:{username}}}); if(error) throw error; if(!data.session){ setNotice('Account created. Check your email to confirm it, then log in.'); return; } }
      else { const { error } = await supabase.auth.signInWithPassword({email:email.trim(),password}); if(error) throw error; }
      const customer = await syncCloudCustomer();
      if(customer?.username.startsWith('customer-')) setPickPick(); else onDone();
    } catch(e) { setError(e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); }
  }
  async function postOtp(name:string, body:object) { const res = await fetch(`/.netlify/functions/${name}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}); const r = await res.json().catch(()=>({})) as Record<string,unknown>; if(!res.ok) throw new Error(typeof r['error']==='string' ? r['error'] : 'Please try again.'); return r; }
  function setPickPick() { setPickName(true); }
  if(pickName) return <div className="mt-6 space-y-4 px-4"><h3 className="font-serif text-2xl">Choose your username</h3><UsernameForm onSaved={onDone}/></div>;
  return <div className="mt-6 space-y-5 px-4"><h3 className="font-serif text-2xl">{signup ? 'Create account' : 'Login'}</h3>{signup && <p className="text-sm text-muted-foreground">{step==='email' ? '1 · Verify your email' : step==='code' ? '2 · Enter your verification code' : '3 · Choose your account details'}</p>}<form className="space-y-4" onSubmit={e => { e.preventDefault(); void submit(); }}>
    <label className="block text-sm">Email address<input type="email" autoComplete="email" className="mt-1 w-full rounded-md border bg-background px-3 py-2" value={email} onChange={e=>setEmail(e.target.value)} required disabled={busy || (signup && step!=='email')}/></label>
    {signup && step==='code' && <label className="block text-sm">Verification code<input aria-label="Verification code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} className="mt-1 w-full rounded-md border bg-background px-3 py-2" value={code} onChange={e=>setCode(e.target.value)} required disabled={busy}/></label>}
    {signup && step==='account' && <label className="block text-sm">Unique username<input className="mt-1 w-full rounded-md border bg-background px-3 py-2" value={username} onChange={e=>setUsername(e.target.value)} minLength={3} maxLength={30} pattern="[A-Za-z0-9_.]+" required disabled={busy}/></label>}
    {(!signup || step==='account') && <label className="block text-sm">Password<input type="password" autoComplete={signup ? 'new-password':'current-password'} className="mt-1 w-full rounded-md border bg-background px-3 py-2" value={password} onChange={e=>setPassword(e.target.value)} minLength={6} required disabled={busy}/></label>}
    {notice && <p role="status" className="text-sm">{notice}</p>}{error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}<Button type="submit" disabled={busy} className="w-full">{busy ? 'Please wait…' : !signup ? 'Login' : step==='email' ? 'Send OTP' : step==='code' ? 'Verify OTP' : 'Create account'}</Button>
  </form>{signup && step==='code' && <Button variant="outline" disabled={busy} onClick={()=>{setCode('');setToken('');setExpiresAt(0);setStep('email');}}>Change email or resend</Button>}<Button variant="link" className="w-full" disabled={busy} onClick={onBack}>Back</Button></div>;
}
