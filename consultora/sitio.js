'use strict';

const header = document.querySelector('.cabecera');
const services = document.querySelector('#servicios');
const sectorNav = services.querySelector('.sectores');
const tabs = Array.from(sectorNav.querySelectorAll('a'));
const panels = tabs.map(tab => document.getElementById(tab.hash.slice(1)));
sectorNav.setAttribute('role', 'tablist');

for (const [index, tab] of tabs.entries()) {
  const panel = panels[index];
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', tab.id);
  panel.tabIndex = 0;
}

function selectSector(index, animate = false) {
  for (const [i, tab] of tabs.entries()) {
    const selected = index === i;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    panels[i].hidden = !selected;
    panels[i].classList.toggle('cambia', selected && animate);
  }
}

function sectorFromHash() {
  return tabs.findIndex(tab => tab.hash === window.location.hash);
}

function alignServiceSection() {
  services.scrollIntoView({ block: 'start' });
}

function openSector(index, fromHero = false) {
  const tab = tabs[index];
  selectSector(index, true);
  if (window.location.hash !== tab.hash) {
    history.pushState(null, '', tab.hash);
  }
  tab.focus({ preventScroll: true });
  if (fromHero) alignServiceSection();
  scheduleScrollUpdate();
}

function restoreSector() {
  const index = sectorFromHash();
  if (index >= 0) {
    selectSector(index);
    requestAnimationFrame(alignServiceSection);
  } else if (!window.location.hash || window.location.hash === '#servicios') {
    selectSector(0);
  }
}

selectSector(Math.max(0, sectorFromHash()));
if (sectorFromHash() >= 0) requestAnimationFrame(alignServiceSection);
window.addEventListener('hashchange', restoreSector);

function handleSectorLink(event) {
  if (event.button !== 0 || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
  const link = event.target.closest('a');
  if (!link) return;
  const index = tabs.findIndex(tab => tab.hash === link.hash);
  if (index < 0) return;
  event.preventDefault();
  openSector(index, !sectorNav.contains(link));
}
sectorNav.addEventListener('click', handleSectorLink);
document.querySelector('.acciones').addEventListener('click', handleSectorLink);

sectorNav.addEventListener('keydown', event => {
  const index = tabs.indexOf(event.target);
  if (index < 0) return;
  const next = {
    ArrowRight: (index + 1) % tabs.length,
    ArrowLeft: (index + tabs.length - 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1
  }[event.key];
  if (next === undefined) return;
  event.preventDefault();
  openSector(next);
});

const hero = document.querySelector('.portada');
const navLinks = Array.from(header.querySelectorAll('#menu a[href^="#"], .nav-contacto'));
const sections = [hero, ...navLinks.slice(1).map(link => document.getElementById(link.hash.slice(1)))];
let activeSection = -1;
let pendingFrame = 0;

function updateScroll() {
  pendingFrame = 0;
  const headerHeight = header.getBoundingClientRect().height;
  const position = headerHeight + Math.min(window.innerHeight * .25, 160);
  let index = 0;
  for (const [i, section] of sections.entries()) {
    if (section.getBoundingClientRect().top <= position) index = i;
  }
  if (Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 2) {
    index = sections.length - 1;
  }
  if (index !== activeSection) {
    for (const [i, link] of navLinks.entries()) {
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
    activeSection = index;
  }
}

function scheduleScrollUpdate() {
  if (!pendingFrame) pendingFrame = requestAnimationFrame(updateScroll);
}
window.addEventListener('scroll', scheduleScrollUpdate, { passive: true });
window.addEventListener('resize', scheduleScrollUpdate);
window.addEventListener('load', scheduleScrollUpdate);
scheduleScrollUpdate();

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
