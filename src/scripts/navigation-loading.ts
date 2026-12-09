type DocumentNavigationEvent = Event & {
  destination: { url: string; sameDocument: boolean };
  downloadRequest: string | null;
  formData: FormData | null;
  navigationType: string;
  signal: AbortSignal;
};

const loadingDelay = 240;

export function bindNavigationLoading(bar: HTMLElement) {
  const navigation = (window as Window & { navigation?: EventTarget }).navigation;
  if (!navigation) return;

  let timer: number | undefined;
  let pending: AbortSignal | undefined;

  navigation.addEventListener('navigate', (event) => {
    const attempt = event as DocumentNavigationEvent;
    reset();
    if (!isPageNavigation(attempt)) return;

    pending = attempt.signal;
    timer = window.setTimeout(() => {
      if (!attempt.defaultPrevented && !attempt.signal.aborted) bar.dataset.visible = '';
    }, loadingDelay);

    attempt.signal.addEventListener(
      'abort',
      () => {
        if (pending === attempt.signal) reset();
      },
      { once: true },
    );
  });
  navigation.addEventListener('navigateerror', reset);
  window.addEventListener('pageswap', reset);
  window.addEventListener('pagehide', reset);
  window.addEventListener('pageshow', reset);

  function reset() {
    window.clearTimeout(timer);
    pending = undefined;
    delete bar.dataset.visible;
  }
}

function isPageNavigation(event: DocumentNavigationEvent) {
  const { destination } = event;
  return (
    !event.defaultPrevented &&
    !event.signal.aborted &&
    !destination.sameDocument &&
    event.downloadRequest === null &&
    !event.formData &&
    event.navigationType !== 'reload' &&
    new URL(destination.url).origin === window.location.origin
  );
}
