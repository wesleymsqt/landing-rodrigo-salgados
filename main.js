/* =========================================================
   Rodrigo Salgados · orquestração da página
   Three.js (cena) + GSAP/ScrollTrigger (timelines) + Lenis (scroll)
   ========================================================= */
import { createSalgadoScene } from './scene.js';

/* ---------- Configuração (troque aqui) ----------
   Contatos confirmados no site de pedidos e no Instagram (dez/2026).
   Nunca coloque um contato que não foi confirmado pelo cliente. */
const CONFIG = {
  business: 'Rodrigo Salgados',
  // Site de pedidos: destino de todos os botões "Fazer pedido"
  orderUrl: 'https://rodrigo-salgados.netlify.app/',
  // WhatsApp com DDI + DDD, só dígitos (o mesmo número que recebe os pedidos no site)
  whatsapp: '5588992342640',
  whatsappLabel: '(88) 99234-2640',
  instagram: 'https://www.instagram.com/rodrigosalgados_/',
  // Pendente: endereço de retirada e cidade/bairros atendidos (deixe vazio até confirmar)
  address: '',
  // Foto real em assets/fotos/salgados.jpg. Enquanto false, aparece o selo da marca.
  photos: false,
  // true mostra o aviso de depoimentos ilustrativos. Troque por avaliações reais e ponha false.
  demo: true,
};

const { gsap, ScrollTrigger, Lenis } = window;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile = window.matchMedia('(max-width: 768px)').matches;
const lowPower = (navigator.hardwareConcurrency || 8) <= 4;

const cleanups = [];
const on = (target, type, fn, opts) => {
  target.addEventListener(type, fn, opts);
  cleanups.push(() => target.removeEventListener(type, fn, opts));
};

/* ---------- Conteúdo vindo do CONFIG ---------- */
document.documentElement.classList.toggle('is-demo', CONFIG.demo);
document.getElementById('year').textContent = new Date().getFullYear();

const hasWhats = /^\d{12,13}$/.test(CONFIG.whatsapp);
const waLink = (text) => `https://wa.me/${CONFIG.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

document.querySelectorAll('[data-order]').forEach((a) => { a.href = CONFIG.orderUrl; });
document.querySelectorAll('[data-ig]').forEach((a) => {
  if (CONFIG.instagram) a.href = CONFIG.instagram;
  else a.closest('p, a')?.remove();
});
document.querySelectorAll('[data-wa], [data-wa-text]').forEach((a) => {
  if (hasWhats) a.href = waLink('Olá! Vim pelo site e quero fazer uma encomenda de salgados.');
  else if (a.matches('.wa-float')) { a.href = CONFIG.orderUrl; a.setAttribute('aria-label', 'Fazer pedido'); }
  else (a.closest('p') || a).remove();
});
document.querySelectorAll('[data-cfg]').forEach((el) => {
  const val = CONFIG[el.dataset.cfg];
  if (val) el.textContent = val;
});
document.querySelectorAll('[data-cfg-line]').forEach((el) => {
  const val = CONFIG[el.dataset.cfgLine];
  el.textContent = val ? `Retirada: ${val}` : '';
});

if (CONFIG.photos) {
  document.querySelectorAll('[data-photo]').forEach((box) => {
    const img = new Image();
    img.className = 'why__img';
    img.decoding = 'async';
    img.loading = 'lazy';
    img.alt = box.dataset.alt || '';
    img.onload = () => box.querySelector('.why__art')?.remove();
    img.onerror = () => img.remove();
    img.src = box.dataset.photo;
    box.prepend(img);
  });
}

/* ---------- Header e botão flutuante ---------- */
const header = document.querySelector('.site-header');
const waFloat = document.querySelector('.wa-float');
const hero = document.getElementById('hero');
const onScrollUi = () => {
  const y = window.scrollY;
  header.classList.toggle('is-scrolled', y > 40);
  waFloat.classList.toggle('is-hidden', y < window.innerHeight * 0.6);
};
onScrollUi();
on(window, 'scroll', onScrollUi, { passive: true });

/* ---------- Cena 3D ---------- */
const canvas = document.getElementById('scene');
let scene = null;
try {
  scene = createSalgadoScene(canvas, { mobile: isMobile, lowPower, reducedMotion });
} catch (err) {
  console.warn('WebGL indisponível, usando o selo estático.', err);
  document.documentElement.classList.add('no-webgl');
  canvas.remove();
}

const countEl = document.querySelector('[data-count]');
const countLabel = document.querySelector('[data-count-label]');
const counter = document.querySelector('.counter');
let shown = -1;
const updateCounter = () => {
  const n = scene ? scene.landed : 100;
  if (n === shown) return;
  shown = n;
  countEl.textContent = n;
  const full = n >= 100;
  counter.classList.toggle('is-full', full);
  countLabel.textContent = full ? 'é um cento' : 'salgados na caixa';
};
updateCounter();

/* ---------- Sem bibliotecas de animação: página estática e funcional ---------- */
if (!gsap || !ScrollTrigger) {
  console.warn('GSAP não carregou; animações desativadas.');
  document.documentElement.classList.add('no-gsap');
} else {
  init();
}

function init() {
  gsap.registerPlugin(ScrollTrigger);

  /* Lenis + ScrollTrigger num ticker só */
  let lenis = null;
  if (!reducedMotion && Lenis) {
    lenis = new Lenis({ lerp: 0.11, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.lagSmoothing(0);
    // links âncora com o Lenis
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      on(a, 'click', (e) => {
        const id = a.getAttribute('href');
        if (id.length < 2) return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis.scrollTo(el, { offset: id === '#topo' ? 0 : -70 });
        if (id !== '#topo') el.setAttribute('tabindex', '-1');
        el.focus({ preventScroll: true });
      });
    });
  }

  /* Render: ativo só com o hero visível e a aba aberta */
  let heroVisible = true;
  let pageVisible = !document.hidden;
  const io = new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; }, { rootMargin: '100px' });
  io.observe(hero);
  cleanups.push(() => io.disconnect());
  on(document, 'visibilitychange', () => { pageVisible = !document.hidden; });

  const tick = (time, deltaMs) => {
    if (lenis) lenis.raf(time * 1000);
    if (scene && heroVisible && pageVisible && !reducedMotion) {
      scene.frame(deltaMs / 1000);
      updateCounter();
    }
  };
  gsap.ticker.add(tick);
  cleanups.push(() => gsap.ticker.remove(tick));

  /* Mouse: leve paralaxe na cena */
  if (scene && !isMobile && !reducedMotion) {
    on(window, 'pointermove', (e) => {
      scene.setPointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    }, { passive: true });
  }

  /* Resize */
  let rz;
  on(window, 'resize', () => {
    clearTimeout(rz);
    rz = setTimeout(() => { scene?.resize(); ScrollTrigger.refresh(); }, 120);
  });

  if (reducedMotion) {
    gsap.set('.hero__end', { display: 'none' });
    scene?.setProgress(1);
    scene?.resize();
    updateCounter();
    return;
  }

  /* Entrada do hero: linhas sobem de dentro da máscara */
  const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
  intro
    .from('.hero__title .ln__in', { yPercent: 115, duration: 1.1, stagger: 0.1 })
    .from('.kicker', { y: 14, autoAlpha: 0, duration: 0.7 }, 0.1)
    .from(['.hero__lead', '.hero__prices li', '.hero__cta .btn'], { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.06 }, 0.45)
    .from(['.counter', '.scroll-hint'], { autoAlpha: 0, duration: 0.8 }, 0.9)
    .from('.site-header', { y: -20, autoAlpha: 0, duration: 0.8, clearProps: 'transform' }, 0.2);

  /* Scroll do hero: enche a caixa */
  const heroST = ScrollTrigger.create({
    trigger: hero,
    start: 'top top',
    end: 'bottom bottom',
    scrub: true,
    onUpdate: (self) => scene?.setProgress(self.progress),
  });
  cleanups.push(() => heroST.kill());

  // texto do hero sai de cena devagar no fim
  gsap.to('.hero__content', {
    yPercent: -8, autoAlpha: 0.0, ease: 'none',
    scrollTrigger: { trigger: hero, start: '62% bottom', end: 'bottom bottom', scrub: true },
  });
  gsap.fromTo('.hero__end', { autoAlpha: 0, y: 30 }, {
    autoAlpha: 1, y: 0, ease: 'power2.out',
    scrollTrigger: { trigger: hero, start: '78% bottom', end: '94% bottom', scrub: true },
  });
  gsap.to('.scroll-hint', {
    autoAlpha: 0, ease: 'none',
    scrollTrigger: { trigger: hero, start: 'top top', end: '+=300', scrub: true },
  });

  /* Revelação das seções */
  gsap.utils.toArray('[data-reveal]').forEach((el) => {
    gsap.from(el, {
      y: 36, autoAlpha: 0, duration: 0.9, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true },
    });
  });

  /* Selo "06h às 19h" gira com o scroll */
  gsap.to('.why__badge', {
    rotate: 14, ease: 'none',
    scrollTrigger: { trigger: '.why', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  /* Raios do CTA final */
  gsap.to('.final__rays', {
    rotate: 30, ease: 'none',
    scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true },
  });

  /* Limpeza (navegação SPA / bfcache) */
  on(window, 'pagehide', (e) => {
    if (e.persisted) return;
    ScrollTrigger.getAll().forEach((t) => t.kill());
    lenis?.destroy();
    cleanups.forEach((fn) => fn());
    scene?.dispose();
  });
}
