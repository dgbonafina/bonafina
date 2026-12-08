'use strict';

(() => {
  const buscador = document.getElementById('busqueda-guia');
  const campo = document.getElementById('buscar-experiencia');
  const limpiar = document.getElementById('limpiar-filtro');
  const estado = document.getElementById('resultado-guia');

  function normalizar(texto) {
    return texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('es').trim();
  }

  const secciones = Array.from(document.querySelectorAll('[data-categoria]'), seccion => ({
    seccion,
    fichas: Array.from(seccion.querySelectorAll('[data-ficha]'), ficha => ({
      ficha,
      texto: normalizar('Turismo ' + seccion.dataset.categoria + ' ' + ficha.innerText)
    }))
  }));

  function filtrar() {
    const consulta = normalizar(campo.value);
    const palabras = consulta.split(/\s+/).filter(Boolean);
    let total = 0;
    for (const { seccion, fichas } of secciones) {
      let cantidad = 0;
      for (const { ficha, texto } of fichas) {
        const coincide = palabras.every(palabra => texto.includes(palabra));
        ficha.hidden = !coincide;
        if (coincide) cantidad++;
      }
      seccion.hidden = cantidad === 0;
      total += cantidad;
    }
    limpiar.hidden = !campo.value;
    if (!consulta) estado.textContent = '';
    else if (!total) estado.textContent = 'Sin coincidencias. Probá otra actividad o localidad.';
    else estado.textContent = total === 1 ? '1 resultado.' : total + ' resultados.';
  }

  function restablecer() {
    campo.value = '';
    filtrar();
  }

  campo.addEventListener('input', filtrar);
  limpiar.addEventListener('click', () => {
    restablecer();
    campo.focus();
  });
  document.querySelector('.guia-indice nav').addEventListener('click', evento => {
    if (campo.value && evento.target.closest('a[href^="#"]')) restablecer();
  });
  buscador.hidden = false;
  filtrar();
})();
