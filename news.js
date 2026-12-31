import { newsEndpoint } from './config.js';

const strings = {
  en: { heading: 'Eclipse News', empty: 'No announcements', read: 'Read article', back: 'Back to news', language: 'Language' },
  de: { heading: 'Eclipse-Neuigkeiten', empty: 'Keine Ankündigungen', read: 'Artikel lesen', back: 'Zurück zu den Neuigkeiten', language: 'Sprache' },
};
const locale = document.querySelector('#language');
const heading = document.querySelector('#heading');
const list = document.querySelector('#news');
const articleId = new URLSearchParams(location.search).get('article');
const requested = new URLSearchParams(location.search).get('lang');
locale.value = requested === 'de' ? 'de' : 'en';
let news = [];

function node(tag, value) {
  const element = document.createElement(tag);
  element.textContent = value;
  return element;
}

function localLink(id) {
  const result = new URL(location.pathname, location.origin);
  result.searchParams.set('lang', locale.value);
  if (id) result.searchParams.set('article', id);
  return result.pathname + result.search;
}

function render() {
  const language = locale.value;
  const text = strings[language];
  document.documentElement.lang = language;
  locale.setAttribute('aria-label', text.language);
  heading.textContent = text.heading;
  list.replaceChildren();
  const current = articleId ? news.filter(article => article.id === articleId) : news;
  if (!current.length) list.append(node('p', text.empty));
  for (const article of current) {
    const content = article.translations[language] ?? article.translations.en;
    if (!content || typeof content.title !== 'string') continue;
    const designer = node('article', '');
    designer.append(node('h2', content.title));
    if (typeof content.subtitle === 'string') designer.append(node('strong', content.subtitle));
    designer.append(node('p', articleId ? String(content.content ?? '') : String(content.description ?? '')));
    if (!articleId) {
      const open = node('a', typeof content.button === 'string' ? content.button : text.read);
      open.href = localLink(article.id);
      designer.append(open);
    }
    list.append(designer);
  }
  if (articleId) {
    const back = node('a', text.back);
    back.href = localLink();
    list.append(back);
  }
}
locale.addEventListener('change', () => {
  history.replaceState(null, '', localLink(articleId));
  render();
});
try {
  const target = new URL(newsEndpoint, location.href);
  if (target.origin !== location.origin && (target.protocol !== 'https:' || target.username || target.password)) throw new Error('Invalid news origin');
  const response = await fetch(target, { signal: AbortSignal.timeout(6000), credentials: 'omit' });
  if (response.ok) {
    const feed = await response.json();
    if (Array.isArray(feed.articles)) {
      const now = Math.floor(Date.now() / 1000);
      news = feed.articles.slice(0, 50).filter(item => item && typeof item.id === 'string' && typeof item.translations === 'object'
        && item.translations && item.enabled && Number.isSafeInteger(item.published) && item.published <= now
        && (item.expires == null || item.expires > now));
    }
  }
} catch {
  // The static site remains available during a news outage.
}
render();
