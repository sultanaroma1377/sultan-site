import { createFileRoute, redirect } from '@tanstack/react-router';

// Keep existing bookmarks working; all admin content lives at the new address.
export const Route = createFileRoute('/admin')({
  beforeLoad: () => { throw redirect({ to: '/ad12mi34n', statusCode: 301 }); },
});
