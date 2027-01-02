import { markdown } from '/markdown.js';

const locale = {
  en: { home:'Home', news:'News', download:'Download', changelog:'Changelog', docs:'Docs', about:'Project', theme:'Theme',
    welcome:'Your Minecraft launcher', intro:'Manage vanilla instances, accounts, skins and capes in Eclipse Client.',
    get:'Get Eclipse Client', view:'Read article', empty:'No published articles.', unavailable:'No stable installer is available yet.',
    install:'Windows x64 installer', verify:'Verify release files', releases:'View official releases',
    documentation:'Documentation', setup:'Install the launcher on Windows 11 x64. Sign in with an entitled Microsoft account to play Minecraft.',
    project:'Eclipse Client is developed by MinecraftEclipseClient. Not affiliated with Mojang or Microsoft.',
    light:'Light', dark:'Dark', system:'System', published:'Published', missing:'This article is unavailable.' },
  de: { home:'Start', news:'News', download:'Download', changelog:'Änderungen', docs:'Dokumentation', about:'Projekt', theme:'Design',
    welcome:'Dein Minecraft-Launcher', intro:'Verwalte Vanilla-Instanzen, Konten, Skins und Umhänge mit Eclipse Client.',
    get:'Eclipse Client herunterladen', view:'Artikel lesen', empty:'Keine veröffentlichten Artikel.', unavailable:'Es ist noch kein stabiler Installer verfügbar.',
    install:'Installer für Windows x64', verify:'Releasedateien überprüfen', releases:'Offizielle Releases anzeigen',
    documentation:'Dokumentation', setup:'Installiere den Launcher unter Windows 11 x64. Melde dich mit einem Microsoft-Konto mit Minecraft-Lizenz an.',
    project:'Eclipse Client wird von MinecraftEclipseClient entwickelt und steht in keiner Verbindung zu Mojang oder Microsoft.',
    light:'Hell', dark:'Dunkel', system:'System', published:'Veröffentlicht', missing:'Dieser Artikel ist nicht verfügbar.' },
};
const paths = { home:'/', news:'/news/', download:'/download/', changelog:'/changelog/', docs:'/docs/' };
const releases = 'https://github.com/MinecraftEclipseClient/Eclipse-Releases/releases';
const api = '/api/v1/';
const revision = { active: 0 };
const page = document.body.dataset.page;
let language = localStorage.getItem('language') === 'de' ? 'de' : 'en';
let theme = ['light','dark','system'].includes(localStorage.getItem('theme')) ? localStorage.getItem('theme') : 'system';
const main = document.querySelector('main');
function text(tag, value) { const result = document.createElement(tag); result.textContent = value; return result; }
function anchor(label, url, className) {
  const item = text('a',label); item.href=url; if (className) item.className=className; return item;
}
function choose(label, choices, value, change) {
  const select = document.createElement('select');
  select.setAttribute('aria-label',label);
  for (const [option, display] of Object.entries(choices)) select.add(new Option(display,option));
  select.value=value;
  select.onchange=() => change(select.value);
  return select;
}
const isId = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,79}$/.test(value);
async function get(name) {
  const result = await fetch(api + name, { cache:'no-cache', signal:AbortSignal.timeout(6000) });
  if (!result.ok) throw Error('Unavailable');
  const value = await result.json();
  if (value?.schema !== 1) throw Error('Unsupported schema');
  return value;
}
function content(entry) {
  if (!isId(entry?.id) || entry.enabled !== true || !Number.isSafeInteger(entry.published) ||
      entry.published > Date.now()/1000 || (entry.expires != null && (!Number.isSafeInteger(entry.expires) || entry.expires <= Date.now()/1000))) return;
  const row = entry.translations?.[language] ?? entry.translations?.en;
  if (!row || typeof row.title !== 'string' || typeof row.description !== 'string' || typeof row.content !== 'string') return;
  return row;
}
function picture(entry) {
  if (typeof entry.background !== 'string' || !/^assets\/[a-f0-9]{64}\.png$/.test(entry.background)) return null;
  const image = document.createElement('img'); image.src=api+entry.background; image.alt=''; image.loading='lazy';
  image.onerror=()=>image.remove();
  return image;
}
async function news(root, t, limit) {
  const key = new URLSearchParams(location.search).get('article');
  if (page === 'news' && key) {
    const entry = isId(key) ? await get('news/'+key+'.json').then(value=>value.article).catch(()=>null) : null;
    const row = content(entry);
    if (!row) { root.append(text('p',t.missing)); return; }
    root.append(text('h1',row.title));
    if (row.subtitle) root.append(text('p',row.subtitle));
    const image=picture(entry); if (image) root.append(image);
    const article = document.createElement('article');
    article.append(markdown(row.content)); root.append(article);
    return;
  }
  const feed = await get('news.json').catch(()=>({articles:[]}));
  const entries = Array.isArray(feed.articles) ? feed.articles.filter(content).slice(0,limit) : [];
  root.append(text(page==='news'?'h1':'h2',t.news));
  if (!entries.length) root.append(text('p',t.empty));
  const grid=document.createElement('div'); grid.className='cards';
  for (const entry of entries) {
    const row=content(entry); const article=document.createElement('article');
    const image=picture(entry); if (image) article.append(image);
    article.append(text('h2',row.title),text('p',row.description),anchor(t.view,paths.news+'?article='+entry.id));
    grid.append(article);
  }
  root.append(grid);
}
function installerUrl(value) {
  if (typeof value !== 'string') return null;
  const url = new URL(value);
  return url.origin === 'https://github.com' && !url.search && !url.hash && !url.username && !url.password &&
    /^\/MinecraftEclipseClient\/Eclipse-Releases\/releases\/download\/launcher-v\d+\.\d+\.\d+\/(?:[A-Za-z0-9._-]|%20)+\.exe$/.test(url.pathname) ? url.href : null;
}
async function release(root,t) {
  root.append(text('h1', t[page]));
  let installer, value;
  try {
    const response = await fetch('https://api.github.com/repos/MinecraftEclipseClient/Eclipse-Releases/releases/latest', {
      cache:'no-cache', signal:AbortSignal.timeout(5500),
    });
    if (response.ok) {
      value = await response.json();
      if (/^launcher-v\d+\.\d+\.\d+$/.test(value.tag_name) && Array.isArray(value.assets) && !value.draft && !value.prerelease) {
        const match = value.assets.find(asset => typeof asset.name === 'string' && /(?:x64|x86_64).*setup\.exe$/i.test(asset.name));
        installer = match ? installerUrl(match.browser_download_url) : null;
      }
    }
  } catch { /* The official Releases page remains available. */ }
  if (installer && page==='download') root.append(anchor(t.install,installer,'button'));
  if (!installer && page==='download') root.append(text('p',t.unavailable));
  if (value && installer && page==='changelog' && typeof value.body === 'string') root.append(markdown(value.body));
  if (page==='changelog') root.append(text('h2','0.1.3 · '+(language==='de'?'Skins und Infrastruktur':'Skins & Infrastructure Update')),
    text('p',language==='de'?'Skins, Umhänge und eine neue öffentliche API.':'Skin and cape management and a new public content API.'));
  root.append(anchor(t.releases,releases),anchor(t.verify,releases.replace(/\/releases$/,''),'secondary'));
}
async function render() {
  const current=++revision.active;
  const t=locale[language];
  document.documentElement.lang=language;
  document.documentElement.dataset.theme=theme;
  document.title=t[page]+' · Eclipse Client';
  const nav=document.querySelector('nav'); nav.replaceChildren();
  for (const [key,url] of Object.entries(paths)) {
    const item=anchor(t[key],url); if(key===page)item.setAttribute('aria-current','page'); nav.append(item);
  }
  nav.append(anchor('Administration','/admin/'));
  document.querySelector('.preferences').replaceChildren(
    choose('Language',{en:'English',de:'Deutsch'},language,value=>{language=value;localStorage.setItem('language',value);void render();}),
    choose(t.theme,{system:t.system,light:t.light,dark:t.dark},theme,value=>{theme=value;localStorage.setItem('theme',value);document.documentElement.dataset.theme=theme;}));
  document.querySelector('footer p').textContent=t.project;
  const root=document.createElement('div'); root.className='page';
  if(page==='home'){
    const hero=document.createElement('section'); hero.className='hero';
    const logo=document.createElement('img'); logo.src='/assets/eclipse.png'; logo.alt=''; logo.width=180; logo.height=180;
    hero.append(logo,text('h1',t.welcome),text('p',t.intro),anchor(t.get,paths.download,'button'));root.append(hero);
  }
  if(page==='docs') root.append(text('h1',t.documentation),text('p',t.setup),text('h2',t.about),text('p',t.project),anchor('API v1',api+'manifest.json'));
  main.replaceChildren(root);
  if (page==='news' || page==='home') await news(root,t,page==='home'?3:50);
  if (page==='download' || page==='changelog') await release(root,t);
  if(current !== revision.active) root.remove();
}
await render();
