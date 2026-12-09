export function bindSectionIndex(navigation: HTMLElement) {
  const links = [...navigation.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const sections = links.map((link) => document.getElementById(link.hash.slice(1))!);
  let observer: IntersectionObserver;
  let readingLine = 0;

  function selectCurrentSection() {
    let activeIndex = 0;
    sections.forEach((section, index) => {
      if (section.getBoundingClientRect().top <= readingLine + 1) activeIndex = index;
    });
    if (window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2)
      activeIndex = sections.length - 1;
    links.forEach((link, index) => {
      if (index === activeIndex) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }

  function observeReadingLine() {
    observer?.disconnect();
    readingLine = Math.min(Math.round(innerHeight * 0.3), 200);
    const bottom = innerHeight - readingLine - 1;
    observer = new IntersectionObserver(selectCurrentSection, {
      rootMargin: `-${readingLine}px 0px -${bottom}px 0px`,
    });
    sections.forEach((section) => observer.observe(section));
    selectCurrentSection();
  }

  observeReadingLine();
  window.addEventListener('resize', observeReadingLine);
  window.addEventListener('hashchange', selectCurrentSection);
  return () => {
    observer.disconnect();
    window.removeEventListener('resize', observeReadingLine);
    window.removeEventListener('hashchange', selectCurrentSection);
  };
}
