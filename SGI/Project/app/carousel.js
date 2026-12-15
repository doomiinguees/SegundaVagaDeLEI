
import { animate } from './vendor/anime.min.js';

const compact = matchMedia('(max-width: 42rem)');
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Aspeto de um cartão a partir da distância (decimal) ao centro: 0 = centro, ±1 = lados, ±1.5 = escondido atrás.
function styleFor(offset) {
  const distance = Math.abs(offset);
  const near = Math.min(distance, 1);          // 0 → 1 entre o centro e o lado
  const far = clamp(distance - 1, 0, 0.5) * 2; // 0 → 1 entre o lado e a passagem por trás
  const shift = compact.matches ? 84 : 74;     // % da largura do cartão
  return {
    transform: `translateX(${offset * shift}%) translateZ(${-260 * near - 160 * far}px) `
      + `rotateY(${-26 * clamp(offset, -1, 1) - 6 * far * Math.sign(offset)}deg) scale(${1 - 0.14 * near - 0.11 * far})`,
    opacity: (1 - 0.25 * near) * (1 - far), // chega a 0 quando o cartão muda de lado (invisível)
    filter: `blur(${3 * near + 3 * far}px)`,
    zIndex: String(Math.round(100 - distance * 40)),
  };
}

export function createCarousel(root, { interval = 3000 } = {}) {
  const track = root.querySelector('[data-track]');
  const slides = [...track.children];
  const count = slides.length;
  const dots = [...root.querySelectorAll('[data-goto]')];
  const position = { p: 0 };
  let animation = null;
  let active = -1;

  // Distância circular (decimal) do cartão i ao centro.
  function offsetOf(i) {
    let d = (i - position.p) % count;
    if (d > count / 2) d -= count;
    if (d <= -count / 2) d += count;
    return d;
  }

  function render() {
    slides.forEach((slide, i) => {
      const style = styleFor(offsetOf(i));
      slide.style.transform = style.transform;
      slide.style.opacity = style.opacity;
      slide.style.filter = style.filter;
      slide.style.zIndex = style.zIndex;
    });
    const current = ((Math.round(position.p) % count) + count) % count;
    if (current !== active) {
      active = current;
      slides.forEach((slide, i) => {
        slide.classList.toggle('is-active', i === active);
        slide.setAttribute('aria-hidden', String(i !== active));
        slide.querySelectorAll('a, button').forEach(el => { el.tabIndex = i === active ? 0 : -1; });
      });
      dots.forEach((dot, i) => {
        if (i === active) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }
  }

  // Movimento contínuo: cada passo termina exatamente quando o seguinte começa.
  function flow() {
    animation = animate(position, {
      p: Math.round(position.p) + 1,
      duration: interval,
      ease: 'inOutSine',
      onUpdate: render,
      onComplete: flow,
    });
  }

  // Ir para um cartão (setas, pontos, clique num cartão lateral): desliza pelo caminho mais curto
  // e depois retoma o movimento contínuo.
  function goTo(target) {
    animation?.pause();
    let delta = (target - Math.round(position.p)) % count;
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    animation = animate(position, {
      p: Math.round(position.p) + delta,
      duration: 900,
      ease: 'outCubic',
      onUpdate: render,
      onComplete: flow,
    });
  }

  root.querySelector('[data-step="-1"]').addEventListener('click', () => goTo(active - 1));
  root.querySelector('[data-step="1"]').addEventListener('click', () => goTo(active + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));
  slides.forEach((slide, i) => slide.addEventListener('click', event => {
    if (i === active) return;
    event.preventDefault();
    goTo(i);
  }));
  root.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') goTo(active - 1);
    if (event.key === 'ArrowRight') goTo(active + 1);
  });
  compact.addEventListener('change', render);

  render();
  root.classList.add('is-ready');
  flow(); // começa logo que a página carrega
  return { goTo, get index() { return active; } };
}
