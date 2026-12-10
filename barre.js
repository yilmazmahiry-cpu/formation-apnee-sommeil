/* Barre fixe sur téléphone : « Être rappelé » et « S'inscrire ».
 * Elle apparaît quand on a commencé à descendre, et s'efface devant un formulaire,
 * le pied de page, le clavier ou le menu. */
(function () {
  'use strict';
  if (document.getElementById('barre-mobile')) return;

  var style = document.createElement('style');
  style.textContent =
    '#barre-mobile{display:none}' +
    '@media(max-width:760px){' +
    '#barre-mobile{display:flex;gap:10px;position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom,0px));z-index:90;' +
    'padding:9px;border-radius:18px;background:rgba(255,255,255,.94);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'border:1px solid #E6E2D6;box-shadow:0 10px 34px rgba(10,35,66,.22);' +
    'transform:translateY(140%);visibility:hidden;transition:transform .32s ease,visibility 0s linear .32s}' +
    '#barre-mobile.vue{transform:none;visibility:visible;transition:transform .32s ease}' +
    '#barre-mobile a{display:flex;align-items:center;justify-content:center;gap:8px;min-height:50px;border-radius:12px;' +
    'font:700 .95rem Mulish,system-ui,sans-serif;white-space:nowrap;-webkit-tap-highlight-color:transparent}' +
    '#barre-mobile a:active{transform:scale(.97)}' +
    '#barre-mobile .bm-rappel{flex:1;color:#0A2342;background:#F2E9D3;border:1.5px solid #C6A15B}' +
    '#barre-mobile .bm-inscrire{flex:1.25;color:#fff;background:#1A4A7A}' +
    '#barre-mobile svg{width:17px;height:17px;flex-shrink:0}' +
    '}' +
    '@media(prefers-reduced-motion:reduce){#barre-mobile{transition:none!important}}';
  document.head.appendChild(style);

  var surPlace = document.getElementById('rappel');
  var barre = document.createElement('nav');
  barre.id = 'barre-mobile';
  barre.setAttribute('aria-label', 'Actions rapides');
  barre.innerHTML =
    '<a class="bm-rappel" href="' + (surPlace ? '#rappel' : 'rappel') + '">' +
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0122 16.92z"/></svg>' +
    'Être rappelé</a>' +
    '<a class="bm-inscrire" href="https://buy.stripe.com/00w6oGfQMgUlgfi63p4ow00" target="_blank" rel="noopener">S\'inscrire · 1 500 €</a>';
  document.body.appendChild(barre);
  barre.querySelector('.bm-inscrire').addEventListener('click', function () {
    if (window.somneaTrack) window.somneaTrack('InitiateCheckout', { value: 1500, currency: 'EUR', content_name: 'Formation SAHOS 44h' });
  });

  var devant = new Set(), saisie = false;
  function actualiser() {
    var menuOuvert = !!document.querySelector('.nav-links.open');
    barre.classList.toggle('vue', window.scrollY > 520 && devant.size === 0 && !saisie && !menuOuvert);
  }
  var oeil = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (x) { if (x.isIntersecting) devant.add(x.target); else devant.delete(x.target); });
    actualiser();
  });
  [].forEach.call(document.querySelectorAll('#rappel, .rx, .form, footer, .footer-cta'), function (el) { oeil.observe(el); });

  window.addEventListener('scroll', actualiser, { passive: true });
  document.addEventListener('focusin', function (e) { saisie = /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName); actualiser(); });
  document.addEventListener('focusout', function () { saisie = false; actualiser(); });
  document.addEventListener('click', function () { setTimeout(actualiser, 50); });
  actualiser();
})();
