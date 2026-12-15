// Zoom do palco da página de detalhe (modelo 3D e imagens).
// - Lupa (+ / −) que aparece quando o rato está sobre o palco (sempre visível em ecrãs tácteis).
// - Roda do rato e touchpad: só fazem zoom com o ponteiro sobre o palco; fora dele a página desliza normalmente.
//   Touchpad: deslizar dois dedos na vertical ou fazer pinça (o browser envia "wheel" com ctrlKey) faz zoom;
//   deslizar na horizontal move a vista ampliada para os lados.
// - Imagens ampliadas: arrastar move a vista. Modelo 3D: arrastar continua a rodar a trotinete.
// O zoom fica ancorado no ponto debaixo do ponteiro (o que está sob o rato não foge ao ampliar).

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
const BUTTON_STEP = 1.6;

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function createStageZoom(stage, { image, getViewer, getGsap = () => null, labels }) {
  // level = ampliação; (cx, cy) = ponto do conteúdo (0–1) que está no centro do palco.
  const state = { level: 1, cx: 0.5, cy: 0.5 };
  let tween = null;

  const controls = document.createElement('div');
  controls.className = 'zoom-controls';
  controls.setAttribute('role', 'group');
  controls.innerHTML = `
    <button class="zoom-button" type="button" data-zoom="in">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20M10.5 7.5v6M7.5 10.5h6"/></svg>
    </button>
    <button class="zoom-button" type="button" data-zoom="out">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 20 20M7.5 10.5h6"/></svg>
    </button>
    <button class="zoom-level" type="button" data-zoom="reset">100%</button>`;
  stage.append(controls);
  const zoomIn = controls.querySelector('[data-zoom="in"]');
  const zoomOut = controls.querySelector('[data-zoom="out"]');
  const level = controls.querySelector('[data-zoom="reset"]');

  function setLabels(next) {
    controls.setAttribute('aria-label', next.zoom);
    zoomIn.setAttribute('aria-label', next.zoomIn);
    zoomOut.setAttribute('aria-label', next.zoomOut);
    level.setAttribute('aria-label', `${next.zoomReset} (${Math.round(state.level * 100)}%)`);
    zoomIn.title = next.zoomIn;
    zoomOut.title = next.zoomOut;
    level.title = next.zoomReset;
  }
  let currentLabels = labels;
  setLabels(labels);

  // Mantém a janela ampliada dentro do conteúdo (não deixa ver "para fora" da imagem).
  function clampCenter() {
    const half = 0.5 / state.level;
    state.cx = clamp(state.cx, half, 1 - half);
    state.cy = clamp(state.cy, half, 1 - half);
  }

  function apply() {
    clampCenter();
    const { level: z, cx, cy } = state;
    const zoomed = z > 1.001;
    // Com transform-origin 0 0, o ponto (cx, cy) da imagem fica no centro do palco.
    image.style.transformOrigin = '0 0';
    image.style.transform = zoomed
      ? `translate(${(0.5 - cx * z) * 100}%, ${(0.5 - cy * z) * 100}%) scale(${z})`
      : '';
    getViewer()?.setView(z, cx, cy);
    stage.classList.toggle('is-zoomed', zoomed);
    zoomIn.disabled = z >= MAX_ZOOM - 0.001;
    zoomOut.disabled = !zoomed;
    level.textContent = `${Math.round(z * 100)}%`;
    level.hidden = !zoomed;
    level.setAttribute('aria-label', `${currentLabels.zoomReset} (${Math.round(z * 100)}%)`);
  }

  // Zoom para "next", mantendo fixo o ponto do palco (px, py) (0–1; por omissão o centro).
  function zoomTo(next, px = 0.5, py = 0.5, { animate = false } = {}) {
    next = clamp(next, MIN_ZOOM, MAX_ZOOM);
    // Ponto do conteúdo que está debaixo de (px, py) antes do zoom…
    const u = state.cx + (px - 0.5) / state.level;
    const v = state.cy + (py - 0.5) / state.level;
    // …continua debaixo de (px, py) depois do zoom.
    const target = { level: next, cx: u - (px - 0.5) / next, cy: v - (py - 0.5) / next };
    tween?.kill();
    const gsap = getGsap();
    if (animate && gsap) {
      tween = gsap.to(state, { ...target, duration: 0.35, ease: 'power3.out', onUpdate: apply });
    } else {
      Object.assign(state, target);
      apply();
    }
  }

  function reset({ animate = false } = {}) {
    zoomTo(1, 0.5, 0.5, { animate });
  }

  function pointIn(event) {
    const rect = stage.getBoundingClientRect();
    return [(event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height];
  }

  // Roda do rato / touchpad: só aqui dentro (passive: false para impedir o scroll da página).
  stage.addEventListener('wheel', event => {
    if (event.target.closest('.zoom-controls')) return;
    event.preventDefault();
    tween?.kill();
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
    const dy = event.deltaY * unit;
    const dx = event.deltaX * unit;
    // Pinça no touchpad chega com ctrlKey e valores pequenos: precisa de mais sensibilidade.
    const sensitivity = event.ctrlKey ? 0.012 : 0.0016;
    const [px, py] = pointIn(event);
    if (dy) zoomTo(state.level * Math.exp(-dy * sensitivity), px, py);
    // Deslizar na horizontal (touchpad) move a vista ampliada.
    if (dx && !event.ctrlKey && state.level > 1.001) {
      state.cx += dx / (stage.clientWidth * state.level);
      apply();
    }
  }, { passive: false });

  // Safari no Mac: a pinça do touchpad chega como "gesture*" em vez de wheel+ctrlKey.
  let gestureStart = 1;
  stage.addEventListener('gesturestart', event => { event.preventDefault(); gestureStart = state.level; });
  stage.addEventListener('gesturechange', event => {
    event.preventDefault();
    const [px, py] = pointIn(event);
    zoomTo(gestureStart * event.scale, px, py);
  });

  // Imagens ampliadas: arrastar move a vista (no 3D, arrastar roda o modelo).
  let drag = null;
  stage.addEventListener('pointerdown', event => {
    if (state.level <= 1.001 || stage.classList.contains('is-3d-view')) return;
    if (event.target.closest('.zoom-controls')) return;
    drag = { x: event.clientX, y: event.clientY, cx: state.cx, cy: state.cy, id: event.pointerId };
    stage.setPointerCapture(event.pointerId);
    stage.classList.add('is-panning');
  });
  stage.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    state.cx = drag.cx - (event.clientX - drag.x) / (stage.clientWidth * state.level);
    state.cy = drag.cy - (event.clientY - drag.y) / (stage.clientHeight * state.level);
    apply();
  });
  const endDrag = () => { drag = null; stage.classList.remove('is-panning'); };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  // Duplo clique numa imagem: amplia ali; com zoom, volta ao normal.
  stage.addEventListener('dblclick', event => {
    if (stage.classList.contains('is-3d-view') || event.target.closest('.zoom-controls')) return;
    if (state.level > 1.001) reset({ animate: true });
    else zoomTo(2.5, ...pointIn(event), { animate: true });
  });

  zoomIn.addEventListener('click', () => zoomTo(state.level * BUTTON_STEP, 0.5, 0.5, { animate: true }));
  zoomOut.addEventListener('click', () => zoomTo(state.level / BUTTON_STEP, 0.5, 0.5, { animate: true }));
  level.addEventListener('click', () => reset({ animate: true }));
  // Teclado (com o foco no palco ou na lupa): + e − ampliam/reduzem, 0 repõe.
  stage.addEventListener('keydown', event => {
    if (event.key === '+' || event.key === '=') zoomTo(state.level * BUTTON_STEP, 0.5, 0.5, { animate: true });
    else if (event.key === '-') zoomTo(state.level / BUTTON_STEP, 0.5, 0.5, { animate: true });
    else if (event.key === '0') reset({ animate: true });
  });

  apply();
  return {
    reset,
    apply,
    setLabels: next => { currentLabels = next; setLabels(next); },
    get level() { return state.level; },
  };
}
