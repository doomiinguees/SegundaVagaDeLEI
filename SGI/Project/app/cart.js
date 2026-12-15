import { products, bases } from './variables.js';
import { initializePage, money, productImage, productName, readCart, saveCart, t, tint } from './shared.js';

function cartRow(line, index) {
  const item = products.find(({ id }) => id === line.id);
  return `<article class="cart-item">
    <div class="container cart-row">
      <img class="cart-image" src="${productImage(item)}" alt="" style="filter: ${tint(item, line.color)}">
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

function updateTotals(root, lines) {
  const total = lines.reduce((sum, line, index) => {
    const item = products.find(({ id }) => id === line.id);
    const subtotal = (item.price + bases[line.base]) * line.quantity;
    root.querySelector(`[data-subtotal="${index}"]`).textContent = money(subtotal);
    return sum + subtotal;
  }, 0);
  root.querySelector('[data-total]').textContent = money(total);
}

function renderCart() {
  const root = document.querySelector('[data-cart]');
  const lines = readCart();
  const heading = `<h1 class="container cart-heading">${t('cart')}</h1>`;
  if (!lines.length) {
    root.innerHTML = `${heading}<div class="container cart-empty">
      <p>${t('empty')}</p><a class="button" href="index.html">${t('browse')}</a>
    </div>`;
    return;
  }
  root.innerHTML = `${heading}<div class="cart-list">${lines.map(cartRow).join('')}</div>
    <div class="container cart-summary">
      <p>${t('total')}: <strong data-total aria-live="polite"></strong></p>
      <button class="button" type="button" data-checkout>${t('checkout')}</button>
    </div>`;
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
    updateTotals(root, lines);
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
