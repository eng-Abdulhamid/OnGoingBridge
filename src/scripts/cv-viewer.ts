import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import type { EventBus, PDFViewer } from 'pdfjs-dist/web/pdf_viewer.mjs';
import { bindCvPan } from './cv-pan';

export async function initialiseCvViewer(cvDocument: HTMLElement) {
  const container = cvDocument.querySelector<HTMLDivElement>('[data-cv-scroll]')!;
  const controls = cvDocument.querySelector<HTMLElement>('[data-cv-controls]')!;
  const abortController = new AbortController();

  try {
    await paintCvPreview(cvDocument);
    const [pdf] = await Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/web/pdf_viewer.css'),
    ]);

    pdf.GlobalWorkerOptions.workerSrc = workerUrl;
    const { EventBus, PDFLinkService, PDFViewer } = await import('pdfjs-dist/web/pdf_viewer.mjs');
    const loadingTask = pdf.getDocument({ url: cvDocument.dataset.cvDocument, useWasm: false });
    const pdfDocument = await loadingTask.promise;
    const eventBus = new EventBus();
    const linkService = new PDFLinkService({ eventBus });
    const viewer = new PDFViewer({
      container,
      eventBus,
      linkService,
      removePageBorders: true,
      annotationMode: pdf.AnnotationMode.ENABLE,
      enableAutoLinking: false,
      maxCanvasPixels: 8_000_000,
      abortSignal: abortController.signal,
    });

    bindZoomControls(controls, eventBus, viewer);
    const panToggle = controls.querySelector<HTMLButtonElement>('[data-cv-drag-toggle]')!;
    bindCvPan(container, panToggle, abortController.signal);
    bindLinkTargets(container, eventBus);
    eventBus.on(
      'textlayerrendered',
      () => {
        cvDocument.dataset.cvReady = '';
        controls.hidden = false;
      },
      { once: true },
    );
    linkService.setViewer(viewer);
    viewer.setDocument(pdfDocument);
    linkService.setDocument(pdfDocument);
  } catch {
    abortController.abort();
  }
}

async function paintCvPreview(cvDocument: HTMLElement) {
  const preview = cvDocument.querySelector<HTMLImageElement>('.cv-preview')!;
  await preview.decode().catch(() => undefined);
  await new Promise<void>((resolve) =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
  );
}

function bindZoomControls(controls: HTMLElement, eventBus: EventBus, viewer: PDFViewer) {
  const level = controls.querySelector<HTMLOutputElement>('[data-cv-zoom-level]')!;
  const zoomOut = controls.querySelector<HTMLButtonElement>('[data-cv-zoom-out]')!;
  const zoomIn = controls.querySelector<HTMLButtonElement>('[data-cv-zoom-in]')!;
  const fit = controls.querySelector<HTMLButtonElement>('[data-cv-fit]')!;

  function fitPage() {
    viewer.container.dataset.cvFitting = '';
    viewer.currentScaleValue = 'page-fit';
    delete viewer.container.dataset.cvFitting;
  }

  eventBus.on('pagesinit', fitPage);
  eventBus.on('scalechanging', ({ scale }: { scale: number }) => {
    level.value = `${Math.round(scale * 100)}%`;
  });
  zoomOut.addEventListener('click', () => viewer.decreaseScale());
  zoomIn.addEventListener('click', () => viewer.increaseScale());
  fit.addEventListener('click', fitPage);
}

function bindLinkTargets(container: HTMLDivElement, eventBus: EventBus) {
  function updateLinkTargets() {
    const annotationLinks = container.querySelectorAll('.annotationLayer .linkAnnotation > a');
    for (const link of annotationLinks) {
      const { width, height } = link.getBoundingClientRect();
      link.toggleAttribute('data-cv-link-ready', width >= 24 && height >= 24);
    }
  }

  eventBus.on('annotationlayerrendered', updateLinkTargets);
  eventBus.on('scalechanging', () => requestAnimationFrame(updateLinkTargets));
}
