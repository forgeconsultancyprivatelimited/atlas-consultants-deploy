import { apiFetch } from './api';

// Reports an admin action to the server so it is stored in the shared activity log.
// Fire-and-forget: it must never block or break the screen the admin is working in.
export function logActivity(action: string, module: string, details: string): void {
  void apiFetch('/api/admin/activity', {
    method: 'POST',
    body: JSON.stringify({ action, module, details }),
  }).catch(() => undefined);
}
