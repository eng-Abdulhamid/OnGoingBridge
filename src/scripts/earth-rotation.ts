import { MathUtils, type Object3D } from 'three';
import { earthView } from '../data/earth-destinations';

const tiltLimit = MathUtils.degToRad(79);
const keyTurn = MathUtils.degToRad(11);

export function bindEarthRotation(
  sphere: HTMLElement,
  globe: Object3D,
  invalidate: () => void,
  signal: AbortSignal,
) {
  let pointer: { id: number; x: number; y: number; yaw: number; pitch: number; scale: number } | undefined;

  globe.rotation.set(
    MathUtils.degToRad(earthView.latitude),
    -MathUtils.degToRad(earthView.longitude),
    0,
    'XYZ',
  );
  sphere.addEventListener('pointerdown', startDrag, { signal });
  sphere.addEventListener('pointermove', moveDrag, { signal });
  sphere.addEventListener('pointerup', finishDrag, { signal });
  sphere.addEventListener('pointercancel', clearDrag, { signal });
  sphere.addEventListener('lostpointercapture', clearDrag, { signal });
  sphere.addEventListener('keydown', rotateByKey, { signal });

  function rotate(pitch: number, yaw: number) {
    globe.rotation.set(MathUtils.clamp(pitch, -tiltLimit, tiltLimit), yaw, 0, 'XYZ');
    invalidate();
  }

  function startDrag(event: PointerEvent) {
    if (pointer || event.button !== 0) return;
    pointer = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      pitch: globe.rotation.x,
      yaw: globe.rotation.y,
      scale: Math.PI / sphere.clientWidth,
    };
    sphere.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent) {
    if (!pointer || event.pointerId !== pointer.id) return;
    const horizontal = event.clientX - pointer.x;
    const vertical = event.clientY - pointer.y;
    if (!sphere.hasAttribute('data-dragging')) {
      if (Math.hypot(horizontal, vertical) < 5) return;
      sphere.dataset.dragging = '';
    }
    rotate(pointer.pitch + vertical * pointer.scale, pointer.yaw + horizontal * pointer.scale);
  }

  function finishDrag(event: PointerEvent) {
    if (!pointer || event.pointerId !== pointer.id) return;
    if (!sphere.hasAttribute('data-dragging')) centrePoint(event);
    clearDrag(event);
  }

  function centrePoint(event: PointerEvent) {
    const bounds = sphere.getBoundingClientRect();
    const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
    const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
    rotate(globe.rotation.x - vertical * 1.8, globe.rotation.y - horizontal * 1.8);
  }

  function clearDrag(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return;
    pointer = undefined;
    delete sphere.dataset.dragging;
  }

  function rotateByKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const horizontal = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
    const vertical = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
    if (!horizontal && !vertical) return;
    event.preventDefault();
    rotate(globe.rotation.x + vertical * keyTurn, globe.rotation.y + horizontal * keyTurn);
  }
}
