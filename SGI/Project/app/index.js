import { products, state } from './variables.js';
import { initializePage, money, productImage, productName, t } from './shared.js';

const featuredSlides = document.querySelector('[data-featured-slides]');
const slideAnnouncement = document.querySelector('[data-slide-announcement]');

function updateActiveSlide(index) {
  state.featuredIndex = index;
  for (const [slideIndex, slide] of Array.from(featuredSlides.children).entries()) {
    slide.inert = slideIndex !== index;
  }
  slideAnnouncement.textContent = productName(products[index]);
}

function renderHome() {
  featuredSlides.innerHTML = products.map(item => {
    const name = productName(item);
    const detailsUrl = `detailView.html?produto=${item.id}`;
    return `
      <div class="hero-slide">
        <div class="container hero-layout">
          <a class="hero-image-link" href="${detailsUrl}" draggable="false">
            <img class="hero-image" src="${productImage(item)}" alt="${name}" draggable="false">
          </a>
          <div class="hero-copy">
            <h1><a href="${detailsUrl}">${name}</a></h1>
            <p>${t(item.id)}</p>
            <a class="button" href="${detailsUrl}">${t('seeMore')}</a>
          </div>
        </div>
      </div>
    `;
  }).join('');
  featuredSlides.scrollTo({ left: state.featuredIndex * featuredSlides.clientWidth, behavior: 'instant' });
  updateActiveSlide(state.featuredIndex);

  document.querySelector('[data-catalog]').innerHTML = products.map(item => `
    <a class="product-card" href="detailView.html?produto=${item.id}">
      <img src="${productImage(item)}" alt="">
      <span class="product-caption"><strong>${productName(item)}</strong><span>${money(item.price)}</span></span>
    </a>
  `).join('');
}

featuredSlides.addEventListener('scroll', () => {
  const index = Math.round(featuredSlides.scrollLeft / featuredSlides.clientWidth);
  if (products[index] && index !== state.featuredIndex) updateActiveSlide(index);
}, { passive: true });

document.querySelectorAll('[data-slide-step]').forEach(button => {
  button.hidden = false;
  button.addEventListener('click', () => {
    const step = Number(button.dataset.slideStep);
    const index = (state.featuredIndex + step + products.length) % products.length;
    featuredSlides.scrollTo({ left: index * featuredSlides.clientWidth });
  });
});
initializePage(() => t('catalog'), renderHome);
