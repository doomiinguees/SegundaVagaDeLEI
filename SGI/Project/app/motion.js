// Movimento do site (GSAP + ScrollTrigger).
// Carregado com import() a partir de shared.js: se o CDN falhar, o site funciona na mesma, só sem animação.
// Regras: saídas mais rápidas do que entradas, ease exponencial ("expo.out") e, com
// "reduzir movimento" ativo, nada se desloca no ecrã (só mudanças de opacidade curtas).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
gsap.defaults({ ease: 'expo.out', duration: 0.6 });

export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export { gsap, ScrollTrigger };

// Cabeçalho fixo: ganha fundo translúcido e sombra quando a página desliza.
export function initHeader() {
  const header = document.querySelector('[data-header]');
  if (!header) return;
  ScrollTrigger.create({
    start: 8,
    end: 'max',
    onToggle: self => header.classList.toggle('is-scrolled', self.isActive),
  });
}

// Lista que entra no ecrã: os itens aparecem em sequência curta (uma vez só).
export function revealList(targets, { y = 28 } = {}) {
  const items = gsap.utils.toArray(targets);
  if (!items.length || reducedMotion) return;
  gsap.set(items, { autoAlpha: 0, y });
  ScrollTrigger.batch(items, {
    start: 'top 90%',
    once: true,
    onEnter: batch => gsap.to(batch, {
      autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, overwrite: true, clearProps: 'opacity,visibility,transform',
    }),
  });
}

// Entrada de um grupo de blocos já visíveis no ecrã (ex.: formulário do produto).
export function enterSequence(targets, { y = 18, delay = 0 } = {}) {
  const items = gsap.utils.toArray(targets);
  if (!items.length) return null;
  if (reducedMotion) {
    return gsap.fromTo(items, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, delay, clearProps: 'opacity,visibility' });
  }
  return gsap.fromTo(items, { autoAlpha: 0, y }, {
    autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.06, delay, clearProps: 'opacity,visibility,transform',
  });
}

// Contador do carrinho: pequeno "pop" quando se adiciona uma trotinete.
export function bumpCart() {
  const badge = document.querySelector('[data-count]');
  if (!badge || badge.hidden) return;
  if (reducedMotion) {
    gsap.fromTo(badge, { opacity: 0.4 }, { opacity: 1, duration: 0.3 });
    return;
  }
  gsap.fromTo(badge, { scale: 1.6 }, { scale: 1, duration: 0.6, ease: 'expo.out' });
}

// Valor que muda (preço, total): sobe ligeiramente e assenta.
export function flash(element) {
  if (!element) return;
  if (reducedMotion) {
    gsap.fromTo(element, { opacity: 0.5 }, { opacity: 1, duration: 0.25 });
    return;
  }
  gsap.fromTo(element, { y: 6, opacity: 0.35 }, { y: 0, opacity: 1, duration: 0.45, clearProps: 'transform' });
}

// Troca de imagem na galeria: entra a crescer ligeiramente até assentar.
// (Não mexe em "filter": as imagens usam hue-rotate para mostrar a cor escolhida.)
export function swapIn(element) {
  if (!element) return;
  if (reducedMotion) {
    gsap.fromTo(element, { opacity: 0.3 }, { opacity: 1, duration: 0.25 });
    return;
  }
  gsap.fromTo(element,
    { opacity: 0, scale: 0.96 },
    { opacity: 1, scale: 1, duration: 0.55, clearProps: 'transform' });
}

// Passagem da imagem lateral para o modelo 3D (o modelo "revela-se" sobre a fotografia).
export function crossfade(incoming, outgoing, onDone) {
  const duration = reducedMotion ? 0.2 : 0.8;
  gsap.fromTo(incoming, { opacity: 0, scale: reducedMotion ? 1 : 0.96 }, { opacity: 1, scale: 1, duration, clearProps: 'transform' });
  gsap.to(outgoing, { opacity: 0, duration: duration * 0.6, ease: 'power2.out', onComplete: onDone });
}
