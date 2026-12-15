// Carrossel coverflow em movimento contínuo (GSAP).
// Uma posição decimal "p" avança +1 a cada intervalo; styleFor(offset) calcula o aspeto de cada cartão
// a partir da distância contínua ao centro. O GSAP só anima "p", por isso entrada, passos automáticos,
// saltos (setas/pontos) e travagens partilham a mesma geometria.
import { gsap } from 'gsap';

const compact = matchMedia('(max-width: 42rem)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  let tween = null;
  let active = -1;
  // Roda sempre sozinho; só para quando está fora do ecrã ou com o separador escondido.
  let inView = true;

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
    if (current === active) return;
    active = current;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === active);
      // Cartões laterais: fora da ordem de tabulação e dos leitores de ecrã, mas clicáveis com o rato.
      slide.setAttribute('aria-hidden', String(i !== active));
      slide.querySelectorAll('a, button').forEach(el => { el.tabIndex = i === active ? 0 : -1; });
    });
    dots.forEach((dot, i) => {
      if (i === active) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
  }

  let wheelTimer;
  const shouldFlow = () => inView && !document.hidden;

  // Movimento contínuo: cada passo termina exatamente quando o seguinte começa.
  function flow() {
    tween?.kill();
    if (wheelTimer || !shouldFlow()) { tween = null; return; }
    tween = gsap.to(position, {
      p: Math.round(position.p) + 1,
      duration: interval / 1000,
      ease: 'sine.inOut',
      onUpdate: render,
      onComplete: flow,
    });
  }

  // Ir para um cartão pelo caminho mais curto; depois retoma o movimento contínuo.
  function goTo(target, { duration = reducedMotion ? 0.35 : 0.9 } = {}) {
    clearTimeout(wheelTimer);
    wheelTimer = undefined;
    tween?.kill();
    let delta = (target - Math.round(position.p)) % count;
    if (delta > count / 2) delta -= count;
    if (delta < -count / 2) delta += count;
    tween = gsap.to(position, {
      p: Math.round(position.p) + delta,
      duration,
      ease: 'expo.out',
      onUpdate: render,
      onComplete: flow,
    });
  }

  root.querySelector('[data-step="-1"]').addEventListener('click', () => goTo(active - 1));
  root.querySelector('[data-step="1"]').addEventListener('click', () => goTo(active + 1));
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));
  // A ligação de cada cartão cobre o cartão todo e leva ao produto (também nos laterais).
  root.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') goTo(active - 1);
    if (event.key === 'ArrowRight') goTo(active + 1);
  });
  // Cada deslocamento do trackpad move o carrossel, incluindo a inércia.
  root.addEventListener('wheel', event => {
    if (event.ctrlKey || Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
    event.preventDefault();
    tween?.kill();
    tween = null;
    clearTimeout(wheelTimer);

    const step = Math.max(1, slides[0].offsetWidth * (compact.matches ? 0.84 : 0.74));
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? step : 1;
    position.p += event.deltaX * unit / step;
    render();

    wheelTimer = setTimeout(() => {
      wheelTimer = undefined;
      flow();
    }, 120);
  }, { passive: false });

  // Fora do ecrã ou com o separador escondido, não gasta CPU.
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    if (inView && !tween?.isActive()) flow();
    else if (!inView) tween?.pause();
  }).observe(root);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) tween?.pause();
    else if (tween && tween.paused()) tween.resume();
    else flow();
  });
  compact.addEventListener('change', render);

  render();
  root.classList.add('is-ready');

  // Entrada: os cartões chegam de trás e "assentam" no coverflow; depois começa o movimento contínuo.
  function intro() {
    tween?.kill();
    position.p = -0.9;
    render();
    tween = gsap.to(position, { p: 0, duration: 1.8, ease: 'expo.out', onUpdate: render, onComplete: flow });
    return tween;
  }

  return {
    goTo,
    intro,
    start: flow,
    get index() { return active; },
  };
}
