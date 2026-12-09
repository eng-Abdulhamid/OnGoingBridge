export function bindCvPan(
  viewport: HTMLDivElement,
  toggle: HTMLButtonElement,
  signal: AbortSignal,
) {
  const surface = viewport.querySelector<HTMLElement>('.pdfViewer')!;
  const resizeObserver = new ResizeObserver(updatePanMode);
  let shouldPan = true;

  resizeObserver.observe(viewport);
  resizeObserver.observe(surface);
  signal.addEventListener('abort', () => resizeObserver.disconnect(), { once: true });
  toggle.addEventListener('click', togglePanMode, { signal });
  bindMousePan(viewport, surface, signal);

  function togglePanMode() {
    shouldPan = !shouldPan;
    updatePanMode();
  }

  function updatePanMode() {
    const canScroll =
      viewport.scrollWidth > viewport.clientWidth || viewport.scrollHeight > viewport.clientHeight;
    const canPan = canScroll && shouldPan;
    toggle.disabled = !canScroll;
    toggle.setAttribute('aria-pressed', String(canPan));
    viewport.toggleAttribute('data-cv-mouse-pan', canPan);
  }
}

function bindMousePan(viewport: HTMLDivElement, surface: HTMLElement, signal: AbortSignal) {
  let pointer: { id: number; x: number; y: number } | undefined;

  viewport.addEventListener('pointerdown', startPan, { signal });
  viewport.addEventListener('pointermove', movePan, { signal });
  viewport.addEventListener('pointerup', stopPan, { signal });
  viewport.addEventListener('pointercancel', stopPan, { signal });
  viewport.addEventListener('lostpointercapture', stopPan, { signal });

  function startPan(event: PointerEvent) {
    if (
      pointer ||
      event.pointerType !== 'mouse' ||
      event.button !== 0 ||
      event.ctrlKey ||
      !viewport.hasAttribute('data-cv-mouse-pan')
    ) {
      return;
    }

    const target = event.target;
    if (
      !(target instanceof Element) ||
      !surface.contains(target) ||
      target.closest('a[href], button, input, select, textarea, label, [contenteditable]')
    ) {
      return;
    }

    event.preventDefault();
    viewport.focus({ preventScroll: true });
    viewport.setPointerCapture(event.pointerId);
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY };
    viewport.dataset.cvPanning = '';
  }

  function movePan(event: PointerEvent) {
    if (event.pointerId !== pointer?.id) return;

    viewport.scrollBy(pointer.x - event.clientX, pointer.y - event.clientY);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  }

  function stopPan(event: PointerEvent) {
    if (event.pointerId !== pointer?.id) return;

    pointer = undefined;
    delete viewport.dataset.cvPanning;
  }
}
