// ---------- Paneles: el primer clic abre, el boton entra a la categoria ----------
const PORTADAS = ['m05', 'p1', 'd1', 'e1', 'v2']; // en el orden de DISCIPLINAS (datos.js)
const paneles = $('#paneles');
paneles.innerHTML = DISCIPLINAS.map((d, i) => `
  <article class="panel" data-c="${i}">
    <img src="${rutaObra(PORTADAS[i])}" alt="">
    <h3><button aria-expanded="false">${d.nombre}</button></h3>
    <div class="detalle">
      <strong role="heading" aria-level="3" tabindex="-1">${d.nombre}</strong>
      <p>${d.texto}</p>
      <div class="temas">
        <a class="boton" href="${urlDisciplina(d.id)}">Ver obras</a>
        ${temasDe(d).map((t) => `<a href="${urlDisciplina(d.id, t)}" data-img="${obrasDe(d.id).find((o) => o.tema === t).img}">${t}</a>`).join('')}
      </div>
    </div>
  </article>`).join('');

function abrir(i) {
  [...paneles.children].forEach((p, k) => {
    p.classList.toggle('abierto', k === i);
    p.querySelector('h3 button').setAttribute('aria-expanded', k === i);
  });
}
paneles.addEventListener('click', (e) => {
  const panel = e.target.closest('.panel');
  if (!panel || panel.classList.contains('abierto')) return;
  abrir(+panel.dataset.c);
  panel.querySelector('strong').focus({ preventScroll: true });
});
// Al apuntar un tema, el fondo muestra una obra de ese tema
for (const tipo of ['pointerover', 'focusin']) {
  paneles.addEventListener(tipo, (e) => {
    const t = e.target.closest('[data-img]');
    if (t) t.closest('.panel').querySelector('img').src = rutaObra(t.dataset.img);
  });
}
abrir(0);

// ---------- Artistas destacados: una imagen por artista ----------
// artista: imagen. Las claves son las de ARTISTAS (datos.js).
const DESTACADOS = {
  camila: 'm07', ines: 'd1', lucia: 'p1', andrea: 'e7',
  artista: 'g06', valentina: 'v1', ivan: 'e1', bruno: 'd7',
  tomas: 'm05', mateo: 'p2', elena: 'm12', nicolas: 'v6',
};
const muro = $('#muro');
// El resto de los artistas aparece aqui solo cuando la busqueda lo encuentra
const RESTO = Object.fromEntries(Object.keys(ARTISTAS).filter((id) => !DESTACADOS[id]).map((id) => [id, OBRAS.find((o) => o.artista === id).img]));
const ladrillo = ([id, img]) =>
  `<a class="ladrillo" href="${urlArtista(id)}" data-c="${id}"><img src="${rutaObra(img)}" alt=""><span><b>${ARTISTAS[id].nombre}</b>${ARTISTAS[id].oficio}</span></a>`;
let extras = null;
function pintarMuro(nuevos) {
  if (nuevos.join() === extras) return; // no rehacer el muro si nada cambio
  extras = nuevos.join();
  muro.innerHTML = [...nuevos.map((id) => [id, RESTO[id]]), ...Object.entries(DESTACADOS)].map(ladrillo).join('');
}
pintarMuro([]);
montarMuro(muro, () => buscar(false));

// ---------- Busqueda (tambien recibe ?q= desde la portada) ----------
function buscar(mover = true) {
  const q = normal($('#buscar').value.trim());
  const categorias = DISCIPLINAS.flatMap((d, i) => (normal([d.nombre, ...temasDe(d)].join(' ')).includes(q) ? [i] : []));
  const artistas = Object.keys(ARTISTAS).filter((id) => normal(`${ARTISTAS[id].nombre} ${ARTISTAS[id].oficio}`).includes(q));
  pintarMuro(q ? artistas.filter((id) => RESTO[id]) : []);
  enfocarMuro(muro, q && artistas.length ? artistas : null);
  $('#sin-resultado').hidden = categorias.length + artistas.length > 0;
  if (q && categorias.length && mover) abrir(categorias[0]);
}
$('#buscar').addEventListener('input', () => buscar());
$('#buscar').addEventListener('keydown', (e) => { if (e.key === 'Enter') $(muro.classList.contains('enfoque') ? '#destacados' : '#categorias').scrollIntoView(); });
if (parametro('q')) {
  $('#buscar').value = parametro('q');
  buscar();
}
