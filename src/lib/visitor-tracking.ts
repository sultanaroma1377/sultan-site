// Reports this browser's visit to Cloud; never blocks or breaks the page if it fails.
import { supabase } from '@/integrations/supabase/client';
import { describeDevice, startsNewVisit, visitorId } from './visitor-rules';

export function recordVisit(linkOnly = false) {
  try {
    if (location.pathname.startsWith('/admin')) return;
    const id = visitorId(localStorage, () => crypto.randomUUID());
    const newVisit = linkOnly ? false : startsNewVisit(sessionStorage);
    void supabase.rpc('record_site_visit', { visitor_id: id, device_info: describeDevice(navigator.userAgent), new_visit: newVisit }).then(({ error }) => { if (error) console.warn('Visit not recorded', error.message); });
  } catch { /* storage blocked: skip silently */ }
}
