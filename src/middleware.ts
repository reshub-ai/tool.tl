import { defineMiddleware } from 'astro:middleware';

// 只在内容服务暂时不可用时回退。真实的 404 和非读取请求保持原样。
export const onRequest = defineMiddleware(async (context, next) => {
  const response = await next();
  if (response.status !== 503 || !['GET', 'HEAD'].includes(context.request.method)
      || !/^\/(?:(?:zh-CN|zh-TW|ja)\/)?(?:blog|topics)(?:\/|$)/.test(context.url.pathname)) {
    return response;
  }
  const { runtime } = context.locals as {runtime?: {env?: {ASSETS?: {fetch(req: Request): Promise<Response>}}}};
  const assets = runtime?.env?.ASSETS;
  if (!assets) return response;
  try {
    const url = new URL(context.url);
    url.search = '';
    const file = await assets.fetch(new Request(url, {method: context.request.method}));
    if (file.status !== 200 || !file.headers.get('content-type')?.includes('text/html')) return response;
    const snapshot = new Response(file.body, file);
    snapshot.headers.set('Cache-Control', 'private, no-store');
    snapshot.headers.set('X-Content-Fallback', 'snapshot');
    return snapshot;
  } catch {
    return response;
  }
});
