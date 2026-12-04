// Minimal Express-compatible request/response shim on top of Web Request/Response.
type Handler = (req: any, res: any) => Promise<unknown> | unknown;
interface RouteDef { method: string; pattern: RegExp; keys: string[]; handler: Handler }

export function createApp() {
  const routes: RouteDef[] = [];
  const add = (method: string) => (path: string, handler: Handler) => {
    const keys: string[] = [];
    const pattern = new RegExp(
      '^' + path.replace(/:([A-Za-z_]+)/g, (_m, k) => { keys.push(k); return '([^/]+)'; }) + '/?$'
    );
    routes.push({ method, pattern, keys, handler });
  };
  return {
    get: add('GET'),
    post: add('POST'),
    async handle(request: Request): Promise<Response> {
      const url = new URL(request.url);
      for (const r of routes) {
        if (r.method !== request.method) continue;
        const m = url.pathname.match(r.pattern);
        if (!m) continue;
        const params: Record<string, string> = {};
        r.keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1] ?? '')));
        let body: any = {};
        if (request.method !== 'GET') {
          try { body = await request.json(); } catch { body = {}; }
        }
        return run(r.handler, { body, params, query: Object.fromEntries(url.searchParams), headers: Object.fromEntries(request.headers) }, request);
      }
      return Response.json({ error: 'Not found' }, { status: 404 });
    },
  };
}

function run(handler: Handler, req: any, request: Request): Promise<Response> {
  return new Promise<Response>((resolve) => {
    let status = 200;
    const headers = new Headers();
    let resolved = false;
    let controller: ReadableStreamDefaultController<Uint8Array> | null = null;
    const enc = new TextEncoder();
    const closeListeners: Array<() => void> = [];
    request.signal?.addEventListener('abort', () => closeListeners.forEach((f) => f()));

    const startStream = () => {
      if (resolved) return;
      resolved = true;
      res.headersSent = true;
      const stream = new ReadableStream<Uint8Array>({
        start(c) { controller = c; },
        cancel() { closeListeners.forEach((f) => f()); },
      });
      resolve(new Response(stream, { status, headers }));
    };

    const res: any = {
      headersSent: false,
      writableEnded: false,
      status(code: number) { status = code; return res; },
      setHeader(k: string, v: string) { headers.set(k, v); return res; },
      flushHeaders() { startStream(); },
      json(obj: unknown) {
        if (resolved) return res;
        resolved = true;
        res.headersSent = true;
        res.writableEnded = true;
        resolve(Response.json(obj, { status, headers }));
        return res;
      },
      write(chunk: string) {
        startStream();
        try { controller?.enqueue(enc.encode(chunk)); } catch {}
        return true;
      },
      end(chunk?: string) {
        if (chunk) res.write(chunk);
        startStream();
        res.writableEnded = true;
        try { controller?.close(); } catch {}
      },
      on(evt: string, fn: () => void) { if (evt === 'close') closeListeners.push(fn); return res; },
    };

    Promise.resolve()
      .then(() => handler(req, res))
      .catch((err) => {
        console.error(err);
        if (!resolved) res.status(500).json({ error: 'Unexpected server error' });
        else res.end();
      })
      .finally(() => {
        if (!resolved) res.status(500).json({ error: 'No response' });
      });
  });
}
