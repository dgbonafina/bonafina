'use strict';

(() => {
  const header = document.querySelector('.cabecera');
  const menu = document.querySelector('#menu');
  const menuButton = document.querySelector('.menu-boton');
  const mobileNav = window.matchMedia('(max-width: 760px)');

  function closeMenu() {
    menu.classList.remove('abierto');
    menuButton.setAttribute('aria-expanded', 'false');
  }

  function syncMenu() {
    closeMenu();
    menuButton.hidden = !mobileNav.matches;
  }

  document.documentElement.classList.add('js');
  syncMenu();
  mobileNav.addEventListener('change', syncMenu);
  menuButton.addEventListener('click', () => {
    const open = menu.classList.toggle('abierto');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  header.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('click', event => {
    if (!header.contains(event.target)) closeMenu();
  });
  document.addEventListener('focusin', event => {
    if (!header.contains(event.target)) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('abierto')) {
      closeMenu();
      menuButton.focus();
    }
  });
})();
