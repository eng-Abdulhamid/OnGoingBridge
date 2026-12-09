import {
  colourGroups,
  defaultColourId,
  defaultFontId,
  fontOptions,
  readingSteps,
  textScales,
} from '../data/accessibility-options';

export type ReadingSetting = 'lineHeight' | 'letterSpacing';
export type DisplaySetting = 'animations' | 'graphics3d';

export interface AccessibilitySettings {
  isOpen: boolean;
  colour: string;
  isMonochrome: boolean;
  font: string;
  textScale: number;
  lineHeight: number;
  letterSpacing: number;
  animations?: boolean;
  graphics3d?: boolean;
}

const storageKey = 'ongoingbridge:accessibility';
const lightColours = new Set(colourGroups[1].options.map(({ id }) => id));
const colourOptions = colourGroups.flatMap(({ options }) => options);
const colourProperties = ['--paper', '--ink', '--accent', '--link-hover', '--colour-scheme'];

export const defaultSettings: AccessibilitySettings = {
  isOpen: false,
  colour: defaultColourId,
  isMonochrome: false,
  font: defaultFontId,
  textScale: 1,
  lineHeight: 0,
  letterSpacing: 0,
};

export function restoreSettings(): AccessibilitySettings {
  try {
    const settings = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
    if (settings?.isOpen === true) return validateSettings(settings);
  } catch {}
  return defaultSettings;
}

export function saveSettings(settings: AccessibilitySettings) {
  try {
    if (settings.isOpen) sessionStorage.setItem(storageKey, JSON.stringify(settings));
    else sessionStorage.removeItem(storageKey);
  } catch {}
}

export function applySettings(
  root: HTMLElement,
  settings: AccessibilitySettings,
  prefersMotion: boolean,
) {
  root.toggleAttribute('data-accessibility-open', settings.isOpen);
  root.toggleAttribute('data-colour-monochrome', settings.isMonochrome);
  root.toggleAttribute('data-large-navigation', settings.textScale > 1.25);
  root.toggleAttribute('data-reading-line-height', Boolean(settings.lineHeight));
  root.toggleAttribute('data-reading-letter-spacing', Boolean(settings.letterSpacing));
  root.dataset.animations = displayPreference(settings.animations, prefersMotion);
  root.dataset.graphics3d = displayPreference(settings.graphics3d, prefersMotion);
  applyColours(root.style, settings.colour, settings.isMonochrome);
  applyFontSettings(root.style, settings);
}

function validateSettings(settings: AccessibilitySettings): AccessibilitySettings {
  return {
    isOpen: true,
    colour: getColour(settings.colour)?.id ?? defaultColourId,
    isMonochrome: settings.isMonochrome === true,
    font: getFont(settings.font)?.id ?? defaultFontId,
    textScale: textScales.includes(settings.textScale) ? settings.textScale : 1,
    lineHeight: readingSteps.find((step) => step === settings.lineHeight) ?? 0,
    letterSpacing: readingSteps.find((step) => step === settings.letterSpacing) ?? 0,
    animations: typeof settings.animations === 'boolean' ? settings.animations : undefined,
    graphics3d: typeof settings.graphics3d === 'boolean' ? settings.graphics3d : undefined,
  };
}

function applyColours(style: CSSStyleDeclaration, id: string, isMonochrome: boolean) {
  if (id === defaultColourId && !isMonochrome) {
    colourProperties.forEach((property) => style.removeProperty(property));
    return;
  }

  const option = getColour(id);
  if (!option) return;
  const { background, foreground } = option;
  const paper = isMonochrome ? getGreyscale(background) : background;
  const ink = isMonochrome ? getGreyscale(foreground) : foreground;

  style.setProperty('--paper', paper);
  style.setProperty('--ink', ink);
  style.setProperty('--accent', ink);
  style.setProperty('--link-hover', ink);
  style.setProperty('--colour-scheme', lightColours.has(id) ? 'light' : 'dark');
}

function getGreyscale(colour: string) {
  const red = parseInt(colour.slice(1, 3), 16);
  const green = parseInt(colour.slice(3, 5), 16);
  const blue = parseInt(colour.slice(5, 7), 16);
  const value = Math.round(red * 0.2126 + green * 0.7152 + blue * 0.0722);
  return `rgb(${value} ${value} ${value})`;
}

function applyFontSettings(style: CSSStyleDeclaration, settings: AccessibilitySettings) {
  const font = getFont(settings.font)?.family;
  const leading = String(Number((1.5 + settings.lineHeight * 0.2).toFixed(2)));
  const spacing = `${settings.letterSpacing * 0.025}em`;

  style.setProperty('--font-scale', settings.textScale === 1 ? '' : String(settings.textScale));
  style.setProperty('--font-body', font ?? '');
  style.setProperty('--font-heading', font ?? '');
  style.setProperty('--body-leading', settings.lineHeight ? leading : '');
  style.setProperty('--reading-line-height', settings.lineHeight ? leading : '');
  style.setProperty('--reading-letter-spacing', settings.letterSpacing ? spacing : '');
}

function getColour(id: string) {
  return colourOptions.find((option) => option.id === id);
}

function getFont(id: string) {
  return fontOptions.find((option) => option.id === id);
}

function displayPreference(value: boolean | undefined, prefersMotion: boolean) {
  return (value ?? prefersMotion) ? 'on' : 'off';
}
