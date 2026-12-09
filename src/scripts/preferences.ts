import { readingSteps, textScales } from '../data/accessibility-options';
import {
  applySettings,
  defaultSettings,
  restoreSettings,
  saveSettings,
  type AccessibilitySettings,
  type DisplaySetting,
  type ReadingSetting,
} from './accessibility-settings';

export function initialisePreferences(header: HTMLElement) {
  const toolbar = header.querySelector<HTMLElement>('#accessibility-toolbar')!;
  const trigger = header.querySelector<HTMLButtonElement>('[data-accessibility-trigger]')!;
  const status = toolbar.querySelector<HTMLOutputElement>('[data-accessibility-status]')!;
  const firstTool = toolbar.querySelector<HTMLButtonElement>('.utility-content button')!;
  const systemMotion = matchMedia('(prefers-reduced-motion: no-preference)');
  const panels = bindPanels(toolbar);
  let settings = restoreSettings();

  trigger.addEventListener('click', () => {
    if (settings.isOpen) closeToolbar();
    else {
      changeSettings({ isOpen: true });
      firstTool.focus();
    }
  });

  toolbar.addEventListener('click', (event) => {
    const button = (event.target as Element).closest('button');
    if (button) useTool(button);
  });
  toolbar.addEventListener('change', (event) => {
    const field = event.target;
    if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) useField(field);
  });

  header.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || event.defaultPrevented || !settings.isOpen) return;
    if ((event.target as Element).closest('.menu-toggle[open]')) return;
    event.preventDefault();
    if (!panels.close(true)) closeToolbar();
  });
  systemMotion.addEventListener('change', updateInterface);
  window.addEventListener('pageshow', (event) => {
    if (!event.persisted) return;
    settings = restoreSettings();
    panels.close(false);
    updateInterface();
  });

  observeHeaderHeight(header);
  updateInterface();
  trigger.hidden = false;

  function useTool(button: HTMLButtonElement) {
    const { accessibilityClose, accessibilityPanel, accessibilityReset, textSizeStep } =
      button.dataset;
    if (button.getAttribute('aria-disabled') === 'true') return;
    if (accessibilityClose !== undefined) closeToolbar();
    if (accessibilityPanel) panels.toggle(button, accessibilityPanel);
    if (accessibilityReset) reset(accessibilityReset);
    if (textSizeStep) changeTextSize(Number(textSizeStep));
    if (button.dataset.readingSetting) {
      changeReadingSetting(
        button.dataset.readingSetting as ReadingSetting,
        Number(button.dataset.readingStep),
      );
    }
  }

  function useField(field: HTMLInputElement | HTMLSelectElement) {
    if (field instanceof HTMLSelectElement) {
      changeSettings({ font: field.value });
      return;
    }

    switch (field.name) {
      case 'colourTheme':
        changeSettings({ colour: field.value });
        break;
      case 'monochrome':
        changeSettings({ isMonochrome: field.checked });
        break;
      case 'animations':
      case 'graphics3d':
        changeSettings({ [field.name as DisplaySetting]: field.checked });
        break;
    }
  }

  function changeTextSize(step: number) {
    const scale = getNextValue(textScales, settings.textScale, step);
    changeSettings({ textScale: scale }, `Text size ${Math.round(scale * 100)}%`);
  }

  function changeReadingSetting(setting: ReadingSetting, step: number) {
    const value = getNextValue(readingSteps, settings[setting], step);
    changeSettings({ [setting]: value });
  }

  function reset(section: string) {
    if (section === 'toolbar') {
      changeSettings({ ...defaultSettings, isOpen: true }, 'Accessibility toolbar reset');
      return;
    }

    if (section === 'colour') {
      changeSettings({ colour: defaultSettings.colour, isMonochrome: false }, 'Colour theme reset');
      return;
    }

    const { font, textScale, lineHeight, letterSpacing } = defaultSettings;
    changeSettings({ font, textScale, lineHeight, letterSpacing }, 'Font options reset');
  }

  function closeToolbar() {
    panels.close(false);
    changeSettings(defaultSettings);
    status.value = '';
    trigger.focus();
  }

  function changeSettings(changes: Partial<AccessibilitySettings>, message?: string) {
    settings = { ...settings, ...changes };
    saveSettings(settings);
    updateInterface();
    if (message) status.value = message;
  }

  function updateInterface() {
    applySettings(document.documentElement, settings, systemMotion.matches);
    trigger.setAttribute('aria-expanded', String(settings.isOpen));
    toolbar.hidden = !settings.isOpen;
    updateFields(toolbar, settings, systemMotion.matches);
    updateSteppers(toolbar, settings);
  }
}

function bindPanels(toolbar: HTMLElement) {
  let activePanel: HTMLElement | undefined;
  let activeButton: HTMLButtonElement | undefined;
  toolbar.addEventListener('focusout', (event) => dismissOnOutside(event.relatedTarget));
  document.addEventListener('pointerdown', (event) => dismissOnOutside(event.target));

  return { toggle, close };

  function toggle(button: HTMLButtonElement, id: string) {
    const isNewPanel = activeButton !== button;
    close(false);
    if (!isNewPanel) return;
    const panel = document.getElementById(id);
    if (!panel) return;
    activePanel = panel;
    activeButton = button;
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    panel.querySelector<HTMLElement>('input, button, select')?.focus();
  }

  function close(restoreFocus: boolean) {
    if (!activePanel || !activeButton) return false;
    const button = activeButton;
    activePanel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    activePanel = undefined;
    activeButton = undefined;
    if (restoreFocus) button.focus();
    return true;
  }

  function dismissOnOutside(target: EventTarget | null) {
    if (!activePanel || !(target instanceof Node)) return;
    if (!activePanel.contains(target) && !activeButton?.contains(target)) close(false);
  }
}

function updateFields(
  toolbar: HTMLElement,
  settings: AccessibilitySettings,
  prefersMotion: boolean,
) {
  toolbar.querySelectorAll<HTMLInputElement>('[name="colourTheme"]').forEach((input) => {
    input.checked = input.value === settings.colour;
  });
  toolbar.querySelector<HTMLInputElement>('[name="monochrome"]')!.checked = settings.isMonochrome;
  toolbar.querySelector<HTMLSelectElement>('[name="readingFont"]')!.value = settings.font;
  toolbar.querySelector<HTMLInputElement>('[name="animations"]')!.checked =
    settings.animations ?? prefersMotion;
  toolbar.querySelector<HTMLInputElement>('[name="graphics3d"]')!.checked =
    settings.graphics3d ?? prefersMotion;
}

function updateSteppers(toolbar: HTMLElement, settings: AccessibilitySettings) {
  toolbar.querySelectorAll<HTMLButtonElement>('[data-text-size-step]').forEach((button) => {
    updateStep(button, textScales, settings.textScale, Number(button.dataset.textSizeStep));
  });
  toolbar.querySelectorAll<HTMLButtonElement>('[data-reading-setting]').forEach((button) => {
    const value = settings[button.dataset.readingSetting as ReadingSetting];
    updateStep(button, readingSteps, value, Number(button.dataset.readingStep));
  });
  toolbar.querySelectorAll<HTMLOutputElement>('[data-reading-value]').forEach((output) => {
    const value = settings[output.dataset.readingValue as ReadingSetting];
    const label = value ? `${value > 0 ? '+' : '−'}${Math.abs(value)}` : 'Default';
    if (output.value !== label) output.value = label;
  });
}

function updateStep(
  button: HTMLButtonElement,
  values: readonly number[],
  value: number,
  step: number,
) {
  button.setAttribute('aria-disabled', String(getNextValue(values, value, step) === value));
}

function getNextValue(values: readonly number[], current: number, step: number) {
  return values[values.indexOf(current) + step] ?? current;
}

function observeHeaderHeight(header: HTMLElement) {
  new ResizeObserver(([entry]) => {
    const height = entry.borderBoxSize[0]?.blockSize ?? header.offsetHeight;
    document.documentElement.style.setProperty('--chrome-height', `${height}px`);
  }).observe(header);
}
