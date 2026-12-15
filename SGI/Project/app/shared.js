import { translations } from './translations.js';
import { products, colors, bases, views, cartKey, languageKey, state } from './variables.js';

export function t(key) {
  return translations[state.language][key];
}

export function productName(item) {
  return translations[state.language].productNames[item.id];
}

export function money(amount) {
  return new Intl.NumberFormat(state.language === 'pt' ? 'pt-PT' : 'en-IE', {
    style: 'currency', currency: 'EUR',
  }).format(amount);
}

// Imagens otimizadas em WebP (400 px e 800 px) geradas a partir dos PNG de 1254 px.
export function productImage(item, view = 0, size = 800) {
  return `./assets/trotinetes/${item.folder}/webp/${views[view].file}-${size}.webp`;
}

export function productSrcset(item, view = 0) {
  return `${productImage(item, view, 400)} 400w, ${productImage(item, view, 800)} 800w`;
}

export function tint(item, color) {
  return `hue-rotate(${colors[color].hue - colors[item.color].hue}deg)`;
}

export const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// GSAP é opcional: se o CDN falhar, "motion" resolve para null e as páginas funcionam sem animação.
export const motion = import('./motion.js').catch(error => {
  console.warn('Animações indisponíveis (GSAP não carregou).', error);
  return null;
});

export const absoluteUrl = path => new URL(path, location.href).href;

// Elemento <script type="application/ld+json"> com id próprio (dados estruturados para SEO).
export function setStructuredData(id, data) {
  let script = document.getElementById(id);
  if (!script) {
    script = Object.assign(document.createElement('script'), { type: 'application/ld+json', id });
    document.head.append(script);
  }
  script.textContent = JSON.stringify(data);
}

// <meta> por name ou property, criado se não existir.
export function setMeta(key, content, attribute = key.startsWith('og:') ? 'property' : 'name') {
  let meta = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    document.head.append(meta);
  }
  meta.setAttribute('content', content);
}

export function setCanonical(path) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = Object.assign(document.createElement('link'), { rel: 'canonical' });
    document.head.append(link);
  }
  link.href = absoluteUrl(path);
  setMeta('og:url', link.href);
}

export function readCart() {
  const saved = localStorage.getItem(cartKey);
  try {
    const lines = JSON.parse(saved);
    return Array.isArray(lines) ? lines.filter(line =>
      line && products.some(({ id }) => id === line.id) &&
      Object.hasOwn(colors, line.color) && Object.hasOwn(bases, line.base) &&
      Number.isSafeInteger(line.quantity) && line.quantity > 0
    ) : [];
  } catch {
    return [];
  }
}

function updateCount() {
  const count = readCart().reduce((sum, line) => sum + line.quantity, 0);
  const badge = document.querySelector('[data-count]');
  badge.textContent = count;
  badge.hidden = count === 0;
}

export function saveCart(lines) {
  localStorage.setItem(cartKey, JSON.stringify(lines));
  updateCount();
}

function renderPage(title, renderContent) {
  document.documentElement.lang = state.language === 'pt' ? 'pt-PT' : 'en';
  document.querySelectorAll('[data-text]').forEach(element => {
    element.textContent = t(element.dataset.text);
  });
  document.querySelectorAll('[data-label]').forEach(element => {
    element.setAttribute('aria-label', t(element.dataset.label));
  });
  document.querySelectorAll('[data-alt]').forEach(element => {
    element.alt = t(element.dataset.alt);
  });
  document.querySelectorAll('[data-product-name]').forEach(element => {
    element.textContent = productName({ id: element.dataset.productName });
  });
  document.querySelectorAll('[data-year]').forEach(element => {
    element.textContent = new Date().getFullYear();
  });
  setMeta('og:locale', state.language === 'pt' ? 'pt_PT' : 'en_GB');
  // SEO: a meta description acompanha a língua escolhida.
  document.querySelectorAll('meta[data-content]').forEach(meta => {
    meta.setAttribute('content', t(meta.dataset.content));
  });
  const switcher = document.querySelector('[data-language]');
  switcher.textContent = state.language === 'pt' ? 'PT / EN' : 'EN / PT';
  switcher.setAttribute('aria-label', t('switchLanguage'));
  document.title = `${title()} · ${t('siteName')}`;
  updateCount();
  renderContent();
}

export function initializePage(title, renderContent, onCartChange) {
  const render = () => renderPage(title, renderContent);
  document.querySelector('[data-language]').addEventListener('click', () => {
    state.language = state.language === 'pt' ? 'en' : 'pt';
    localStorage.setItem(languageKey, state.language);
    render();
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    state.language = localStorage.getItem(languageKey) === 'en' ? 'en' : 'pt';
    render();
  });
  window.addEventListener('storage', ({ key }) => {
    if (key !== cartKey) return;
    updateCount();
    onCartChange?.();
  });
  render();
  motion.then(m => m?.initHeader());
}
