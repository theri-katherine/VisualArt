// Resumen, orbitas y lista salen de datos.js: se actualizan solos al agregar artistas
const ids = Object.keys(ARTISTAS);
$('#resumen').textContent = `Hoy hay ${OBRAS.length} obras de ${ids.length} artistas en ${DISCIPLINAS.length} ramas.`;

// Color de cada rama, de la orbita interior a la exterior
const COLORES = { fotografia: '#35bdff', 'dibujo-pintura': '#ff5a2b', 'arte-digital': '#ff76cb', escultura: '#1fc77a', video: '#ffd21f' };
const suyosDe = (d) => ids.filter((id) => ARTISTAS[id].disciplina === d.id);
const seccion = $('#constelacion');
const orbita = $('#orbita');
orbita.insertAdjacentHTML('afterbegin', DISCIPLINAS.map((d, i) => {
  const suyos = suyosDe(d);
  const [sentido, contra] = i % 2 ? ['reverse', 'normal'] : ['normal', 'reverse']; // las fotos giran al reves para quedar derechas
  return `<div class="anillo" style="--n:${i};--tono:${COLORES[d.id]};--t:${70 + i * 22}s;--sentido:${sentido};--contra:${contra}">${suyos.map((id, k) => {
    const a = ((k + i * 0.37) / suyos.length) * 2 * Math.PI;
    return `<a href="${urlArtista(id)}" tabindex="-1" data-artista="${id}" style="left:${(50 + 50 * Math.cos(a)).toFixed(2)}%;top:${(50 + 50 * Math.sin(a)).toFixed(2)}%"><img src="${rutaPerfil(id)}" alt=""></a>`;
  }).join('')}</div>`;
}).join(''));

$('#lista-artistas').innerHTML = DISCIPLINAS.map((d) => `<div style="--tono:${COLORES[d.id]}"><h3><a href="${urlDisciplina(d.id)}">${d.nombre}</a></h3><ul>${suyosDe(d).map((id) =>
  `<li><a href="${urlArtista(id)}" data-artista="${id}">${ARTISTAS[id].nombre}</a></li>`).join('')}</ul></div>`).join('');

// Apuntar un nombre enciende su foto en la orbita, y al reves
const centro = $('#centro');
const reposo = centro.innerHTML;
function senalar(id) {
  seccion.querySelectorAll('[data-artista]').forEach((a) => a.classList.toggle('vivo', a.dataset.artista === id));
  orbita.classList.toggle('enfoque', !!id);
  centro.innerHTML = id ? `<b>${ARTISTAS[id].nombre}</b><span>${ARTISTAS[id].oficio}</span>` : reposo;
}
for (const tipo of ['pointerover', 'focusin']) seccion.addEventListener(tipo, (e) => senalar(e.target.closest('[data-artista]')?.dataset.artista));
seccion.addEventListener('pointerleave', () => senalar(null));
seccion.addEventListener('focusout', () => senalar(null));
