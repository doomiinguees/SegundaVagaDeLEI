import { products, bases } from './variables.js';
import { initializePage, money, motion, productImage, productName, readCart, saveCart, t, tint } from './shared.js';

function cartRow(line, index) {
  const item = products.find(({ id }) => id === line.id);
  return `<article class="cart-item">
    <div class="cart-row">
      <img class="cart-image" src="${productImage(item, 0, 400)}" width="400" height="400" alt="" style="filter: ${tint(item, line.color)}">
      <div class="cart-product">
        <h2><a href="detailView.html?produto=${item.id}">${productName(item)}</a></h2>
        <p>${t('color')}: ${t(line.color)}</p>
        <p>${t('base')}: ${t(line.base)}</p>
        <button class="remove" type="button" data-remove="${index}" aria-label="${t('remove')} ${productName(item)}">${t('remove')}</button>
      </div>
      <label>${t('quantity')}
        <input type="number" min="1" step="1" value="${line.quantity}" data-quantity="${index}" aria-label="${t('quantity')} · ${productName(item)}">
      </label>
      <p class="line-price"><span>${t('subtotal')}</span><strong data-subtotal="${index}"></strong></p>
    </div>
  </article>`;
}

function updateTotals(root, lines, animateTotal = false) {
  const total = lines.reduce((sum, line, index) => {
    const item = products.find(({ id }) => id === line.id);
    const subtotal = (item.price + bases[line.base]) * line.quantity;
    root.querySelector(`[data-subtotal="${index}"]`).textContent = money(subtotal);
    return sum + subtotal;
  }, 0);
  const totalElement = root.querySelector('[data-total]');
  totalElement.textContent = money(total);
  if (animateTotal) motion.then(m => m?.flash(totalElement));
}

function renderCart() {
  const root = document.querySelector('[data-cart]');
  const lines = readCart();
  const heading = `<h1 class="cart-heading">${t('cart')}</h1>`;
  if (!lines.length) {
    root.innerHTML = `<div class="container">${heading}<div class="cart-empty">
      <p>${t('empty')}</p><a class="button button-primary" href="index.html#catalogo">${t('browse')}</a>
    </div></div>`;
    return;
  }
  root.innerHTML = `<div class="container">${heading}<div class="cart-layout">
    <div class="cart-list">${lines.map(cartRow).join('')}</div>
    <aside class="cart-summary" aria-labelledby="summary-title">
      <h2 id="summary-title">${t('summary')}</h2>
      <p class="summary-total"><span>${t('total')}</span> <strong data-total aria-live="polite"></strong></p>
      <button class="button button-primary" type="button" data-checkout>${t('checkout')}</button>
      <a class="button button-ghost" href="index.html#catalogo">${t('continueShopping')}</a>
    </aside>
  </div></div>`;
  updateTotals(root, lines);
  root.querySelector('.cart-list').addEventListener('change', ({ target }) => {
    const line = lines[Number(target.dataset.quantity)];
    if (!line) return;
    const quantity = target.valueAsNumber;
    if (!Number.isSafeInteger(quantity) || quantity < 1) {
      target.value = line.quantity;
      return;
    }
    line.quantity = quantity;
    saveCart(lines);
    updateTotals(root, lines, true);
  });
  root.querySelector('.cart-list').addEventListener('click', ({ target }) => {
    const button = target.closest('[data-remove]');
    if (!button) return;
    const index = Number(button.dataset.remove);
    lines.splice(index, 1);
    saveCart(lines);
    renderCart();
    const remaining = root.querySelectorAll('[data-remove]');
    (remaining[index] ?? remaining[remaining.length - 1] ?? root.querySelector('.cart-empty a')).focus();
  });
  root.querySelector('[data-checkout]').addEventListener('click', () => {
    saveCart([]);
    renderCart();
    root.querySelector('.cart-empty a').focus();
  });
}

initializePage(() => t('cart'), renderCart, renderCart);
