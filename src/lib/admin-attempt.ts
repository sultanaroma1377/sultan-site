import { z } from 'zod';
import { describeDevice } from './visitor-rules';

export type AdminAttemptResult = 'success' | 'failed' | 'unavailable';
/** Browser IDs are correlation hints, never authentication; passwords never enter the audit payload. */
export function adminAttemptRecord(input: unknown, userAgent: string, result: AdminAttemptResult, makeId: () => string) {
  const fields = z.object({ visitorId: z.string().uuid().optional(), username: z.string().optional() }).safeParse(input);
  return {
    visitor_id: fields.success && fields.data.visitorId ? fields.data.visitorId : makeId(),
    device_info: describeDevice(userAgent),
    attempted_username: fields.success ? (fields.data.username ?? '').trim().toLowerCase().slice(0, 30) : '',
    attempt_result: result,
  };
}