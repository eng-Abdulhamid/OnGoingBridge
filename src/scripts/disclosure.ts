export function bindDisclosure(
  disclosure: HTMLDetailsElement,
  container: HTMLElement = disclosure,
) {
  container.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !disclosure.open) return;
    event.preventDefault();
    disclosure.open = false;
    disclosure.querySelector('summary')?.focus();
  });
  container.addEventListener('focusout', (event) => {
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && !container.contains(nextTarget)) disclosure.open = false;
  });
  document.addEventListener('pointerdown', (event) => {
    if (!container.contains(event.target as Node)) disclosure.open = false;
  });
}
