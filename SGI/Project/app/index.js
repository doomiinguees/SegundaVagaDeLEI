import { products, colors, carouselSettings } from './variables.js';
import { initializePage, money, productImage, productName, productSrcset, t } from './shared.js';
import { createCarousel } from './carousel.js';

const carouselRoot = document.querySelector('[data-carousel]');
const slides = [...carouselRoot.querySelectorAll('[data-track] > li')];
const dots = [...carouselRoot.querySelectorAll('[data-goto]')];

createCarousel(carouselRoot, { interval: carouselSettings.interval });

function renderStructuredData() {
  const absolute = path => new URL(path, location.href).href;
  let script = document.getElementById('structured-data');
  if (!script) {
    script = Object.assign(document.createElement('script'), { type: 'application/ld+json', id: 'structured-data' });
    document.head.append(script);
  }
  script.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: t('homeHeading'),
    itemListElement: products.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        name: productName(item),
        description: t(item.id),
        image: absolute(productImage(item)),
        url: absolute(`detailView.html?produto=${item.id}`),
        brand: { '@type': 'Brand', name: 'DaGo' },
        offers: {
          '@type': 'Offer',
          price: item.price.toFixed(2),
          priceCurrency: 'EUR',
          availability: 'https://schema.org/InStock',
        },
      },
    })),
  });
}

function renderHome() {
  carouselRoot.setAttribute('aria-roledescription', t('carousel'));
  slides.forEach((slide, index) => {
    slide.setAttribute('aria-roledescription', t('slide'));
    slide.setAttribute('aria-label', `${index + 1} ${t('slideOf')} ${slides.length}`);
  });
  dots.forEach(dot => dot.setAttribute('aria-label', `${t('showSlide')} ${productName({ id: dot.dataset.name })}`));
  document.querySelectorAll('[data-price]').forEach(element => {
    const item = products.find(({ id }) => id === element.dataset.price);
    element.textContent = money(item.price);
  });

  document.querySelector('[data-catalog]').innerHTML = products.map(item => `
    <a class="product-card" href="detailView.html?produto=${item.id}" style="--slide-accent: ${colors[item.color].swatch}">
      <img src="${productImage(item, 0, 400)}" srcset="${productSrcset(item)}"
           sizes="(max-width: 25rem) 92vw, (max-width: 42rem) 46vw, 30vw"
           width="400" height="400" alt="" loading="lazy" decoding="async">
      <span class="product-caption"><strong>${productName(item)}</strong><span>${money(item.price)}</span></span>
    </a>
  `).join('');
  renderStructuredData();
}

initializePage(() => t('homeTitle'), renderHome);
