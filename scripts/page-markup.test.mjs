import assert from 'node:assert/strict';
import test from 'node:test';
import { formatPageMarkup } from '../src/utils/page-markup.ts';

const pageUrl = new URL('https://ongoingbridge.com/AboutMe/');

test('renders two spaces between prose sentences across inline elements', () => {
  const source = `<main><p>
    I work in ASP.NET Core. I know Dr. Smith. The ratio is 93.4%. 
    <em>He said “yes.”</em> <a href="#more">See more.</a> Details follow.
  </p><ul><li><strong>Prepare the brief.</strong>
    <span> </span>Share it.<ul><li>Finish.</li></ul>
  </li></ul></main>`;

  const result = formatPageMarkup(source, pageUrl);
  assert.match(
    result,
    /ASP\.NET Core\.&nbsp; I know Dr\. Smith\.&nbsp; The ratio is 93\.4%\.&nbsp; <em>/,
  );
  assert.match(
    result,
    /“yes\.”<\/em>&nbsp; <a href="#more">See more\.<\/a>&nbsp; Details follow\./,
  );
  assert.match(result, /brief\.<\/strong>&nbsp; <span><\/span>Share it\.<ul><li>Finish\.<\/li>/);
  assert.doesNotMatch(result, /Details follow\.&nbsp;/);
  assert.equal(formatPageMarkup(result, pageUrl), result);
});

test('adds safe new-tab targets exclusively to links crossing documents', () => {
  const source = [
    '<a href="/ContactMe/#academic-enquiries">Internal</a>',
    '<a href="https://example.com/" target="_self" rel="external opener">External</a>',
    '<a href="/AboutMe#main-content">Same document</a>',
    '<a href="#main-content">Skip</a>',
    '<a href="mailto:hello@example.com">Email</a>',
    '<a href="tel:+441234567890">Phone</a>',
    '<a href="/file.pdf" download>Download</a>',
  ].join('');
  const result = formatPageMarkup(source, pageUrl);
  assert.match(result, /href="\/ContactMe\/#academic-enquiries" target="_blank" rel="noopener"/);
  assert.match(result, /href="https:\/\/example\.com\/" target="_blank" rel="external noopener"/);
  assert.match(result, /href="\/AboutMe#main-content">Same document/);
  assert.match(result, /href="#main-content">Skip/);
  assert.match(result, /href="mailto:hello@example\.com">Email/);
  assert.match(result, /href="tel:\+441234567890">Phone/);
  assert.match(result, /href="\/file\.pdf" download="">Download/);
});

test('keeps cross-document links in the site header in the current tab', () => {
  const header = `<header data-site-header="">
    <a href="/OpeningDoors/">Home</a>
    <nav><a href="/ContactMe/">Contact</a></nav>
  </header>`;
  const outsideLink = '<a href="/ContactMe/">Get in touch</a>';
  const result = formatPageMarkup(`${header}<main>${outsideLink}</main>`, pageUrl);

  assert.ok(result.includes(header));
  assert.match(result, /href="\/ContactMe\/" target="_blank" rel="noopener">Get in touch/);
});

test('preserves metadata, scripts and literal preformatted content', () => {
  const source = `<title>One. Two.</title><meta name="description" content="One. Two.">
    <script>const copy = 'One. Two.';</script>
    <main><pre>One. Two.</pre><p>One.<br>Two! Stop? Go.</p></main>`;
  assert.equal(formatPageMarkup(source, pageUrl), source);
});
