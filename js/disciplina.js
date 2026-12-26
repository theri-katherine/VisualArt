// disciplina.html?d=fotografia&tema=Retrato
const disciplina = DISCIPLINAS.find((d) => d.id === parametro('d')) || DISCIPLINAS[0];
const TEMAS = ['Todo', ...temasDe(disciplina)];
let tema = TEMAS.includes(parametro('tema')) ? parametro('tema') : 'Todo';
let orden = mezclar(obrasDe(disciplina.id)); // al entrar, las obras salen al azar
const mural = $('#mural');

document.title = `${disciplina.nombre} · VisualArt`;
$('#nombre').textContent = disciplina.nombre;

// Reparte las obras en columnas, siempre en la mas corta
let columnas = 0;
const cuantas = () => (innerWidth > 1180 ? 4 : innerWidth > 700 ? 3 : 2);
function pintar() {
  const q = normal($('#buscar').value.trim());
  const visibles = orden.filter((o) => (tema === 'Todo' || o.tema === tema)
    && normal([o.titulo, o.tema, ARTISTAS[o.artista].nombre, ARTISTAS[o.artista].oficio].join(' ')).includes(q));
  columnas = cuantas();
  const cols = Array.from({ length: columnas }, () => ({ alto: 0, html: '' }));
  visibles.forEach((o, i) => {
    const c = cols.reduce((a, b) => (b.alto < a.alto - 0.01 ? b : a));
    c.alto += 1 / o.ratio + 0.05;
    c.html += `<a class="pieza" href="${urlArtista(o.artista)}" data-artista="${o.artista}" style="aspect-ratio:${o.ratio};--i:${i}">
      <img src="${rutaObra(o.img)}" alt="${o.titulo}" loading="lazy">${o.video ? SELLO : ''}
      <span><b>${ARTISTAS[o.artista].nombre}</b>${o.titulo}</span></a>`;
  });
  mural.innerHTML = visibles.length
    ? cols.map((c) => `<div>${c.html}</div>`).join('')
    : '<p class="vacio">No hay obras con esa búsqueda. Prueba con otro tema o con el nombre de un artista.</p>';
  $('#temas').innerHTML = TEMAS.map((t) => `<button aria-pressed="${t === tema}">${t}</button>`).join('');
}
pintar();

// ---------- Fila de artistas de la subcategoria elegida ----------
const autores = $('#autores');
function pintarAutores() {
  const imagen = {}; // artista: su primera obra de este tema
  obrasDe(disciplina.id).forEach((o) => { if (tema === 'Todo' || o.tema === tema) imagen[o.artista] ??= o.img; });
  const tanda = (copia) => Object.entries(imagen).map(([id, img]) =>
    `<a href="${urlArtista(id)}" data-artista="${id}"${copia ? ' tabindex="-1" aria-hidden="true"' : ''}><img src="${rutaObra(img)}" alt="">${ARTISTAS[id].nombre}</a>`).join('');
  autores.innerHTML = `<div>${tanda(false)}</div>`;
  autores.scrollLeft = 0;
  if (menosMovimiento) return;
  // Cada mitad debe llenar la pantalla para que nunca se vea un hueco
  const fila = autores.firstElementChild;
  const ancho = fila.offsetWidth;
  const veces = Math.max(1, Math.ceil((autores.clientWidth * 1.15) / ancho));
  fila.innerHTML += tanda(true).repeat(veces * 2 - 1);
  fila.style.setProperty('--t', `${Math.round((ancho * veces) / 45)}s`); // 45 px por segundo
}
pintarAutores();
autores.addEventListener('focusout', () => { autores.scrollLeft = 0; });

$('#temas').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const i = [...b.parentNode.children].indexOf(b);
  tema = TEMAS[i];
  pintar();
  pintarAutores();
  $('#temas').children[i].focus();
});
$('#mezclar').addEventListener('click', () => { orden = mezclar(orden); pintar(); });
$('#buscar').addEventListener('input', pintar);
addEventListener('resize', () => { if (cuantas() !== columnas) pintar(); });
let anchoFila = innerWidth;
addEventListener('resize', () => { if (innerWidth !== anchoFila) { anchoFila = innerWidth; pintarAutores(); } });

// Al apuntar una obra se destacan todas las de su artista
const destacar = (id) => {
  mural.classList.toggle('enfoque', !!id);
  mural.querySelectorAll('.pieza').forEach((p) => p.classList.toggle('vivo', p.dataset.artista === id));
};
for (const zona of [mural, autores]) {
  zona.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') destacar(e.target.closest('[data-artista]')?.dataset.artista);
  });
  zona.addEventListener('pointerleave', () => destacar(null));
}
