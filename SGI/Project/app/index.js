import { products, state } from './variables.js';
import { initializePage, money, productImage, t } from './shared.js';

function renderFeaturedProduct() {
  const item = products[state.featuredIndex];
  const hero = document.querySelector('.hero');
  hero.querySelector('.hero-image').src = productImage(item);
  hero.querySelector('h1').textContent = item.name;
  hero.querySelector('p').textContent = t(item.id);
  hero.querySelector('.hero-copy a').href = `detailView.html?produto=${item.id}`;
  hero.querySelector('[data-slide-position]').textContent = `${state.featuredIndex + 1} / ${products.length}`;
}

function renderHome() {
  renderFeaturedProduct();
  document.querySelector('[data-catalog]').innerHTML = products.map(item => `
    <a class="product-card" href="detailView.html?produto=${item.id}">
      <img src="${productImage(item)}" alt="">
      <span class="product-caption"><strong>${item.name}</strong><span>${money(item.price)}</span></span>
    </a>
  `).join('');
}

document.querySelectorAll('[data-slide-step]').forEach(button => {
  button.addEventListener('click', () => {
    const step = Number(button.dataset.slideStep);
    state.featuredIndex = (state.featuredIndex + step + products.length) % products.length;
    renderFeaturedProduct();
  });
});
initializePage(() => t('catalog'), renderHome);
