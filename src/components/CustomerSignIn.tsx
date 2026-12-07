import { useState } from 'react';
import { Button } from './ui/button';
import { PasswordInput } from './PasswordInput';
import { supabase } from '@/integrations/supabase/client';
import { syncCloudCustomer } from '@/lib/customer-sync';
import { sessionEndpoint, resetEndpoint } from '@/lib/otp-session';

type Mode = 'login' | 'code' | 'signup' | 'forgot';
const field = 'mt-1 w-full rounded-md border bg-background px-3 py-2';

export function CustomerSignIn({ signup, onDone, onBack }: { signup:boolean; onDone:()=>void; onBack:()=>void }) {
  const [mode,setMode] = useState<Mode>(signup ? 'signup' : 'login'); const [step,setStep] = useState<'email'|'code'>('email');
  const [email,setEmail] = useState(''); const [code,setCode] = useState(''); const [password,setPassword] = useState(''); const [token,setToken] = useState(''); const [expiresAt,setExpiresAt] = useState(0);
  const [sentTo,setSentTo] = useState(''); const [exists,setExists] = useState(false); const [busy,setBusy] = useState(false); const [error,setError] = useState('');
  const emailCode = mode === 'code' || mode === 'signup';
  function switchMode(next: Mode) { setMode(next); setStep('email'); setCode(''); setToken(''); setExpiresAt(0); setPassword(''); setError(''); setExists(false); setSentTo(''); }
  async function finish() { const customer = await syncCloudCustomer(); if(!customer) throw new Error('Could not open your shopping account. Please try again.'); onDone(); }
  async function json(url: string, body: object) { const res = await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}); const r = await res.json().catch(()=>({})) as Record<string,unknown>; if(!res.ok) throw new Error(typeof r['error']==='string' ? r['error'] : 'Please try again.'); return r; }
  async function submit() {
    setBusy(true); setError(''); setExists(false);
    try {
      if (mode === 'forgot') {
        const url = resetEndpoint(window.location.origin);
        if (step==='email') { const r = await json(url,{action:'send',identifier:email}); setToken(String(r['token'])); setExpiresAt(Number(r['expiresAt'])); setSentTo(String(r['sentTo'] ?? '')); setStep('code'); return; }
        const r = await json(url,{action:'reset',identifier:email,otp:code,token,expiresAt,password}) as { session?: { access_token:string; refresh_token:string } };
        if (!r.session) throw new Error('Password changed. Please log in.');
        const { error } = await supabase.auth.setSession(r.session); if(error) throw error;
        return await finish();
      }
      if (emailCode && step==='email') {
        if (mode==='signup') { const { data } = await supabase.rpc('account_exists',{account_email:email}); if (data) { setExists(true); return; } }
        const r = await json('/.netlify/functions/send-otp',{email}); if(r['success']!==true || typeof r['token']!=='string' || typeof r['expiresAt']!=='number') throw new Error('Could not send the code. Please try again.');
        setToken(r['token']); setExpiresAt(r['expiresAt']); setStep('code'); return;
      }
      if (emailCode) {
        const proof = {email,otp:code,token,expiresAt};
        const r = await json('/.netlify/functions/verify-otp',proof); if(r['verified']!==true) throw new Error('Invalid or expired code.');
        const body = await json(sessionEndpoint(window.location.origin), proof) as { session?: { access_token:string; refresh_token:string } };
        if(!body.session) throw new Error('Could not sign in. Request a new code.');
        const { error } = await supabase.auth.setSession(body.session); if(error) throw error;
        setToken(''); setCode(''); setExpiresAt(0);
      } else { const { error } = await supabase.auth.signInWithPassword({email:email.trim(),password}); if(error) throw new Error(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message); }
      await finish();
    } catch(e) { setError(e instanceof Error ? e.message : 'Please try again.'); } finally { setBusy(false); }
  }
  const title = mode==='signup' ? 'Create account' : mode==='code' ? 'Sign in with email code' : mode==='forgot' ? 'Forgot password' : 'Login';
  const label = mode==='login' ? 'Login' : step==='email' ? 'Send OTP' : mode==='forgot' ? 'Verify OTP & reset password' : 'Verify OTP';
  return <div className="mt-6 space-y-5 px-4"><h3 className="font-serif text-2xl">{title}</h3>
    {emailCode && <p className="text-sm text-muted-foreground">{step==='email' ? '1 · Verify your email' : '2 · Enter your verification code'}</p>}
    {mode==='forgot' && <p className="text-sm text-muted-foreground">{step==='email' ? 'Enter your email or username. We\'ll send a code to the email on your account.' : `Code sent to ${sentTo}. Enter it and choose a new password.`}</p>}
    <form className="space-y-4" onSubmit={e => { e.preventDefault(); void submit(); }}>
    <label className="block text-sm">{mode==='forgot' ? 'Email or username' : 'Email address'}<input type={mode==='forgot' ? 'text' : 'email'} autoComplete={mode==='forgot' ? 'username' : 'email'} className={field} value={email} onChange={e=>{setEmail(e.target.value); setExists(false);}} required disabled={busy || ((emailCode || mode==='forgot') && step!=='email')}/></label>
    {(emailCode || mode==='forgot') && step==='code' && <label className="block text-sm">Verification code<input aria-label="Verification code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} className={field} value={code} onChange={e=>setCode(e.target.value)} required disabled={busy}/></label>}
    {(mode==='login' || (mode==='forgot' && step==='code')) && <label className="block text-sm">{mode==='forgot' ? 'New password' : 'Password'}<PasswordInput aria-label={mode==='forgot' ? 'New password' : 'Password'} autoComplete={mode==='forgot' ? 'new-password' : 'current-password'} value={password} onChange={e=>setPassword(e.target.value)} minLength={6} required disabled={busy}/></label>}
    {exists && <div role="alert" className="rounded-md border border-primary/40 bg-primary/10 p-3 text-sm">An account already exists with this email. <button type="button" className="font-semibold underline" onClick={()=>switchMode('login')}>Log in instead</button></div>}
    {error && <p role="alert" className="break-words text-sm text-destructive">{error}</p>}
    <Button type="submit" disabled={busy} className="w-full">{busy ? 'Please wait…' : label}</Button>
  </form>
    {mode==='login' && <Button variant="link" className="w-full" disabled={busy} onClick={()=>switchMode('forgot')}>Forgot password?</Button>}
    {(mode==='login' || mode==='code') && <Button variant="outline" className="w-full" disabled={busy} onClick={()=>switchMode(mode==='code' ? 'login' : 'code')}>{mode==='code' ? 'Use email and password' : 'Sign in with email code'}</Button>}
    {(emailCode || mode==='forgot') && step==='code' && <Button variant="outline" disabled={busy} onClick={()=>{setCode('');setToken('');setExpiresAt(0);setStep('email');}}>Change email or resend</Button>}
    {mode==='forgot' && <Button variant="outline" className="w-full" disabled={busy} onClick={()=>switchMode('login')}>Back to login</Button>}
    <Button variant="link" className="w-full" disabled={busy} onClick={onBack}>Back</Button></div>;
}
