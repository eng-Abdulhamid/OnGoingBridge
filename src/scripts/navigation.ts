import { bindDisclosure } from './disclosure';
import { bindNavigationUnderline } from './navigation-underline';

export function enhanceNavigation(navigation: HTMLElement) {
  const panel = navigation.querySelector<HTMLElement>('.page-links');
  const menu = navigation.querySelector<HTMLDetailsElement>('details');
  if (!panel || !menu) return;

  const toggle = menu.querySelector('summary');
  const closeMenu = () => {
    if (toggle?.getClientRects().length && panel.contains(document.activeElement)) toggle.focus();
    menu.open = false;
  };

  const underline = panel.querySelector<HTMLElement>('.nav-underline');
  if (underline) bindNavigationUnderline(panel, underline);

  bindDisclosure(menu, navigation);
  matchMedia('(max-width: 68em)').addEventListener('change', closeMenu);
  matchMedia('(max-width: 95em)').addEventListener('change', closeMenu);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) closeMenu();
  });
}
