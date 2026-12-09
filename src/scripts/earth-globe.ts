import { bindEarthHost } from './earth-host';

export function initialiseEarthGlobe(globe: HTMLElement) {
  const root = document.documentElement;
  const earth = bindEarthHost(globe);
  const preferences = new MutationObserver(syncPreferences);
  preferences.observe(root, { attributeFilter: ['data-graphics3d'] });
  window.addEventListener('pagehide', releaseGlobe);
  syncPreferences();

  function syncPreferences() {
    earth.setPreferences(root.dataset.graphics3d === 'on');
  }

  function releaseGlobe(event: PageTransitionEvent) {
    if (event.persisted) return;
    earth.dispose();
    preferences.disconnect();
    window.removeEventListener('pagehide', releaseGlobe);
  }
}
