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

export const networkLayouts = [
  {
    name: 'wide',
    width: 1000,
    height: 480,
    left: 520,
    top: 0,
    size: 480,
    translator: 89,
    hani: 321,
    nodeY: 240,
  },
  {
    name: 'narrow',
    width: 360,
    height: 465,
    left: 0,
    top: 105,
    size: 360,
    translator: 90,
    hani: 270,
    nodeY: 30,
  },
] as const;

type NetworkLayout = (typeof networkLayouts)[number];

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

export function placeDestination(
  layout: NetworkLayout,
  destination: ReturnType<typeof projectDestinations>[number],
) {
  const x = layout.left + destination.x * layout.size;
  const y = layout.top + destination.y * layout.size;
  const narrow = layout.name === 'narrow';
  const startX = layout.hani;
  const startY = layout.nodeY;
  const path = !destination.hasRoute
    ? undefined
    : narrow
      ? `M ${startX} ${startY} C 358 ${startY}, ${x + 82} ${y - 20}, ${x} ${y}`
      : `M ${startX} ${startY} C ${startX + 170} ${startY}, ${x - 138} ${y}, ${x} ${y}`;
  return { x, y, path, opacity: destination.opacity };
}

export function bindEarthNetwork(root: HTMLElement) {
  const layers = networkLayouts.map((layout) => ({
    layout,
    markers: Array.from(
      root.querySelectorAll<SVGGElement>(`[data-network="${layout.name}"] [data-route]`),
      (group) => ({
        group,
        path: group.querySelector('path'),
        dot: group.querySelector('circle')!,
      }),
    ),
  }));

  return function updateRoutes(destinations: ReturnType<typeof projectDestinations>) {
    for (const { layout, markers } of layers) {
      markers.forEach(({ group, path: line, dot }, index) => {
        const { x, y, path, opacity } = placeDestination(layout, destinations[index]);
        group.setAttribute('opacity', String(opacity));
        if (!opacity) return;
        if (line && path) line.setAttribute('d', path);
        dot.setAttribute('cx', String(x));
        dot.setAttribute('cy', String(y));
      });
    }
  };
}
