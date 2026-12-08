import { Hono } from 'hono';
import type { AppEnv, Env } from './env';
import { purgeOldUploads, weeklyBackup } from './lib/backup';
import { runSebiImportSlice } from './lib/sebi';
import adminRoutes from './routes/admin';
import publicRoutes from './routes/public';

const app = new Hono<AppEnv>();

app.use('/api/*', async (c, next) => {
  const requestId = c.req.header('CF-Ray') ?? crypto.randomUUID();
  c.set('requestId', requestId);
  const started = Date.now();
  await next();
  c.res.headers.set('X-Request-Id', requestId);
  c.res.headers.set('X-Content-Type-Options', 'nosniff');
  c.res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  if (!c.res.headers.has('Cache-Control')) c.res.headers.set('Cache-Control', 'no-store');
  console.log(JSON.stringify({ msg: 'request', requestId, method: c.req.method, path: new URL(c.req.url).pathname, status: c.res.status, ms: Date.now() - started }));
});

app.route('/api/admin', adminRoutes);
app.route('/api', publicRoutes);

app.get('/api/health', (c) => c.json({ ok: true }));
app.all('/api/*', (c) => c.json({ error: 'Not found' }, 404));

app.onError((err, c) => {
  console.error(JSON.stringify({ msg: 'error', requestId: c.get('requestId'), path: new URL(c.req.url).pathname, err: String(err), stack: err.stack }));
  return c.json({ error: 'Something went wrong on our side. Please try again.', requestId: c.get('requestId') }, 500);
});

export default {
  fetch: app.fetch,

  async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) {
    if (controller.cron === '0 22 * * SUN') {
      const key = await weeklyBackup(env);
      const purged = await purgeOldUploads(env);
      console.log(JSON.stringify({ msg: 'weekly_backup', key, purged }));
      return;
    }
    try {
      const r = await runSebiImportSlice(env, Number(env.SEBI_PAGES_PER_RUN) || 30);
      console.log(JSON.stringify({ msg: 'sebi_import', ...r }));
    } catch (err) {
      console.error(JSON.stringify({ msg: 'sebi_import_failed', err: String(err) }));
    }
  },
} satisfies ExportedHandler<Env>;
