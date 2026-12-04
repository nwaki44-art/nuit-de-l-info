import { createFileRoute } from '@tanstack/react-router';

async function handle({ request }: { request: Request }) {
  const { app } = await import('@/nexora/server/routes');
  return app.handle(request);
}

export const Route = createFileRoute('/api/$')({
  server: { handlers: { GET: handle, POST: handle } },
});
