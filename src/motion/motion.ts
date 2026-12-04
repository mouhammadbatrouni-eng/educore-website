import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { formatCount, motionMode, splitWords } from './utils';

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let ctx: gsap.Context | null = null;
let ac: AbortController | null = null;

const ONCE = { start: 'top 88%', once: true } as const;
const isRtl = () => document.documentElement.dir === 'rtl';
const delayOf = (el: HTMLElement) => Number(el.dataset.delay ?? 0);

/** Runs on every page load (including Astro view transitions). Safe to call repeatedly. */
export function initMotion(): void {
  destroyMotion();
  const mode = motionMode();
  document.documentElement.dataset.motion = mode;
  (window as Window & { __motion?: boolean }).__motion = true;
  if (mode === 'none') return;

  ac = new AbortController();
  const { signal } = ac;
  if (mode === 'full') startLenis();
  ctx = gsap.context(() => {
    splits();
    reveals();
    staggers();
    counters();
    tours();
    if (mode === 'full') {
      magnetic(signal);
      tilt(signal);
    }
  });
  spotlight(signal);
}

export function destroyMotion(): void {
  ctx?.revert();
  ctx = null;
  ac?.abort();
  ac = null;
  if (lenis) {
    gsap.ticker.remove(raf);
    lenis.destroy();
    lenis = null;
  }
}

export function scrollToTop(): void {
  if (lenis) lenis.scrollTo(0);
  else window.scrollTo({ top: 0, behavior: document.documentElement.dataset.motion === 'none' ? 'auto' : 'smooth' });
}

function raf(time: number) {
  lenis?.raf(time * 1000);
}

function startLenis() {
  lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(raf);
  gsap.ticker.lagSmoothing(0);
}

function splits() {
  gsap.utils.toArray<HTMLElement>('[data-split]').forEach((el) => {
    const words = splitWords(el);
    gsap.set(el, { autoAlpha: 1 });
    gsap.fromTo(words, { yPercent: 115 }, {
      yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.055, delay: delayOf(el),
      scrollTrigger: { trigger: el, ...ONCE },
    });
  });
}

function reveals() {
  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
    const kind = el.dataset.reveal || 'up';
    // 'start'/'end' are logical sides, so they mirror in RTL.
    const dx = kind === 'start' ? -48 : kind === 'end' ? 48 : 0;
    gsap.fromTo(el,
      { autoAlpha: 0, y: kind === 'up' ? 32 : 0, x: isRtl() ? -dx : dx, scale: kind === 'zoom' ? 0.94 : 1 },
      { autoAlpha: 1, y: 0, x: 0, scale: 1, duration: 1, ease: 'power3.out', delay: delayOf(el), scrollTrigger: { trigger: el, ...ONCE } });
  });
}

function staggers() {
  gsap.utils.toArray<HTMLElement>('[data-stagger]').forEach((el) => {
    gsap.fromTo(el.children, { autoAlpha: 0, y: 28 }, {
      autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08,
      scrollTrigger: { trigger: el, ...ONCE },
    });
  });
}

function counters() {
  gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
    const target = Number(el.dataset.count);
    const state = { v: 0 };
    el.textContent = formatCount(0);
    gsap.to(state, {
      v: target, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: el, ...ONCE },
      onUpdate: () => { el.textContent = formatCount(state.v); },
    });
  });
}

function tours() {
  document.querySelectorAll<HTMLElement>('[data-tour]').forEach((tour) => {
    const steps = [...tour.querySelectorAll<HTMLElement>('[data-tour-step]')];
    const shots = [...tour.querySelectorAll<HTMLElement>('[data-tour-shot]')];
    const activate = (i: number) => {
      steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
      shots.forEach((s, k) => s.classList.toggle('is-active', k === i));
    };
    steps.forEach((step, i) => ScrollTrigger.create({
      trigger: step, start: 'top 60%', end: 'bottom 60%',
      onToggle: (self) => { if (self.isActive) activate(i); },
    }));
  });
}

function magnetic(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
    const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.25);
      yTo((e.clientY - r.top - r.height / 2) * 0.35);
    }, { signal });
    el.addEventListener('pointerleave', () => { xTo(0); yTo(0); }, { signal });
  });
}

function tilt(signal: AbortSignal) {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    gsap.set(el, { transformPerspective: 1000 });
    const rx = gsap.quickTo(el, 'rotationX', { duration: 0.8, ease: 'power3.out' });
    const ry = gsap.quickTo(el, 'rotationY', { duration: 0.8, ease: 'power3.out' });
    const area = el.closest<HTMLElement>('[data-tilt-area]') ?? el;
    area.addEventListener('pointermove', (e) => {
      const r = area.getBoundingClientRect();
      ry(((e.clientX - r.left) / r.width - 0.5) * 10);
      rx(-((e.clientY - r.top) / r.height - 0.5) * 8);
    }, { signal });
    area.addEventListener('pointerleave', () => { rx(0); ry(0); }, { signal });
  });
}

function spotlight(signal: AbortSignal) {
  document.addEventListener('pointermove', (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>('[data-spotlight]');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { signal, passive: true });
}
