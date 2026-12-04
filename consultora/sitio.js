'use strict';

const menuButton = document.querySelector('.menu-boton');
const menu = document.querySelector('#menu');
const compactScreen = window.matchMedia('(max-width: 680px)');

function closeMenu() {
  menu.classList.remove('abierto');
  menuButton.setAttribute('aria-expanded', 'false');
}

function syncMenu() {
  closeMenu();
  menuButton.hidden = !compactScreen.matches;
}

document.documentElement.classList.add('con-js');
syncMenu();
compactScreen.addEventListener('change', syncMenu);
menuButton.addEventListener('click', () => {
  const isOpen = menu.classList.toggle('abierto');
  menuButton.setAttribute('aria-expanded', String(isOpen));
});
menu.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('abierto')) {
    closeMenu();
    menuButton.focus();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.barra')) closeMenu();
});

const filters = document.querySelector('.filtros');
const filterButtons = Array.from(filters.querySelectorAll('button'));
const cards = Array.from(document.querySelectorAll('[data-sector]'));
const filterStatus = document.querySelector('#resultado-filtro');

function setFilter(sector) {
  for (const button of filterButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.filtro === sector));
  }
  for (const card of cards) {
    card.hidden = sector !== 'todos' && card.dataset.sector !== sector;
  }
  const visible = cards.filter(card => !card.hidden).length;
  filterStatus.textContent = visible === 1 ? 'Se muestra un área de trabajo.' : 'Se muestran ' + visible + ' áreas de trabajo.';
}

filters.hidden = false;
for (const button of filterButtons) {
  button.addEventListener('click', () => setFilter(button.dataset.filtro));
}
function revealLinkedCard() {
  const target = document.getElementById(window.location.hash.slice(1));
  if (target && target.matches('[data-sector]') && target.hidden) {
    setFilter(target.dataset.sector);
    target.scrollIntoView({ block: 'start' });
  }
}
window.addEventListener('hashchange', revealLinkedCard);

const copyButton = document.querySelector('.copiar');
const contactEmail = document.querySelector('.correo');
const copyStatus = document.querySelector('#aviso-correo');

if (navigator.clipboard && window.isSecureContext) {
  copyButton.hidden = false;
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(contactEmail.textContent.trim());
      copyStatus.textContent = 'Correo copiado.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(contactEmail);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyStatus.textContent = 'Correo seleccionado. Podés copiarlo.';
    }
  });
}
