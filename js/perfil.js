// perfil.html?artista=id (ver datos.js). Sin id muestra al astrofotografo.
const idArtista = ARTISTAS[parametro('artista')] ? parametro('artista') : 'artista';
const artista = ARTISTAS[idArtista];
const SUYAS = OBRAS.filter((o) => o.artista === idArtista);
document.title = `${artista.nombre} · VisualArt`;
$('#nombre').textContent = artista.nombre;
$('#oficio').textContent = artista.oficio;
$('#bio').textContent = artista.bio;
$('#volver').href = urlDisciplina(artista.disciplina);
if (!artista.cielo) { // el resto abre con su primera obra en lugar del cielo
  $('.cielo').classList.add('con-obra');
  $('.cielo .foto').src = rutaObra(SUYAS[0].img);
  $('#avatar').hidden = true;
  $('#iniciales').hidden = false;
  $('#iniciales').textContent = artista.nombre.split(' ').map((p) => p[0]).join('');
}

// ---------- Cielo: el fondo imita una foto nocturna de larga duracion ----------
// La Tierra gira 0,25 grados por minuto, asi que cada estrella dibuja un arco
// alrededor del polo celeste segun los minutos.
const lienzo = $('#estrellas');
const pincel = lienzo.getContext('2d');
const foto = $('.cielo .foto');
const TONOS = ['255,214,190', '196,215,255', '246,247,255', '176,200,250'];
const estrellas = Array.from({ length: 620 }, (_, i) => ({
  radio: Math.sqrt((i + Math.random()) / 620),
  angulo: Math.random() * Math.PI * 2,
  brillo: 0.25 + Math.random() ** 2 * 0.75,
  grosor: 0.8 + Math.random() ** 4 * 1.5,
  tono: TONOS[i % 4],
}));

function dibujarCielo(minutos) {
  if (!artista.cielo) return;
  const w = lienzo.clientWidth, h = lienzo.clientHeight, d = Math.min(devicePixelRatio || 1, 2);
  if (lienzo.width !== Math.round(w * d) || lienzo.height !== Math.round(h * d)) {
    lienzo.width = Math.round(w * d);
    lienzo.height = Math.round(h * d);
  }
  pincel.setTransform(d, 0, 0, d, 0, 0);
  pincel.clearRect(0, 0, w, h);
  const cx = w * 0.7, cy = h * 0.4, max = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
  const giro = Math.max(0.0015, (minutos * 0.25 * Math.PI) / 180);
  pincel.lineCap = 'round';
  for (const e of estrellas) {
    pincel.strokeStyle = `rgba(${e.tono},${e.brillo})`;
    pincel.lineWidth = e.grosor;
    pincel.beginPath();
    pincel.arc(cx, cy, e.radio * max, e.angulo, e.angulo + giro);
    pincel.stroke();
  }
  const k = Math.min(1, minutos / 120);
  foto.style.opacity = 1 - k * 0.5;
  foto.style.filter = minutos ? `blur(${(1 + k * 7).toFixed(1)}px)` : 'none';
}
const MINUTOS = 75; // largo final de los trazos
let minutosActuales = menosMovimiento ? MINUTOS : 0;
new ResizeObserver(() => dibujarCielo(minutosActuales)).observe(lienzo);
if (artista.cielo && !menosMovimiento) { // al entrar, las estrellas trazan su arco
  const inicio = performance.now();
  const paso = (t) => {
    const p = Math.min(1, Math.max(0, (t - inicio) / 2200));
    minutosActuales = MINUTOS * (1 - (1 - p) ** 3);
    dibujarCielo(minutosActuales);
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

// ---------- Galeria ----------
const FORMAS = { g01: 'grande', g11: 'grande', g06: 'ancha', g12: 'ancha' };
const TEMAS = ['Todo', ...temasDe(DISCIPLINAS.find((d) => d.id === artista.disciplina)).filter((t) => SUYAS.some((o) => o.tema === t))];
let tema = 'Todo', visibles = SUYAS;

function pintarGaleria() {
  const q = normal($('#buscar').value.trim());
  visibles = SUYAS.filter((o) => (tema === 'Todo' || o.tema === tema) && normal(o.titulo + ' ' + o.tema).includes(q));
  $('#obras').classList.toggle('mosaico', !!artista.cielo && visibles.length === SUYAS.length);
  $('#obras').classList.toggle('corta', !artista.cielo);
  $('#filtros').hidden = TEMAS.length < 3;
  $('#obras').innerHTML = visibles.map((o, i) =>
    `<button class="obra ${FORMAS[o.img] || ''}" data-i="${i}"><img src="${rutaObra(o.img)}" alt="">${o.video ? SELLO : ''}<span>${o.titulo}</span></button>`,
  ).join('') || '<p class="vacio">No hay fotos con esa búsqueda. Prueba con otra palabra o elige otro tema.</p>';
  $('#filtros').innerHTML = TEMAS.map((t) => `<button aria-pressed="${t === tema}">${t}</button>`).join('');
}
$('#filtros').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const i = [...b.parentNode.children].indexOf(b);
  tema = TEMAS[i];
  pintarGaleria();
  $('#filtros').children[i].focus();
});
$('#buscar').addEventListener('input', pintarGaleria);
$('#buscar').addEventListener('keydown', (e) => { if (e.key === 'Enter') $('#galeria').scrollIntoView(); });
pintarGaleria();

// ---------- Visor ----------
const visor = $('#visor');
const clip = $('#v-clip');
visor.addEventListener('close', () => clip.pause());
let serie = SUYAS, actual = 0;
function ver(lista, i) {
  serie = lista;
  actual = (i + lista.length) % lista.length;
  const o = lista[actual];
  $('#v-img').src = rutaObra(o.img);
  $('#v-img').alt = o.titulo;
  $('#v-img').hidden = !!o.video;
  clip.hidden = !o.video;
  clip.pause();
  if (o.video) {
    clip.poster = rutaObra(o.img);
    clip.src = o.video;
    clip.setAttribute('aria-label', o.titulo);
    if (!menosMovimiento) clip.play().catch(() => {}); // si el navegador lo impide, queda el boton de reproducir
  }
  document.querySelectorAll('.flecha').forEach((f) => { f.hidden = lista.length < 2; });
  if (!visor.open) visor.showModal();
}
$('#obras').addEventListener('click', (e) => { const b = e.target.closest('.obra'); if (b) ver(visibles, +b.dataset.i); });
$('#v-ant').addEventListener('click', () => ver(serie, actual - 1));
$('#v-sig').addEventListener('click', () => ver(serie, actual + 1));
visor.addEventListener('keydown', (e) => {
  if (e.target === clip) return; // las flechas adelantan el video
  if (e.key === 'ArrowLeft') ver(serie, actual - 1);
  if (e.key === 'ArrowRight') ver(serie, actual + 1);
});

// ---------- Contacto (sin servidor: es un prototipo) ----------
let sugerido = '';
$('#c-titulo').textContent = `Contactar a ${artista.nombre}`;
function contactar(obra) {
  const campo = $('#c-mensaje');
  const nuevo = obra ? `Hola, me interesa tu obra “${obra.titulo}”.` : '';
  // Sugiere un mensaje segun la foto, sin pisar lo que la persona ya escribio
  if (!campo.value || campo.value === sugerido) campo.value = nuevo;
  sugerido = nuevo;
  $('#c-estado').textContent = '';
  $('#contacto').showModal();
}
$('#contactar').addEventListener('click', () => contactar());
$('#v-contactar').addEventListener('click', () => contactar(serie[actual]));
$('#v-perfil').addEventListener('click', () => { // la foto se ve dentro del perfil: cierra y sube al inicio
  visor.close();
  $('#nombre').focus({ preventScroll: true });
  scrollTo({ top: 0, behavior: menosMovimiento ? 'auto' : 'smooth' });
});
$('#formulario').addEventListener('submit', (e) => {
  e.preventDefault();
  e.target.reset();
  $('#c-estado').textContent = 'Formulario válido. En este prototipo el mensaje no se envía.';
});
document.querySelectorAll('dialog').forEach((d) => d.addEventListener('click', (e) => {
  if (e.target === d || e.target.closest('[data-cerrar]')) d.close();
}));

// El buscador enlaza directo a una obra: perfil.html?artista=id&obra=imagen
const pedida = SUYAS.findIndex((o) => o.img === parametro('obra'));
if (pedida >= 0) ver(SUYAS, pedida);
