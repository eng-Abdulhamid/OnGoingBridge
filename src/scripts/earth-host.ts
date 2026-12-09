import { bindEarthNetwork, projectDestinations } from './earth-network';
import type { EarthScene } from './earth-scene';

export function bindEarthHost(root: HTMLElement) {
  const sphere = root.querySelector<HTMLElement>('[data-earth-sphere]')!;
  const drawRoutes = bindEarthNetwork(root);
  let scene: EarthScene | undefined;
  let request: AbortController | undefined;
  let isInView = false;
  let isAvailable = true;
  let canUseGraphics = false;

  const observer = new IntersectionObserver(([entry]) => {
    isInView = entry.isIntersecting;
    syncActivity();
  });
  observer.observe(sphere);
  document.addEventListener('visibilitychange', syncActivity);

  return {
    setPreferences(graphics: boolean) {
      canUseGraphics = graphics;
      if (graphics) syncActivity();
      else showPoster();
    },
    dispose() {
      canUseGraphics = false;
      observer.disconnect();
      document.removeEventListener('visibilitychange', syncActivity);
      showPoster();
    },
  };

  function syncActivity() {
    const isActive = isInView && canUseGraphics && !document.hidden;
    scene?.setActive(isActive);
    if (!isActive) request?.abort();
    else if (isAvailable && !scene && !request) void loadEarth();
  }

  function showPoster() {
    request?.abort();
    const previous = scene;
    scene = undefined;
    delete root.dataset.interactive;
    if (previous) drawRoutes(projectDestinations());
    for (const attribute of ['tabindex', 'role', 'aria-label', 'aria-describedby'])
      sphere.removeAttribute(attribute);
    previous?.dispose();
  }

  async function loadEarth() {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.addEventListener('webglcontextcreationerror', (event) => event.preventDefault(), {
      once: true,
    });
    const context = canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
    if (!context) {
      isAvailable = false;
      return;
    }
    const pending = new AbortController();
    request = pending;
    try {
      const { mountEarthScene } = await import('./earth-scene');
      pending.signal.throwIfAborted();
      const loaded = await mountEarthScene(sphere, canvas, context, pending.signal, drawRoutes);
      if (pending.signal.aborted) {
        loaded.dispose();
        return;
      }
      scene = loaded;
      canvas.addEventListener(
        'webglcontextlost',
        () => {
          if (scene !== loaded) return;
          isAvailable = false;
          showPoster();
        },
        { once: true },
      );
      sphere.tabIndex = 0;
      sphere.setAttribute('role', 'group');
      sphere.setAttribute('aria-label', 'Interactive Earth');
      sphere.setAttribute('aria-describedby', 'earth-controls');
      root.dataset.interactive = '';
      syncActivity();
    } catch {
      canvas.remove();
      context.getExtension('WEBGL_lose_context')?.loseContext();
      if (!pending.signal.aborted) isAvailable = false;
    } finally {
      if (request === pending) request = undefined;
      if (pending.signal.aborted) syncActivity();
    }
  }
}
