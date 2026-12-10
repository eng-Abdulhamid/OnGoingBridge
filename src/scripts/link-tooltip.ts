const linkSelector = 'a[href]:not(.skip-link, [data-link-tooltip="off"], [data-site-header] a)';
const previewProtocols = new Set(['http:', 'https:', 'mailto:', 'tel:']);
const hoverDelay = 360;
const dismissDelay = 140;
const viewportInset = 12;
const linkGap = 8;
const minimumRoom = 32;

export function initialiseLinkTooltip(tooltip: HTMLElement) {
  let activeLink: HTMLAnchorElement | undefined;
  let showTimer = 0;
  let hideTimer = 0;

  document.addEventListener('pointerover', onPointerOver);
  document.addEventListener('pointerout', onPointerOut);
  document.addEventListener('pointerdown', onPointerDown);
  document.addEventListener('focusin', onFocusIn);
  document.addEventListener('focusout', onFocusOut);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('scroll', onScroll, { capture: true, passive: true });
  window.addEventListener('resize', close);

  function onPointerOver(event: PointerEvent) {
    if (event.pointerType === 'touch') return;
    if (containsTarget(tooltip, event.target)) {
      window.clearTimeout(hideTimer);
      return;
    }

    const link = getPreviewLink(event.target);
    if (!link || containsTarget(link, event.relatedTarget)) return;
    queuePreview(link);
  }

  function onPointerOut(event: PointerEvent) {
    if (!activeLink || event.pointerType === 'touch') return;
    if (!containsTarget(activeLink, event.target) && !containsTarget(tooltip, event.target)) return;
    if (
      containsTarget(activeLink, event.relatedTarget) ||
      containsTarget(tooltip, event.relatedTarget)
    ) {
      return;
    }
    if (activeLink.matches(':focus-visible')) return;

    window.clearTimeout(showTimer);
    hideTimer = window.setTimeout(close, dismissDelay);
  }

  function onPointerDown(event: PointerEvent) {
    if (!containsTarget(tooltip, event.target)) close();
  }

  function onFocusIn(event: FocusEvent) {
    const link = getPreviewLink(event.target);
    if (!link?.matches(':focus-visible')) return;

    close();
    activeLink = link;
    show(link);
  }

  function onFocusOut(event: FocusEvent) {
    if (activeLink === event.target) close();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') close();
  }

  function onScroll(event: Event) {
    if (event.target === tooltip) return;
    if (activeLink?.matches(':focus-visible') && !tooltip.hidden) {
      if (positionTooltip(tooltip, activeLink)) return;
    }
    close();
  }

  function queuePreview(link: HTMLAnchorElement) {
    if (link === activeLink && !tooltip.hidden) {
      window.clearTimeout(hideTimer);
      return;
    }

    close();
    activeLink = link;
    showTimer = window.setTimeout(() => show(link), hoverDelay);
  }

  function show(link: HTMLAnchorElement) {
    tooltip.textContent = link.href;
    tooltip.hidden = false;
    if (!positionTooltip(tooltip, link)) {
      close();
      return;
    }

    const descriptions = getDescriptions(link);
    if (!descriptions.includes(tooltip.id)) {
      link.setAttribute('aria-describedby', [...descriptions, tooltip.id].join(' '));
    }
  }

  function close() {
    if (!activeLink) return;

    window.clearTimeout(showTimer);
    window.clearTimeout(hideTimer);
    tooltip.hidden = true;

    const descriptions = getDescriptions(activeLink);
    if (descriptions.includes(tooltip.id)) {
      const remaining = descriptions.filter((description) => description !== tooltip.id);
      if (remaining.length) activeLink.setAttribute('aria-describedby', remaining.join(' '));
      else activeLink.removeAttribute('aria-describedby');
    }

    activeLink = undefined;
  }
}

function getPreviewLink(target: EventTarget | null) {
  if (!(target instanceof Element)) return undefined;
  const link = target.closest(linkSelector);
  if (!(link instanceof HTMLAnchorElement) || !previewProtocols.has(link.protocol))
    return undefined;
  return link;
}

function containsTarget(element: Element, target: EventTarget | null) {
  return target instanceof Node && element.contains(target);
}

function getDescriptions(link: HTMLAnchorElement) {
  return (link.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
}

function positionTooltip(tooltip: HTMLElement, link: HTMLAnchorElement) {
  const anchor = link.getBoundingClientRect();
  if (anchor.bottom <= 0 || anchor.top >= window.innerHeight) return false;
  const roomAbove = anchor.top - linkGap - viewportInset;
  const roomBelow = window.innerHeight - anchor.bottom - linkGap - viewportInset;
  const largestRoom = Math.max(roomAbove, roomBelow);
  if (largestRoom < minimumRoom) return false;

  tooltip.style.maxBlockSize = `${largestRoom}px`;
  const { width, height } = tooltip.getBoundingClientRect();
  const useAbove = height <= roomAbove || roomAbove > roomBelow;
  const centre = (anchor.left + anchor.right - width) / 2;
  const rightLimit = document.documentElement.clientWidth - width - viewportInset;
  const left = Math.max(viewportInset, Math.min(centre, rightLimit));
  const top = useAbove ? anchor.top - height - linkGap : anchor.bottom + linkGap;

  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${top}px`;
  return true;
}
