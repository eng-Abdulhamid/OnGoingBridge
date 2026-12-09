export function bindContactParallax(hero: HTMLElement) {
  const page = document.documentElement;
  const motionPreference = matchMedia('(prefers-reduced-motion: no-preference)');
  let frame = 0;
  let isVisible = false;
  let isTracking = false;

  new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    syncMotion();
  }).observe(hero);
  new ResizeObserver(schedulePosition).observe(hero);
  new MutationObserver(syncMotion).observe(page, { attributeFilter: ['data-animations'] });
  motionPreference.addEventListener('change', syncMotion);
  syncMotion();

  function syncMotion() {
    const isMotionAllowed = motionPreference.matches && page.dataset.animations !== 'off';
    hero.toggleAttribute('data-parallax-active', isMotionAllowed);
    const shouldTrack = isMotionAllowed && isVisible;
    if (isTracking === shouldTrack) return;
    isTracking = shouldTrack;

    if (isTracking) {
      window.addEventListener('scroll', schedulePosition, { passive: true });
      schedulePosition();
      return;
    }

    window.removeEventListener('scroll', schedulePosition);
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function schedulePosition() {
    if (isTracking && !frame) frame = requestAnimationFrame(updatePosition);
  }

  function updatePosition() {
    frame = 0;
    const progress = Math.max(0, Math.min(1, scrollY / hero.offsetHeight));
    hero.style.setProperty('--contact-image-progress', String(progress));
  }
}
