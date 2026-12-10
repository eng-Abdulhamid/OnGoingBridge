import { defaultTreeAdapter, html, parse, serialize, type DefaultTreeAdapterTypes } from 'parse5';

type Element = DefaultTreeAdapterTypes.Element;
type ParentNode = DefaultTreeAdapterTypes.ParentNode;
type TextNode = DefaultTreeAdapterTypes.TextNode;
type TextRange = { start: number; end: number };

const sentenceSegmenter = new Intl.Segmenter('en-GB', { granularity: 'sentence' });
const sentenceSpace = '\u00a0 ';
const proseElements = new Set(['blockquote', 'dd', 'figcaption', 'li', 'p']);
const inlineElements = new Set([
  'a',
  'abbr',
  'b',
  'cite',
  'em',
  'i',
  'mark',
  'q',
  's',
  'small',
  'span',
  'strong',
  'sub',
  'sup',
  'time',
  'u',
]);
const sentenceFullStop = /\.[\p{Pe}\p{Pf}'"]*$/u;
const midSentenceAbbreviation =
  /\b(?:Dr|Mr|Mrs|Ms|Mx|Prof|Rev|St|Mt|Jr|Sr|Gen|Capt|Lt|Col|Sgt|No|Fig|e\.g|i\.e|vs|a\.m|p\.m)\.$/i;
const nameInitials = /\b(?:[A-Z]\.\s*){1,}$/;

export function formatPageMarkup(source: string, documentUrl: URL) {
  const document = parse(source);
  return updateElements(document, documentUrl) ? serialize(document) : source;
}

function updateElements(parent: ParentNode, documentUrl: URL, isWithinMain = false): boolean {
  let hasChanges = false;

  for (const child of parent.childNodes) {
    if (!defaultTreeAdapter.isElementNode(child) || child.namespaceURI !== html.NS.HTML) continue;
    if (child.tagName === 'header' && child.attrs.some(({ name }) => name === 'data-site-header')) {
      continue;
    }
    const isMainContent = isWithinMain || child.tagName === 'main';
    if (child.tagName === 'a') hasChanges = openCrossDocumentLink(child, documentUrl) || hasChanges;
    if (isMainContent && proseElements.has(child.tagName)) {
      hasChanges = spaceSentences(child) || hasChanges;
    }
    hasChanges = updateElements(child, documentUrl, isMainContent) || hasChanges;
  }

  return hasChanges;
}

function openCrossDocumentLink(link: Element, documentUrl: URL) {
  const href = link.attrs.find(({ name }) => name === 'href')?.value.trim();
  if (!href || href.startsWith('#') || link.attrs.some(({ name }) => name === 'download')) {
    return false;
  }

  const destination = URL.parse(href, documentUrl);
  if (!destination || !['https:', 'http:'].includes(destination.protocol)) return false;
  if (isSameDocument(destination, documentUrl)) return false;

  const rel = link.attrs.find(({ name }) => name === 'rel')?.value ?? '';
  const relTokens = rel.split(/\s+/).filter((token) => token && token.toLowerCase() !== 'opener');
  if (!relTokens.some((token) => token.toLowerCase() === 'noopener')) relTokens.push('noopener');
  const targetChanged = setLinkAttribute(link, 'target', '_blank');
  const relChanged = setLinkAttribute(link, 'rel', relTokens.join(' '));
  return targetChanged || relChanged;
}

function isSameDocument(destination: URL, documentUrl: URL) {
  return (
    destination.origin === documentUrl.origin &&
    destination.search === documentUrl.search &&
    destination.pathname.replace(/\/$/, '') === documentUrl.pathname.replace(/\/$/, '')
  );
}

function setLinkAttribute(link: Element, name: string, value: string) {
  const attribute = link.attrs.find((item) => item.name === name);
  if (attribute?.value === value) return false;
  if (attribute) attribute.value = value;
  else link.attrs.push({ name, value });
  return true;
}

function spaceSentences(element: Element) {
  let textNodes: TextNode[] = [];
  let hasChanges = false;
  collectText(element);
  formatTextRun();
  return hasChanges;

  function collectText(parent: Element) {
    for (const child of parent.childNodes) {
      if (defaultTreeAdapter.isTextNode(child)) textNodes.push(child);
      if (!defaultTreeAdapter.isElementNode(child)) continue;
      if (inlineElements.has(child.tagName) && !child.attrs.some(({ name }) => name === 'hidden')) {
        collectText(child);
      } else {
        formatTextRun();
      }
    }
  }

  function formatTextRun() {
    hasChanges = applySentenceSpacing(textNodes) || hasChanges;
    textNodes = [];
  }
}

function applySentenceSpacing(textNodes: TextNode[]) {
  const text = textNodes.map((node) => node.value).join('');
  if (!text.includes('.')) return false;

  const gaps = findSentenceGaps(text);
  if (!gaps.length) return false;

  let offset = 0;
  const ranges = textNodes.map((node) => {
    const start = offset;
    offset += node.value.length;
    return { node, start, end: offset };
  });

  for (const gap of gaps.reverse()) {
    for (const { node, start, end } of ranges) {
      const gapStart = Math.max(0, gap.start - start);
      const gapEnd = Math.min(end, gap.end) - start;
      if (gapStart >= gapEnd) continue;
      const space = gap.start >= start ? sentenceSpace : '';
      node.value = node.value.slice(0, gapStart) + space + node.value.slice(gapEnd);
    }
  }
  return true;
}

function findSentenceGaps(text: string) {
  const gaps: TextRange[] = [];

  for (const { segment, index } of sentenceSegmenter.segment(text)) {
    const sentence = segment.trimEnd();
    if (!sentenceFullStop.test(sentence)) continue;
    if (midSentenceAbbreviation.test(sentence) || nameInitials.test(sentence)) continue;

    const start = index + sentence.length;
    const whitespace = text.slice(start).match(/^\s+/u)?.[0];
    if (!whitespace || whitespace === sentenceSpace) continue;
    const end = start + whitespace.length;
    if (end === text.length) continue;
    gaps.push({ start, end });
  }

  return gaps;
}
