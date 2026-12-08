import { test, expect } from 'bun:test';
import { exchangeOtpProof } from './otp-session.server';
import { sessionEndpoint } from './otp-session';
const proof = () => ({ email:' Customer@Example.com ', otp:' 123456 ', token:'a'.repeat(64), expiresAt:Date.now()+600000 });
function deps(verified = true, unused = true) {
  const calls: string[] = [];
  return {calls, verify:async ()=>{calls.push('verify');return verified;}, consume:async ()=>{calls.push('consume');return unused;}, mint:async (email:string)=>{calls.push(`mint:${email}`);return {access_token:'fake-test-access',refresh_token:'fake-test-refresh'};}};
}
test('successful independent verification consumes proof before issuing a normalized-email session', async()=>{
  const d=deps();const result=await exchangeOtpProof(proof(),d);
  expect(d.calls).toEqual(['verify','consume','mint:customer@example.com']);
  expect(Object.keys(result).sort()).toEqual(['access_token','refresh_token']);
});
test('a browser verified flag cannot mint a session when Netlify rejects the code',async()=>{
  const d=deps(false); await expect(exchangeOtpProof({...proof(),verified:true},d)).rejects.toThrow('Invalid or expired code');
  expect(d.calls).toEqual(['verify']);
});
test('a previously consumed proof cannot open another session',async()=>{
  const d=deps(true,false);await expect(exchangeOtpProof(proof(),d)).rejects.toThrow('already been used');expect(d.calls).toEqual(['verify','consume']);
});
test('expired or malformed proof never reaches the verifier or privileged operations',async()=>{
  for(const input of [{...proof(),expiresAt:Date.now()-1},{...proof(),expiresAt:Date.now()+7200000},{...proof(),otp:'12'},null]){
    const d=deps();await expect(exchangeOtpProof(input,d)).rejects.toThrow();expect(d.calls).toEqual([]);
  }
});
test('caller-supplied role and identity never reach session issuance',async()=>{
  const d=deps();await exchangeOtpProof({...proof(),role:'admin',userId:'someone-else',email:' Customer@Example.com '},d);
  expect(d.calls).toEqual(['verify','consume','mint:customer@example.com']);
});
test('a sign-up password is saved only for the verified email, after the code is proven',async()=>{
  const d=deps();const saved:string[]=[];
  await exchangeOtpProof({...proof(),password:'secret1',userId:'someone-else'},{...d,setPassword:async(email,password)=>{d.calls.push('password');saved.push(`${email}:${password}`);}});
  expect(d.calls).toEqual(['verify','consume','password','mint:customer@example.com']);
  expect(saved).toEqual(['customer@example.com:secret1']);
});
test('a refused password frees the code for another try and opens no session',async()=>{
  const d=deps();
  await expect(exchangeOtpProof({...proof(),password:'secret1'},{...d,setPassword:async()=>{throw new Error('refused');},release:async()=>{d.calls.push('release');}})).rejects.toThrow('refused');
  expect(d.calls).toEqual(['verify','consume','release']);
});
test('no password is saved when the code is wrong',async()=>{
  const d=deps(false);
  await expect(exchangeOtpProof({...proof(),password:'secret1'},{...d,setPassword:async()=>{d.calls.push('password');}})).rejects.toThrow('Invalid or expired code');
  expect(d.calls).toEqual(['verify']);
});
test('Netlify uses the approved Cloud session endpoint while preview uses the local endpoint',()=>{
  expect(sessionEndpoint('https://sultanalmisk.com')).toBe('https://sultanalmisk.lovable.app/api/public/otp-session');
  expect(sessionEndpoint('http://localhost:8080')).toBe('/api/public/otp-session');
});
