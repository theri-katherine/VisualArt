// Cada tema: [pregunta, respuesta, lamina]. Edita o agrega aqui.
const PREGUNTAS = {
  Explorar: [
    ['¿Qué es VisualArt?', 'Un espacio para descubrir arte visual por ramas: fotografía, dibujo y pintura, arte digital e ilustración, escultura y 3D, y video. Entras por una categoría, ves obras de distintos artistas y llegas a sus perfiles.', 'v1'],
    ['¿Por qué las obras cambian de orden?', 'Porque se mezclan al azar en cada visita, para que todos los artistas tengan la misma oportunidad de ser vistos. Con el botón “Mezclar” puedes cambiar el orden cuando quieras.', 'd1'],
    ['¿Cómo veo solo un tema, por ejemplo retrato?', 'Entra a <a href="disciplina.html?d=fotografia">Fotografía</a> y elige <a href="disciplina.html?d=fotografia&tema=Retrato">Retrato</a> bajo el título. Cada categoría tiene sus propios temas.', 'm05'],
    ['¿Puedo detener el collage de la portada?', 'Sí, con el botón de pausa que está sobre el collage. Si tu equipo está configurado para reducir el movimiento, el collage aparece quieto.', 'v4'],
  ],
  Artistas: [
    ['¿Cómo encuentro a un artista?', 'Dentro de una categoría, escribe su nombre en el buscador. También puedes ver a todos en las órbitas de <a href="nosotros.html#constelacion">Nosotros</a>.', 'g09'],
    ['¿Cómo contacto a un artista?', 'Abre cualquiera de sus obras para llegar a su perfil y usa el botón “Contactar”. Ahí también están su correo y su Instagram.', 'm12'],
  ],
  Publicar: [
    ['¿Cómo publico mi trabajo?', 'Escríbenos desde <a href="soporte.html?motivo=publicar">Soporte</a> con el motivo “Publicar mi obra” y cuéntanos qué haces y dónde podemos verlo.', 'e5'],
    ['¿Puedo usar una imagen que vi aquí?', 'Cada obra pertenece a su autor. Antes de usarla, pídele permiso desde su perfil.', 'p2'],
  ],
};
const lista = $('#lista');
let n = 0;
lista.innerHTML = Object.entries(PREGUNTAS).map(([tema, items]) => `<section><h2>${tema}</h2>${items.map(([p, r, img]) =>
  `<details name="faq" data-img="${img}"${n++ ? '' : ' open'}><summary>${p}<svg class="icono" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/><path class="v" d="M12 5v14"/></svg></summary><p>${r}</p></details>`).join('')}</section>`).join('');

// La lamina cambia con la pregunta abierta ("toggle" no burbujea: se captura)
lista.addEventListener('toggle', (e) => { if (e.target.open) $('#lamina').src = rutaObra(e.target.dataset.img); }, true);

$('#buscar').addEventListener('input', (e) => {
  const q = normal(e.target.value.trim());
  let hay = 0;
  lista.querySelectorAll('section').forEach((s) => {
    let v = 0;
    s.querySelectorAll('details').forEach((d) => { d.hidden = !normal(d.textContent).includes(q); if (!d.hidden) v++; });
    s.hidden = !v;
    hay += v;
  });
  $('#sin-respuesta').hidden = hay > 0;
});
