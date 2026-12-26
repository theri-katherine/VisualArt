// Collage: siete columnas de obras que suben y bajan sin fin.
// Cada columna se repite dos veces y se desplaza exactamente la mitad.
const COLUMNAS = [
  ['g06', 'v4', 'm12', 'd1', 'e6'],
  ['m02', 'd2', 'g08', 'p3', 'v1'],
  ['e2', 'g05', 'p1', 'm09', 'v5'],
  ['d5', 'm07', 'v3', 'e1', 'g04'],
  ['m04', 'v2', 'e5', 'g01', 'p2'],
  ['p4', 'p6', 'd3', 'm08', 'e7'],
  ['g11', 'v6', 'm05', 'd4', 'd7'],
];
const porImagen = Object.fromEntries(OBRAS.map((o) => [o.img, o]));
const collage = $('#collage');
collage.innerHTML = COLUMNAS.map((c, i) => {
  const fotos = c.map((n) => `<img src="${rutaObra(n)}" alt="" style="aspect-ratio:${porImagen[n].ratio}">`).join('');
  return `<div class="columna" style="--t:${58 + ((i * 17) % 34)}s;--r:-${(i * 13) % 40}s">${fotos}${fotos}</div>`;
}).join('');

// El collage se inclina levemente siguiendo el cursor
if (!menosMovimiento) {
  $('.hero').addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    collage.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
    collage.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
  });
}

const pausa = $('#pausa');
pausa.addEventListener('click', () => {
  const quieto = collage.classList.toggle('quieto');
  pausa.setAttribute('aria-pressed', quieto);
  pausa.setAttribute('aria-label', quieto ? 'Reanudar el collage' : 'Pausar el collage');
  pausa.querySelector('path').setAttribute('d', quieto ? 'M8 5.500v13l10-6.500z' : 'M9 6v12M15 6v12');
});
