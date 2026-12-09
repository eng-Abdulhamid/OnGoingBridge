import { publishedPages } from './published-pages';

export const navigation = Object.values(publishedPages);

export function getCurrentPage(pathname: string) {
  const route = pathname.replace(/\/+$/, '');
  const page = navigation.find(({ href }) => href.replace(/\/$/, '') === route);
  if (!page) throw new Error(`Missing navigation entry for ${pathname}`);
  return page;
}
