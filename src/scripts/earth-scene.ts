import {
  Mesh,
  PerspectiveCamera,
  RepeatWrapping,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  Vector3,
  WebGLRenderer,
} from 'three';
import standardTextureUrl from '../assets/images/what-hani-does/earth-texture-1536.webp?url';
import detailedTextureUrl from '../assets/images/what-hani-does/earth-texture-3072.webp?url';
import compactAtmosphereUrl from '../assets/images/what-hani-does/earth-clouds-lights-1024.webp?url';
import atmosphereUrl from '../assets/images/what-hani-does/earth-clouds-lights.webp?url';
import { cameraAngle, cameraDistance, projectDestinations } from './earth-network';
import { bindEarthRotation } from './earth-rotation';

export interface EarthScene {
  setActive(isActive: boolean): void;
  dispose(): void;
}

export async function mountEarthScene(
  sphere: HTMLElement,
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  signal: AbortSignal,
  drawRoutes: (destinations: ReturnType<typeof projectDestinations>) => void,
): Promise<EarthScene> {
  const hasFinePointer = matchMedia('(pointer: fine)').matches;
  const isDetailed =
    hasFinePointer &&
    navigator.hardwareConcurrency > 4 &&
    sphere.clientWidth * devicePixelRatio > 620;
  const [surface, weather] = await Promise.all([
    loadTexture(isDetailed ? detailedTextureUrl : standardTextureUrl, signal),
    loadTexture(isDetailed ? atmosphereUrl : compactAtmosphereUrl, signal),
  ]);
  surface.colorSpace = SRGBColorSpace;
  const renderer = new WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(Math.min(devicePixelRatio, isDetailed ? 1.75 : 1.25));
  renderer.setClearAlpha(0);
  const globe = createGlobe(surface, weather, isDetailed);
  const scene = new Scene().add(globe);
  const camera = new PerspectiveCamera(cameraAngle, 1, 0.1, 10);
  camera.position.z = cameraDistance;
  const inputs = new AbortController();
  bindEarthRotation(sphere, globe, requestRender, inputs.signal);
  const observer = new ResizeObserver(resize);
  let frame = 0;
  let isActive = true;
  let width = 0;
  let renderedWidth = 0;

  sphere.append(canvas);
  observer.observe(sphere);
  width = sphere.clientWidth;
  render();

  return {
    setActive(active) {
      if (isActive === active) return;
      isActive = active;
      if (isActive) requestRender();
      else cancelRender();
    },
    dispose() {
      cancelRender();
      observer.disconnect();
      inputs.abort();
      globe.geometry.dispose();
      globe.material.dispose();
      surface.dispose();
      weather.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      delete sphere.dataset.dragging;
    },
  };

  function resize([entry]: ResizeObserverEntry[]) {
    const nextWidth = Math.round(entry.contentRect.width);
    if (width === nextWidth) return;
    width = nextWidth;
    requestRender();
  }

  function cancelRender() {
    cancelAnimationFrame(frame);
    frame = 0;
  }

  function requestRender() {
    if (isActive && !frame && width) frame = requestAnimationFrame(render);
  }

  function render() {
    frame = 0;
    if (!width) return;
    if (width !== renderedWidth) {
      renderer.setSize(width, width, false);
      renderedWidth = width;
    }
    renderer.render(scene, camera);
    drawRoutes(projectDestinations(globe.rotation.x, globe.rotation.y));
  }
}

async function loadTexture(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error('Earth texture is unavailable');
  const objectUrl = URL.createObjectURL(await response.blob());
  try {
    const image = new Image();
    image.src = objectUrl;
    await image.decode();
    signal.throwIfAborted();
    const texture = new Texture(image);
    texture.wrapS = RepeatWrapping;
    texture.needsUpdate = true;
    return texture;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function createGlobe(surface: Texture, weather: Texture, isDetailed: boolean) {
  const geometry = new SphereGeometry(1, isDetailed ? 96 : 64, isDetailed ? 64 : 40);
  geometry.rotateY(-Math.PI / 2);
  const material = new ShaderMaterial({
    uniforms: {
      earthMap: { value: surface },
      weatherMap: { value: weather },
      sunlight: { value: new Vector3(-0.78, 0.46, 0.5).normalize() },
    },
    vertexShader: `
      varying vec2 surfaceUv;
      varying vec3 surfaceNormal;
      varying vec3 eyeDirection;
      void main() {
        surfaceUv = uv;
        surfaceNormal = normalMatrix * normal;
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.);
        eyeDirection = -viewPosition.xyz;
        gl_Position = projectionMatrix * viewPosition;
      }
    `,
    fragmentShader: `
      uniform sampler2D earthMap;
      uniform sampler2D weatherMap;
      uniform vec3 sunlight;
      varying vec2 surfaceUv;
      varying vec3 surfaceNormal;
      varying vec3 eyeDirection;
      void main() {
        vec3 normal = normalize(surfaceNormal);
        vec3 eye = normalize(eyeDirection);
        vec3 land = texture2D(earthMap, surfaceUv).rgb;
        float incidence = dot(normal, sunlight);
        float day = smoothstep(-.16, .24, incidence);
        float ocean = smoothstep(.018, .095, land.b - land.r);
        vec2 cloudUv = surfaceUv;
        float cloud = smoothstep(.08, .94, texture2D(weatherMap, cloudUv).r);
        float shadow = texture2D(weatherMap, cloudUv + vec2(-.0014, .001)).r;
        float lights = texture2D(weatherMap, surfaceUv).g;
        float glint = pow(max(0., dot(normal, normalize(sunlight + eye))), 46.);
        vec3 terrain = land * (1. - .24 * shadow) + vec3(.19, .28, .32) * ocean * glint;
        vec3 daylight = mix(terrain, vec3(.89, .92, .94), cloud * .9);
        vec3 night = land * .038 + vec3(.96, .52, .18) * pow(lights, 1.55) * (1. - cloud);
        vec3 light = mix(night, daylight * (.22 + .95 * max(0., incidence)), day);
        float rim = pow(1. - max(0., dot(normal, eye)), 3.);
        light += vec3(.16, .36, .58) * rim * (.07 + .7 * day);
        gl_FragColor = vec4(light, 1.);
        #include <colorspace_fragment>
      }
    `,
  });
  return new Mesh(geometry, material);
}
