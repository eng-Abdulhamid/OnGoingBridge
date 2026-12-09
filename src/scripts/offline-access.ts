export function enableOfflineAccess() {
  if (!window.isSecureContext || !('serviceWorker' in navigator)) return;
  if (document.readyState === 'complete') startOfflineAccess();
  else window.addEventListener('load', startOfflineAccess, { once: true });
}

function startOfflineAccess() {
  const workers = navigator.serviceWorker;
  let registration: ServiceWorkerRegistration | undefined;
  let isRegistering = false;

  void connect('check-release');
  window.addEventListener('online', () => void connect('reconnected'));
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) void connect('check-release');
  });
  document.addEventListener('visibilitychange', checkWhenVisible);
  window.setInterval(checkWhenVisible, 5 * 60_000);

  function checkWhenVisible() {
    if (!document.hidden) void connect('check-release');
  }

  async function connect(message: string) {
    if (!navigator.onLine || isRegistering) return;
    isRegistering = true;
    try {
      registration ??= await workers.getRegistration('/');
      if (!registration?.active && !registration?.installing && !registration?.waiting) {
        registration = await workers.register('/service-worker.js', { updateViaCache: 'none' });
      }
      registration.active?.postMessage(message);
    } catch {
      registration = undefined;
    } finally {
      isRegistering = false;
    }
  }
}
