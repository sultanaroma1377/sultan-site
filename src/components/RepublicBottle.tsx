import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { bottleShareUrl, senderName } from '@/lib/bottle-sharing';

export function RepublicBottle({ initialName }: { initialName: string }) {
  const mount = useRef<HTMLDivElement>(null);
  const status = useRef<HTMLParagraphElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const api = useRef<{ spray: () => void; dispose: () => void } | null>(null);
  const [name, setName] = useState(initialName);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState(false);

  useEffect(() => {
    let disposed = false;
    let handle: typeof api.current = null;
    void import('@/lib/republic-bottle.js').then(({ createRepublicBottle }) => {
      if (disposed || !mount.current || !status.current || !input.current) return;
      handle = createRepublicBottle(mount.current, status.current, input.current);
      api.current = handle;
      setReady(true);
      if (initialName) handle.spray();
    }).catch(() => { if (!disposed) setError(true); });
    return () => { disposed = true; handle?.dispose(); api.current = null; };
  }, []);

  async function share() {
    const sender = senderName(name);
    if (!sender) { toast.error('Enter your name before sharing.'); input.current?.focus(); return; }
    const url = bottleShareUrl(window.location.href, sender);
    api.current?.spray();
    try {
      if (navigator.share) await navigator.share({ title: `Happy Republic Day from ${sender}`, url });
      else { await navigator.clipboard.writeText(url); toast.success('Your personalized link is copied.'); }
    } catch (error) {
      if (!(error instanceof Error && error.name === 'AbortError')) toast.error('Could not share. Please try again.');
    }
  }

  return <section aria-label="Republic Day 3D bottle" className="mx-auto w-full max-w-4xl px-4 pt-10 md:px-6">
    <div className="rounded-2xl border bg-card p-4">
      <h2 className="text-xl font-semibold">Happy Republic Day</h2>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 text-sm">Your name
          <input ref={input} value={name} maxLength={28} onChange={e => setName(e.target.value)} placeholder="Enter your name" className="mt-1 w-full rounded-md border bg-background px-3 py-2" />
        </label>
        <Button disabled={!ready} onClick={() => api.current?.spray()}>Spray &amp; Morph</Button>
        <Button onClick={() => void share()}>Share</Button>
      </div>
      <p ref={status} role="status" className="mt-3 min-h-5 text-sm text-muted-foreground">Click the cap to open, then spray your greeting.</p>
      <div ref={mount} data-testid="republic-scene" className="mt-3 aspect-square w-full touch-pan-y overflow-hidden rounded-xl bg-background" />
      {error && <p className="mt-2 text-sm text-destructive">This browser could not open the 3D view. You can still share your greeting link.</p>}
      <p className="mt-3 text-sm text-muted-foreground">Share a link with your name in the greeting—not a video download.</p>
    </div>
  </section>;
}