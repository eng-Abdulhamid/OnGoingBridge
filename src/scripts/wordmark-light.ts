export function bindWordmarkLight(wordmark: SVGSVGElement, light: SVGCircleElement) {
  const canHover = matchMedia(
    '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)',
  );
  let frameId = 0;
  let pointer: PointerEvent | undefined;
  let position: DOMPoint | undefined;
  let destination: DOMPoint | undefined;

  wordmark.addEventListener('pointerenter', trackPointer);
  wordmark.addEventListener('pointermove', trackPointer);
  wordmark.addEventListener('pointerleave', clearLight);
  wordmark.addEventListener('pointercancel', clearLight);
  canHover.addEventListener('change', clearLight);

  function trackPointer(event: PointerEvent) {
    if (!canHover.matches || event.pointerType === 'touch') return;
    if (document.documentElement.dataset.animations === 'off') return;

    pointer = event;
    frameId ||= requestAnimationFrame(renderLight);
  }

  function renderLight() {
    frameId = 0;

    if (pointer) {
      destination = getWordmarkPoint(wordmark, pointer);
      pointer = undefined;
    }
    if (!destination) return;

    if (!position) {
      position = new DOMPoint(destination.x, destination.y);
      wordmark.setAttribute('data-wordmark-lit', '');
    }
    const deltaX = destination.x - position.x;
    const deltaY = destination.y - position.y;
    const isSettled = Math.hypot(deltaX, deltaY) < 0.2;
    const interpolation = isSettled ? 1 : 0.4;

    position.x += deltaX * interpolation;
    position.y += deltaY * interpolation;
    light.style.transform = `translate(${position.x}px, ${position.y}px)`;

    if (!isSettled) frameId = requestAnimationFrame(renderLight);
  }

  function clearLight() {
    wordmark.removeAttribute('data-wordmark-lit');
    cancelAnimationFrame(frameId);
    frameId = 0;
    pointer = position = destination = undefined;
  }
}

function getWordmarkPoint(wordmark: SVGSVGElement, { clientX, clientY }: PointerEvent) {
  const matrix = wordmark.getScreenCTM();
  if (!matrix) return;

  return new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse());
}
