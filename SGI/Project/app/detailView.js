import { bases, colors, product, selection, viewerSettings, views } from './variables.js';
import { initializePage, money, prefersReducedMotion, productImage, productName, productSrcset, readCart, saveCart, t, tint } from './shared.js';
import { animate } from './vendor/anime.min.js';

const reducedMotion = prefersReducedMotion.matches;

// ---------- Vista 3D (rotação lenta + abrir/fechar com a animação do Blender) ----------
// O canvas, o botão e a dica são criados logo; o three.js e o modelo carregam em paralelo
// enquanto a imagem lateral é mostrada (carregamento rápido).
const preview = product.modelUrl ? createPreview() : null;
let detailRoot = null;

function createPreview() {
  const canvas = document.createElement('canvas');
  canvas.className = 'gallery-canvas';
  canvas.setAttribute('role', 'img');
  // O botão abrir/fechar e a dica ficam no formulário, por baixo do "Tipo de base".
  const controls = document.createElement('div');
  controls.className = 'fold-control';
  const foldButton = document.createElement('button');
  foldButton.type = 'button';
  foldButton.className = 'button button-fold';
  const hint = document.createElement('p');
  hint.className = 'fold-hint';
  hint.setAttribute('aria-hidden', 'true');
  controls.append(foldButton, hint);

  const state = { canvas, controls, foldButton, hint, viewer: null, shown: false, failed: false };
  setFoldLabel(state, 'loading3d', true);

  state.ready = import('./productScene.js').then(async ({ createScooterViewer, supportsWebGL }) => {
    if (!supportsWebGL()) throw new Error('WebGL não suportado');
    const viewer = createScooterViewer(canvas, {
      autoRotateSpeed: viewerSettings.autoRotateSpeed,
      foldSpeed: viewerSettings.foldSpeed,
      reducedMotion,
      onFoldChange: folded => {
        if (state.viewer) setFoldLabel(state, folded ? 'unfold' : 'fold', false);
      },
    });
    await viewer.show(product.modelUrl);
    state.viewer = viewer;
    setFoldLabel(state, 'fold', false);
    return viewer;
  }).catch(error => {
    console.warn('Pré-visualização 3D indisponível; ficam as imagens.', error);
    state.failed = true;
    canvas.remove();
    controls.remove();
    return null;
  });

  foldButton.addEventListener('click', () => {
    if (!state.viewer) return;
    // Se o cliente estiver a ver uma imagem, volta à vista 3D para ver a animação.
    if (selection.view !== 0 && detailRoot) {
      selection.view = 0;
      updateDetail(detailRoot);
    }
    state.viewer.toggleFold();
  });
  return state;
}

function setFoldLabel(state, key, disabled) {
  state.foldButton.dataset.text = key;
  state.foldButton.textContent = t(key);
  state.foldButton.disabled = disabled;
}

function placeFoldControl(root) {
  if (!preview || preview.failed) return;
  const { controls, foldButton, hint } = preview;
  foldButton.textContent = t(foldButton.dataset.text);
  hint.textContent = t('dragHint');
  root.querySelector('[data-fold-slot]').append(controls);
}

function show3D(root, image) {
  const stage = root.querySelector('.gallery-stage');
  const { canvas } = preview;
  stage.classList.add('is-3d-view');
  canvas.setAttribute('aria-label', t('model3d').replace('{name}', productName(product)));
  if (canvas.parentElement !== stage) stage.append(canvas);

  preview.ready.then(viewer => {
    if (!viewer || !canvas.isConnected || selection.view !== 0) return;
    // Elementos que mudam de cor no 3D: materiais de destaque (ciano/lima/laranja).
    viewer.setAccent(selection.color === product.color ? null : colors[selection.color].swatch);
    if (preview.shown) {
      image.hidden = true;
      canvas.style.opacity = 1;
      return;
    }
    preview.shown = true;
    // Passagem suave da imagem lateral para o modelo 3D.
    animate(canvas, { opacity: { from: 0, to: 1 }, duration: reducedMotion ? 0 : 600, ease: 'outQuad' });
    animate(image, {
      opacity: 0, duration: reducedMotion ? 0 : 600, ease: 'outQuad',
      onComplete: () => { image.hidden = true; image.style.opacity = ''; },
    });
  });
}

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
  const stage = root.querySelector('.gallery-stage');
  const imageIndex = Math.max(0, selection.view - 1);
  const changed = image.dataset.view !== String(imageIndex);
  image.src = productImage(product, imageIndex);
  image.srcset = productSrcset(product, imageIndex);
  image.alt = `${productName(product)} · ${t(views[imageIndex].id)}`;
  image.dataset.view = imageIndex;

  if (selection.view === 0 && preview && !preview.failed) {
    show3D(root, image);
  } else {
    stage.classList.remove('is-3d-view');
    root.querySelector('.gallery-canvas')?.remove();
    image.hidden = false;
    if (changed && !reducedMotion) animate(image, { opacity: { from: 0.2, to: 1 }, duration: 350, ease: 'outQuad' });
  }
  root.querySelectorAll('.gallery img').forEach(picture => {
    picture.style.filter = tint(product, selection.color);
  });
  root.querySelectorAll('[data-view]').forEach(button => {
    button.setAttribute('aria-pressed', Number(button.dataset.view) === selection.view);
  });
  root.querySelector('.detail-price').textContent = money(product.price + bases[selection.base]);
  // A cor escolhida também passa a ser a cor de destaque da interface (ex.: botão abrir/fechar).
  document.documentElement.style.setProperty('--accent', colors[selection.color].swatch);
}

function renderDetail() {
  const root = document.querySelector('[data-detail]');
  detailRoot = root;
  const description = document.querySelector('meta[name="description"]');
  description?.setAttribute('content', `${productName(product)}: ${t(product.id)} ${t('from')} ${money(product.price)}.`);
  root.innerHTML = `
    <div class="gallery">
      <div class="gallery-stage"><img class="gallery-main" width="800" height="800" sizes="(max-width: 42rem) 92vw, 45vw" alt="" fetchpriority="high"></div>
      <div class="thumbnails">
        <button class="thumbnail" type="button" data-view="0" aria-label="${t('modelView')}">3D</button>
        ${views.map((view, index) => `<button class="thumbnail" type="button" data-view="${index + 1}" aria-label="${t(view.id)}">
          <img src="${productImage(product, index, 400)}" width="400" height="400" alt="" loading="lazy" decoding="async">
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
      <div data-fold-slot></div>
      <div class="detail-actions">
        <button class="button" type="submit">${t('add')}</button>
        <p class="status" role="status"></p>
      </div>
    </form>`;

  placeFoldControl(root);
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
