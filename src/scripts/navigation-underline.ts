import { prefetch } from 'astro:prefetch';

type UnderlinePosition = { x: number; y: number; width: number };

export function bindNavigationUnderline(panel: HTMLElement, underline: HTMLElement) {
  const currentLabel = underline.parentElement!;
  const labels = Array.from(panel.querySelectorAll<HTMLElement>('.nav-label'));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let journey: Animation | undefined;

  panel.addEventListener('click', (event) => {
    const link = getPageLink(event);
    if (!link) return;
    const motion = document.documentElement.dataset.animations;
    if (
      (!journey && link.hasAttribute('aria-current')) ||
      motion === 'off' ||
      (motion !== 'on' && reducedMotion.matches)
    ) {
      restoreUnderline();
      return;
    }

    event.preventDefault();
    if (!link.hasAttribute('aria-current')) prefetch(link.href);
    const start = measureUnderline(underline);
    const previousLabel = underline.parentElement!;
    const destination = link.querySelector<HTMLElement>('.nav-label')!;
    const isRedirected = journey?.playState === 'running';
    cancelJourney();
    destination.append(underline);
    const end = measureUnderline(underline);
    const bends = isRedirected
      ? []
      : getRowTurns(labels, previousLabel, destination, underline.offsetHeight);
    journey = animateUnderline(underline, [start, ...bends, end]);
    journey.onfinish = () => {
      journey = undefined;
      if (!link.hasAttribute('aria-current')) window.location.assign(link.href);
    };
  });

  window.addEventListener('pagehide', cancelJourney);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) restoreUnderline();
  });

  function restoreUnderline() {
    cancelJourney();
    currentLabel.append(underline);
  }

  function cancelJourney() {
    if (!journey) return;
    journey.onfinish = null;
    journey.cancel();
    journey = undefined;
  }
}

function getPageLink(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return null;
  const link =
    event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;
  return link && !link.target && !link.hasAttribute('download') ? link : null;
}

function measureUnderline(underline: HTMLElement): UnderlinePosition {
  const { x, y, width, height } = underline.getBoundingClientRect();
  return { x: x + width / 2, y: y + height / 2, width };
}

function getRowTurns(labels: HTMLElement[], from: HTMLElement, to: HTMLElement, thickness: number) {
  const first = labels.indexOf(from);
  const last = labels.indexOf(to);
  const route = labels.slice(Math.min(first, last), Math.max(first, last) + 1);
  if (first > last) route.reverse();
  const links = route.map((label) => label.parentElement!);
  return route.flatMap((label, index) => {
    if (index === 0 || index === route.length - 1) return [];
    const row = links[index].offsetTop;
    const entersRow = links[index - 1].offsetTop !== row;
    const leavesRow = links[index + 1].offsetTop !== row;
    if (entersRow === leavesRow) return [];
    const { x, bottom, width } = label.getBoundingClientRect();
    return [{ x: x + width / 2, y: bottom - thickness / 2, width }];
  });
}

function animateUnderline(underline: HTMLElement, path: UnderlinePosition[]) {
  const end = path[path.length - 1];
  const segments = path.slice(1).map((to, index) => {
    const from = path[index];
    return { from, to, distance: Math.hypot(to.x - from.x, to.y - from.y) };
  });
  const distance = segments.reduce((total, segment) => total + segment.distance, 0);
  const arrivalOffset = 0.73;
  const departureEase = 'cubic-bezier(.36,0,.68,.68)';
  const frames = [frame(path[0], 0, departureEase)];
  let offset = 0;

  for (const segment of segments) {
    const duration = (arrivalOffset * segment.distance) / (distance || 1);
    frames.push(
      frame(
        getStretchedPosition(segment.from, segment.to),
        offset + duration / 2,
        'cubic-bezier(.20,.42,.25,1)',
      ),
    );
    offset += duration;
    if (segment.to !== end) frames.push(frame(segment.to, offset, departureEase));
  }

  const approach = path[path.length - 2];
  const overshoot = getOvershoot(approach, end);
  frames.push(
    frame(
      { x: end.x + overshoot.x, y: end.y + overshoot.y, width: end.width * 0.96 },
      arrivalOffset,
      'ease-in-out',
    ),
    frame(
      { x: end.x - overshoot.x * 0.14, y: end.y - overshoot.y * 0.14, width: end.width * 1.012 },
      0.91,
      'ease-out',
    ),
    frame(end, 1, 'linear'),
  );
  return underline.animate(frames, { duration: Math.min(620, 370 + distance * 0.28) });

  function frame(point: UnderlinePosition, offset: number, easing: string): Keyframe {
    return {
      transform: `translate(${point.x - end.x}px, ${point.y - end.y}px) scaleX(${point.width / end.width})`,
      offset,
      easing,
    };
  }
}

function getStretchedPosition(from: UnderlinePosition, to: UnderlinePosition): UnderlinePosition {
  const dx = to.x - from.x;
  const stretch = Math.min(24, Math.abs(dx) * 0.14, to.width * 0.32);
  return {
    x: from.x + dx * 0.56 + (Math.sign(dx) * stretch) / 2,
    y: from.y + (to.y - from.y) * 0.56,
    width: (from.width + to.width) / 2 + stretch,
  };
}

function getOvershoot(from: UnderlinePosition, to: UnderlinePosition) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const fraction = Math.min(0.035, 7 / Math.max(1, Math.hypot(dx, dy)));
  return { x: dx * fraction, y: dy * fraction };
}
