import { createFileRoute, notFound } from '@tanstack/react-router';

// The old address must not reveal or redirect to the admin login page.
export const Route = createFileRoute('/admin')({
  beforeLoad: () => { throw notFound({ global: true }); },
});
