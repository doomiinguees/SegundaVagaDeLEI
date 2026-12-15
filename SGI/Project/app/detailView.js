import { bases, colors, product, selection, views } from './variables.js';
import { initializePage, money, productImage, productName, readCart, saveCart, t, tint } from './shared.js';

const modelPreview = product.modelUrl
  ? import('./productScene.js').then(({ createProductScene }) => {
    const canvas = document.createElement('canvas');
    canvas.className = 'gallery-canvas';
    canvas.setAttribute('role', 'img');
    return createProductScene(canvas, product.modelUrl);
  }).catch(error => {
    console.warn('Could not load the 3D product preview.', error);
    return null;
  })
  : null;

function radioOption(group, id, label, swatch) {
  const content = swatch
    ? `<span class="swatch" style="--swatch: ${swatch}" aria-hidden="true"></span>`
    : `<span>${label}</span>`;
  return `<label class="option" title="${label}">
    <input type="radio" name="${group}" value="${id}" aria-label="${label}" ${selection[group] === id ? 'checked' : ''}>
    ${content}
  </label>`;
}

function updateDetail(root) {
  const image = root.querySelector('.gallery-main');
  const imageIndex = Math.max(0, selection.view - 1);
  image.src = productImage(product, imageIndex);
  image.alt = `${productName(product)} · ${t(views[imageIndex].id)}`;

  if (selection.view === 0 && modelPreview) {
    const stage = root.querySelector('.gallery-stage');
    modelPreview.then(canvas => {
      if (!canvas || !stage.isConnected || selection.view !== 0) return;
      image.hidden = true;
      canvas.setAttribute('aria-label', `${productName(product)} · ${t('modelView')}`);
      if (canvas.parentElement !== stage) stage.append(canvas);
    });
  } else {
    root.querySelector('canvas')?.remove();
  }
  image.hidden = Boolean(root.querySelector('canvas'));
  root.querySelectorAll('.gallery img').forEach(picture => {
    picture.style.filter = tint(product, selection.color);
  });
  root.querySelectorAll('[data-view]').forEach(button => {
    button.setAttribute('aria-pressed', Number(button.dataset.view) === selection.view);
  });
  root.querySelector('.detail-price').textContent = money(product.price + bases[selection.base]);
}

function renderDetail() {
  const root = document.querySelector('[data-detail]');
  root.innerHTML = `
    <div class="gallery">
      <div class="gallery-stage"><img class="gallery-main" alt=""></div>
      <div class="thumbnails">
        <button class="thumbnail" type="button" data-view="0" aria-label="${t('modelView')}">3D</button>
        ${views.map((view, index) => `<button class="thumbnail" type="button" data-view="${index + 1}" aria-label="${t(view.id)}">
          <img src="${productImage(product, index)}" alt="">
        </button>`).join('')}
      </div>
    </div>
    <form class="detail-form">
      <div><h1>${productName(product)}</h1><p class="detail-price" aria-live="polite"></p></div>
      <fieldset><legend>${t('color')}</legend><div class="options">
        ${Object.entries(colors).map(([id, color]) => radioOption('color', id, t(id), color.swatch)).join('')}
      </div></fieldset>
      <fieldset><legend>${t('base')}</legend><div class="options">
        ${Object.keys(bases).map(id => radioOption('base', id, t(id))).join('')}
      </div></fieldset>
      <div class="detail-actions">
        <button class="button" type="submit">${t('add')}</button>
        <p class="status" role="status"></p>
      </div>
    </form>`;

  updateDetail(root);
  root.querySelector('.thumbnails').addEventListener('click', event => {
    const button = event.target.closest('[data-view]');
    if (!button) return;
    selection.view = Number(button.dataset.view);
    updateDetail(root);
  });
  const form = root.querySelector('form');
  const status = root.querySelector('.status');
  form.addEventListener('change', ({ target }) => {
    selection[target.name] = target.value;
    status.textContent = '';
    updateDetail(root);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const lines = readCart();
    const { color, base } = selection;
    const existing = lines.find(line => line.id === product.id && line.color === color && line.base === base);
    if (existing) {
      existing.quantity += 1;
    } else {
      lines.push({ id: product.id, color, base, quantity: 1 });
    }
    saveCart(lines);
    status.textContent = t('added');
  });
}

initializePage(() => productName(product), renderDetail);
