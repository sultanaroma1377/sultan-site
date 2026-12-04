import { useEffect, useState } from 'react';
import { Button } from './ui/button';
import { Switch } from './ui/switch';
import { getEmailSettings, saveEmailSettings } from '@/lib/signup.functions';

export function EmailSettings() {
  const [sender,setSender] = useState(''); const [enabled,setEnabled] = useState(false); const [busy,setBusy] = useState(true); const [error,setError] = useState(''); const [saved,setSaved] = useState(false);
  useEffect(() => { void getEmailSettings().then(s => { setSender(s.sender); setEnabled(s.enabled); }).catch(e => setError(e instanceof Error ? e.message : 'Could not load Gmail')).finally(() => setBusy(false)); },[]);
  async function save() { setBusy(true); setError(''); setSaved(false); try { const s = await saveEmailSettings({ data:{enabled} }); setSender(s.sender); setSaved(true); } catch(e) { setError(e instanceof Error ? e.message : 'Could not save email settings'); } finally { setBusy(false); } }
  return <section className="mt-6 space-y-4 rounded-lg border bg-card p-6"><h2 className="font-serif text-2xl">Email settings</h2><label className="block text-sm">Connected Gmail<input aria-label="Connected Gmail" readOnly value={sender} className="mt-1 w-full rounded-md border bg-background px-3 py-2" /></label><label className="flex items-center gap-3 text-sm"><Switch checked={enabled} disabled={busy} onCheckedChange={setEnabled} />Send signup verification codes from Gmail</label>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}{saved && <p role="status" className="text-sm">Email settings saved.</p>}<Button onClick={() => void save()} disabled={busy || !sender}>{busy ? 'Please wait…' : 'Save email settings'}</Button></section>;
}
