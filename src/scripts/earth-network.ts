import {
  earthView,
  illustrativeDestinations,
  supportingDestinations,
} from '../data/earth-destinations';

export const cameraDistance = 4.65;
export const cameraAngle = 28;
const radians = Math.PI / 180;
const coordinates = [...illustrativeDestinations, ...supportingDestinations].map(
  ([latitude, longitude], index) => ({
    longitude: longitude * radians,
    sinLatitude: Math.sin(latitude * radians),
    cosLatitude: Math.cos(latitude * radians),
    hasRoute: index < illustrativeDestinations.length,
  }),
);
const focalLength = 1 / Math.tan((cameraAngle * radians) / 2);

export const networkLayout = {
  width: 360,
  height: 421,
  globeTop: 61,
  translator: 90,
  hani: 270,
  nodeY: 37,
} as const;

export function projectDestinations(
  pitch = earthView.latitude * radians,
  yaw = -earthView.longitude * radians,
) {
  const sinPitch = Math.sin(pitch);
  const cosPitch = Math.cos(pitch);
  return coordinates.map(({ longitude, sinLatitude, cosLatitude, hasRoute }) => {
    const meridian = longitude + yaw;
    const x = Math.sin(meridian) * cosLatitude;
    const flatZ = Math.cos(meridian) * cosLatitude;
    const y = sinLatitude * cosPitch - flatZ * sinPitch;
    const depth = sinLatitude * sinPitch + flatZ * cosPitch;
    const scale = focalLength / (cameraDistance - depth);
    return {
      hasRoute,
      x: (1 + x * scale) / 2,
      y: (1 - y * scale) / 2,
      opacity: Math.min(1, Math.max(0, (depth - 1 / cameraDistance) * 7)),
    };
  });
}

export function placeDestination(destination: ReturnType<typeof projectDestinations>[number]) {
  const { width, globeTop, hani, nodeY } = networkLayout;
  const x = destination.x * width;
  const y = globeTop + destination.y * width;
  const approachX = Math.min(width - 2, x + 82);
  const path = destination.hasRoute
    ? `M ${hani} ${nodeY} C ${width - 2} ${nodeY}, ${approachX} ${y - 20}, ${x} ${y}`
    : undefined;
  return { x, y, path, opacity: destination.opacity };
}

export function bindEarthNetwork(root: HTMLElement) {
  const markers = Array.from(root.querySelectorAll<SVGGElement>('[data-route]'), (group) => ({
    group,
    path: group.querySelector('path'),
    dot: group.querySelector('circle')!,
  }));

  return function updateRoutes(destinations: ReturnType<typeof projectDestinations>) {
    markers.forEach(({ group, path: line, dot }, index) => {
      const { x, y, path, opacity } = placeDestination(destinations[index]);
      group.setAttribute('opacity', String(opacity));
      if (!opacity) return;
      if (line && path) line.setAttribute('d', path);
      dot.setAttribute('cx', String(x));
      dot.setAttribute('cy', String(y));
    });
  };
}
