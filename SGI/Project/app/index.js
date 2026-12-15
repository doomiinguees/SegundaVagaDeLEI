import { products, colors, carouselSettings, productSlots } from './variables.js';
import {
  absoluteUrl, initializePage, money, motion, productImage, productName, productSrcset,
  setCanonical, setStructuredData, t,
} from './shared.js';

const carouselRoot = document.querySelector('[data-carousel]');
// Carrossel: só as trotinetes principais (featured). Catálogo: todas + lugares "Brevemente".
const featured = products.filter(item => item.featured);
const soonCount = Math.max(0, productSlots - products.length);

// Estrutura do carrossel (criada uma vez; os textos são preenchidos por data-text/data-product-name
// a cada mudança de língua, por isso as ligações do carrossel ao DOM nunca se perdem).
function slideMarkup(item, index) {
  const image = productImage(item);
  return `<li class="slide" role="group" style="--slide-accent: ${colors[item.color].swatch}">
    <article class="card">
      <img class="card-image" data-product="${item.id}" src="${image}" srcset="${productSrcset(item)}"
           sizes="(max-width: 42rem) 80vw, 32rem" width="800" height="800" alt=""
           fetchpriority="${index === 0 ? 'high' : 'low'}" decoding="async">
      <div class="card-head">
        <h2><a class="card-link" href="detailView.html?produto=${item.id}" data-product-name="${item.id}">${item.name}</a></h2>
        <p class="card-sub"><span data-text="from"></span> <span data-price="${item.id}"></span></p>
      </div>
      <p class="card-text"><span data-text="${item.id}"></span> <span data-text="cardHint"></span></p>
    </article>
  </li>`;
}

carouselRoot.querySelector('[data-track]').innerHTML = featured.map(slideMarkup).join('');
carouselRoot.querySelector('.dots').innerHTML = featured
  .map((item, index) => `<button class="dot" type="button" data-goto="${index}" data-name="${item.id}"></button>`).join('');

const slides = [...carouselRoot.querySelectorAll('[data-track] > li')];
const dots = [...carouselRoot.querySelectorAll('[data-goto]')];
let carousel = null;
let firstRender = true;

function renderStructuredData() {
  const home = absoluteUrl('index.html');
  setStructuredData('structured-data', {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${home}#organizacao`,
        name: t('siteName'),
        url: home,
        logo: absoluteUrl('assets/logos/dago-icone.svg'),
      },
      {
        '@type': 'WebSite',
        '@id': `${home}#site`,
        name: t('siteName'),
        url: home,
        inLanguage: document.documentElement.lang,
        publisher: { '@id': `${home}#organizacao` },
      },
      {
        '@type': 'ItemList',
        name: t('allScooters'),
        itemListElement: products.map((item, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: absoluteUrl(`detailView.html?produto=${item.id}`),
          item: {
            '@type': 'Product',
            name: productName(item),
            description: t(item.id),
            image: absoluteUrl(productImage(item)),
            url: absoluteUrl(`detailView.html?produto=${item.id}`),
            brand: { '@type': 'Brand', name: 'DaGo' },
            offers: {
              '@type': 'Offer',
              price: item.price.toFixed(2),
              priceCurrency: 'EUR',
              availability: 'https://schema.org/InStock',
            },
          },
        })),
      },
    ],
  });
}

function renderCatalog() {
  document.querySelector('[data-catalog]').innerHTML = products.map(item => `
    <a class="product-card" href="detailView.html?produto=${item.id}" style="--slide-accent: ${colors[item.color].swatch}">
      <div class="product-media">
        <img src="${productImage(item, 0, 400)}" srcset="${productSrcset(item)}"
             sizes="(max-width: 30rem) 92vw, (max-width: 48rem) 46vw, 24rem"
             width="400" height="400" alt="" loading="lazy" decoding="async">
      </div>
      <div class="product-body">
        <h3>${productName(item)}</h3>
        <p class="product-desc">${t(item.id)}</p>
        <p class="product-price"><span>${t('from')}</span> <strong>${money(item.price)}</strong></p>
      </div>
    </a>
  `).join('') + Array.from({ length: soonCount }, () => `
    <div class="product-card product-card--soon">
      <div class="product-media">
        <img src="${productImage(products[0], 0, 400)}" width="400" height="400" alt="" loading="lazy" decoding="async">
      </div>
      <div class="product-body">
        <h3>${t('newModel')}</h3>
        <p class="product-desc">${t('comingSoonText')}</p>
        <p class="product-price"><span>${t('comingSoon')}</span></p>
      </div>
    </div>
  `).join('');
}

function renderHome() {
  carouselRoot.setAttribute('aria-roledescription', t('carousel'));
  slides.forEach((slide, index) => {
    slide.setAttribute('aria-roledescription', t('slide'));
    slide.setAttribute('aria-label', `${index + 1} ${t('slideOf')} ${slides.length}`);
  });
  dots.forEach(dot => dot.setAttribute('aria-label', `${t('showSlide')} ${productName({ id: dot.dataset.name })}`));
  carouselRoot.querySelectorAll('.card-image[data-product]').forEach(image => {
    image.alt = `${productName({ id: image.dataset.product })} · ${t('side')}`;
  });
  document.querySelectorAll('[data-price]').forEach(element => {
    const item = products.find(({ id }) => id === element.dataset.price);
    element.textContent = money(item.price);
  });
  renderCatalog();
  renderStructuredData();
  if (firstRender) {
    firstRender = false;
    motion.then(m => m?.revealList('.product-card'));
  }
}

setCanonical('index.html');
initializePage(() => t('homeTitle'), renderHome);

// Entrada: o texto do hero aparece e os cartões assentam no coverflow.
motion.then(async m => {
  const reveal = () => document.documentElement.classList.remove('js-intro');
  if (!m) { reveal(); return; }
  const { createCarousel } = await import('./carousel.js');
  carousel = createCarousel(carouselRoot, { interval: carouselSettings.interval });

  const { gsap, reducedMotion } = m;
  reveal();
  const settle = 'opacity,visibility,transform';
  if (reducedMotion) {
    gsap.fromTo('.hero-intro, .carousel', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4, clearProps: settle });
    carousel.start();
    return;
  }
  gsap.timeline()
    .fromTo('.hero-intro', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: 'power2.out', clearProps: settle })
    .add(carousel.intro(), 0)
    .fromTo('.carousel-arrow, .carousel-nav', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, clearProps: 'opacity,visibility' }, 0.8);
}).catch(error => {
  console.warn('Carrossel indisponível.', error);
  document.documentElement.classList.remove('js-intro');
});
