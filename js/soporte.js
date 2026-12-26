const MOTIVOS = [
  { id: 'publicar', nombre: 'Publicar mi obra', img: 'd4', pista: 'Cuéntanos qué haces y agrega un enlace donde podamos ver tu trabajo.' },
  { id: 'artista', nombre: 'Contactar a un artista', img: 'm04', pista: 'Dinos a quién buscas. En cada perfil también hay un botón “Contactar”.' },
  { id: 'problema', nombre: 'Algo no funciona', img: 'g06', pista: 'Describe qué página abriste, qué esperabas y qué pasó.' },
  { id: 'otro', nombre: 'Otro motivo', img: 'e2', pista: 'Escribe tu consulta con el detalle que quieras.' },
];
const inicial = MOTIVOS.find((m) => m.id === new URLSearchParams(location.search).get('motivo')) || MOTIVOS[0];
$('#motivos').innerHTML = MOTIVOS.map((m) => `<label class="motivo"><input type="radio" name="motivo" id="m-${m.id}" value="${m.id}"${m === inicial ? ' checked' : ''}><img src="${rutaObra(m.img)}" alt=""><span>${m.nombre}</span></label>`).join('');
$('#pista').textContent = inicial.pista;
$('#motivos').addEventListener('change', (e) => { $('#pista').textContent = MOTIVOS.find((m) => m.id === e.target.value).pista; });

const CAMPOS = { nombre: 'Escribe tu nombre.', correo: 'Escribe un correo válido, como nombre@correo.com.', mensaje: 'Cuéntanos qué necesitas.' };
function revisar(k) {
  const campo = $('#s-' + k), mal = !campo.value.trim() || !campo.checkValidity();
  $('#e-' + k).textContent = mal ? CAMPOS[k] : '';
  campo.setAttribute('aria-invalid', mal);
  return !mal;
}
const contar = () => { $('#cuenta').textContent = `${$('#s-mensaje').value.length} de 600`; };
for (const k in CAMPOS) $('#s-' + k).addEventListener('input', () => { if ($('#e-' + k).textContent) revisar(k); contar(); });

// Sin servidor: es un prototipo. Aqui iria el envio real.
$('#ticket').addEventListener('submit', (e) => {
  e.preventDefault();
  const malos = Object.keys(CAMPOS).filter((k) => !revisar(k));
  $('#estado').textContent = malos.length ? '' : 'Solicitud completa. En este prototipo todavía no se envía.';
  if (malos.length) { $('#s-' + malos[0]).focus(); return; }
  Object.keys(CAMPOS).forEach((k) => { $('#s-' + k).value = ''; });
  contar();
});
