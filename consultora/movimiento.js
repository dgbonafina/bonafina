'use strict';

(() => {
  if (!('IntersectionObserver' in window)) return;
  const preferencia = window.matchMedia('(prefers-reduced-motion: reduce)');
  const activas = new Set();
  const visibles = new Set();
  let cuadro = 0;

  function animarTitulo(titulo) {
    if (!Element.prototype.animate || window.getSelection()?.toString()) return;
    const originales = Array.from(titulo.childNodes);
    const etiqueta = titulo.getAttribute('aria-label');
    const nombre = titulo.innerText.replace(/\s+/g, ' ').trim();
    const copia = titulo.cloneNode(true);
    const lector = document.createTreeWalker(copia, NodeFilter.SHOW_TEXT);
    const textos = [];
    while (lector.nextNode()) textos.push(lector.currentNode);
    const letras = [];
    for (const texto of textos) {
      const fragmento = document.createDocumentFragment();
      for (const parte of texto.data.split(/(\s+)/)) {
        if (!parte.trim()) {
          fragmento.append(parte);
          continue;
        }
        const palabra = document.createElement('span');
        palabra.className = 'palabra-animada';
        palabra.setAttribute('aria-hidden', 'true');
        for (const caracter of parte.normalize('NFC')) {
          const letra = document.createElement('span');
          letra.textContent = caracter;
          palabra.append(letra);
          letras.push(letra);
        }
        fragmento.append(palabra);
      }
      texto.replaceWith(fragmento);
    }
    if (!letras.length) return;
    titulo.setAttribute('aria-label', etiqueta || nombre);
    titulo.replaceChildren(...Array.from(copia.childNodes));
    const intervalo = Math.min(24, 420 / letras.length);
    const animaciones = [];
    const restaurar = () => {
      if (!activas.delete(restaurar)) return;
      for (const animacion of animaciones) animacion.cancel();
      titulo.replaceChildren(...originales);
      if (etiqueta === null) titulo.removeAttribute('aria-label');
      else titulo.setAttribute('aria-label', etiqueta);
    };
    activas.add(restaurar);
    try {
      for (const [i, letra] of letras.entries()) {
        animaciones.push(letra.animate(
          [{ opacity: 0, transform: 'translateY(.2em)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 240, delay: i * intervalo, easing: 'cubic-bezier(.2,.65,.25,1)', fill: 'backwards' }
        ));
      }
      animaciones[animaciones.length - 1].addEventListener('finish', restaurar, { once: true });
    } catch {
      restaurar();
    }
  }

  const entradas = new IntersectionObserver(eventos => {
    for (const evento of eventos) {
      if (!evento.isIntersecting) continue;
      entradas.unobserve(evento.target);
      if (preferencia.matches) continue;
      if (evento.target.hasAttribute('data-letras')) animarTitulo(evento.target);
      else evento.target.classList.add('entra');
    }
  }, { rootMargin: '0px 0px -3% 0px', threshold: .08 });
  document.querySelectorAll('[data-letras], [data-entrada]').forEach(el => entradas.observe(el));

  function desplazar() {
    cuadro = 0;
    if (preferencia.matches) return;
    const alto = window.innerHeight;
    const cambios = [];
    for (const capa of visibles) {
      const caja = capa.getBoundingClientRect();
      const limite = Math.min(40, caja.height * .045);
      const avance = 1 - 2 * (caja.top + caja.height) / (alto + caja.height);
      cambios.push([capa, Math.max(-1, Math.min(1, avance)) * limite]);
    }
    for (const [capa, y] of cambios) capa.style.setProperty('--paralaje', y.toFixed(2) + 'px');
  }

  function solicitarCuadro() {
    if (!cuadro && visibles.size && !preferencia.matches) cuadro = requestAnimationFrame(desplazar);
  }

  const capas = document.querySelectorAll('[data-paralaje]');
  if (capas.length) {
    const observador = new IntersectionObserver(eventos => {
      for (const evento of eventos) {
        if (evento.isIntersecting) visibles.add(evento.target);
        else visibles.delete(evento.target);
      }
      solicitarCuadro();
    });
    capas.forEach(el => observador.observe(el));
    window.addEventListener('scroll', solicitarCuadro, { passive: true });
    window.addEventListener('resize', solicitarCuadro);
  }

  preferencia.addEventListener('change', () => {
    if (preferencia.matches) {
      for (const restaurar of activas) restaurar();
      if (cuadro) cancelAnimationFrame(cuadro);
      cuadro = 0;
      capas.forEach(capa => capa.style.removeProperty('--paralaje'));
    } else solicitarCuadro();
  });
})();
