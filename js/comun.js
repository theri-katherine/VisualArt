// Menu movil y utilidades compartidas
const $ = (s) => document.querySelector(s);
const normal = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches;

const botonMenu = $('.abrir-menu');
const menu = $('#menu');
function alternarMenu(abierto) {
  menu.classList.toggle('abierto', abierto);
  botonMenu.setAttribute('aria-expanded', abierto);
}
botonMenu.addEventListener('click', () => alternarMenu(!menu.classList.contains('abierto')));
menu.addEventListener('click', () => alternarMenu(false));
addEventListener('keydown', (e) => { if (e.key === 'Escape') alternarMenu(false); });
