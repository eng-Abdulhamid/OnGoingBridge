import type { MiddlewareHandler } from 'astro';
import { formatPageMarkup } from './utils/page-markup';

export const onRequest: MiddlewareHandler = async ({ url }, next) => {
  const response = await next();
  if (!response.body || !response.headers.get('content-type')?.startsWith('text/html')) {
    return response;
  }
  if (response.status >= 300 && response.status < 400) return response;

  const headers = new Headers(response.headers);
  headers.delete('content-length');
  return new Response(formatPageMarkup(await response.text(), url), {
    headers,
    status: response.status,
    statusText: response.statusText,
  });
};
