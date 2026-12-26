// Lista de resultados del buscador, igual en todas las paginas.
// Se carga despues de datos.js y antes del script de cada pagina.
{
  const campo = $('#buscar');
  const barra = $('.barra');
  const lista = document.createElement('div');
  lista.className = 'hallazgos';
  lista.id = 'hallazgos';
  lista.hidden = true;
  lista.setAttribute('role', 'listbox');
  lista.setAttribute('aria-label', 'Resultados de la búsqueda');
  $('.buscar').after(lista);
  lista.insertAdjacentHTML('afterend', '<p class="oculto" id="cuantos" role="status"></p>');
  for (const [k, v] of Object.entries({ role: 'combobox', 'aria-controls': 'hallazgos', 'aria-expanded': 'false', 'aria-autocomplete': 'list' })) campo.setAttribute(k, v);
  campo.autocomplete = 'off';

  const INDICE = [
    ...DISCIPLINAS.flatMap((d) => [
      { grupo: 'Categorías', titulo: d.nombre, nota: d.texto, url: urlDisciplina(d.id), img: obrasDe(d.id)[0].img, inicial: true },
      ...temasDe(d).map((t) => ({ grupo: 'Categorías', titulo: t, nota: d.nombre, url: urlDisciplina(d.id, t), img: obrasDe(d.id).find((o) => o.tema === t).img })),
    ]),
    ...Object.entries(ARTISTAS).map(([id, a]) => ({ grupo: 'Artistas', titulo: a.nombre, nota: a.oficio, url: urlArtista(id), foto: rutaPerfil(id) })),
    ...OBRAS.map((o) => ({ grupo: 'Obras', titulo: o.titulo, nota: ARTISTAS[o.artista].nombre, url: `${urlArtista(o.artista)}&obra=${o.img}`, img: o.img })),
  ].map((r) => ({ ...r, nombre: normal(r.titulo), clave: normal(`${r.titulo} ${r.nota}`) }));
  const MAXIMO = { Preguntas: 4, Categorías: 6, Artistas: 6, Obras: 8 };

  // En Preguntas frecuentes, la lista tambien encuentra las preguntas de la pagina
  const preguntas = () => [...document.querySelectorAll('.preguntas details')].map((d) => {
    const titulo = d.querySelector('summary').textContent.trim();
    return { grupo: 'Preguntas', titulo, nota: '', url: '#', pregunta: d, nombre: normal(titulo), clave: normal(d.textContent) };
  });

  let hallados = [], elegido = -1;
  function marcar(i) {
    const l = lista.querySelectorAll('a');
    elegido = l.length && i !== null ? (i + l.length) % l.length : -1;
    l.forEach((a, k) => a.setAttribute('aria-selected', k === elegido));
    l[elegido]?.scrollIntoView({ block: 'nearest' });
    if (elegido < 0) campo.removeAttribute('aria-activedescendant');
    else campo.setAttribute('aria-activedescendant', `h-${elegido}`);
  }
  function hallar() {
    const q = normal(campo.value.trim());
    const palabras = q.split(/\s+/);
    const puntos = (r) => (r.nombre.startsWith(q) ? 0 : r.nombre.includes(q) ? 1 : 2);
    hallados = Object.keys(MAXIMO).flatMap((g) => (g === 'Preguntas' ? (q ? preguntas() : []) : INDICE)
      .filter((r) => r.grupo === g && (q ? palabras.every((p) => r.clave.includes(p)) : r.inicial))
      .sort((a, b) => (q ? puntos(a) - puntos(b) : 0)).slice(0, MAXIMO[g]));
    let grupo = '';
    lista.innerHTML = hallados.map((r, i) => `${r.grupo === grupo ? '' : `<p aria-hidden="true">${grupo = r.grupo}</p>`}
      <a href="${r.url}" id="h-${i}" role="option" tabindex="-1">${r.foto || r.img ? `<img src="${r.foto || rutaMini(r.img)}" alt="">` : ''}<span><b>${r.titulo}</b>${r.nota}</span></a>`).join('')
      || '<p class="nada">No encontramos nada con esas palabras. Prueba con “óleo”, “retrato” o el nombre de un artista.</p>';
    $('#cuantos').textContent = q ? (hallados.length === 1 ? '1 resultado' : `${hallados.length} resultados`) : '';
    lista.scrollTop = 0;
    marcar(q ? 0 : null); // sin texto no se elige nada, para no abrir algo por error
  }
  function ubicar() { // la lista cuelga del campo y mide al menos lo mismo
    const c = $('.buscar').getBoundingClientRect(), b = barra.getBoundingClientRect();
    const ancho = Math.max(c.width, Math.min(340, b.width - 36)); // en tablets chicas el campo es angosto
    lista.style.left = `${Math.min(c.left - b.left, b.width - ancho - 18)}px`;
    lista.style.width = `${ancho}px`;
    lista.style.top = `${c.bottom - b.top + 10}px`;
  }
  function mostrar(si) {
    lista.hidden = !si;
    campo.setAttribute('aria-expanded', si);
    if (si) { hallar(); ubicar(); }
  }

  campo.addEventListener('focus', () => mostrar(true));
  campo.addEventListener('click', () => { if (lista.hidden) mostrar(true); });
  campo.addEventListener('input', () => mostrar(true));
  campo.addEventListener('blur', () => mostrar(false));
  addEventListener('resize', () => { if (!lista.hidden) ubicar(); });
  lista.addEventListener('mousedown', (e) => e.preventDefault()); // el campo no pierde el foco antes del clic
  lista.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const { pregunta } = hallados[+a.id.slice(2)];
    if (pregunta) { // la respuesta esta en esta misma pagina
      e.preventDefault();
      pregunta.open = true;
      pregunta.scrollIntoView({ block: 'center' });
    }
    campo.blur();
  });
  campo.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !lista.hidden) { e.preventDefault(); mostrar(false); return; }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (lista.hidden) mostrar(true);
      else marcar(elegido < 0 && e.key === 'ArrowUp' ? -1 : elegido + (e.key === 'ArrowDown' ? 1 : -1));
    }
    if (e.key === 'Enter' && !lista.hidden && elegido >= 0) {
      e.preventDefault();
      e.stopImmediatePropagation();
      lista.querySelectorAll('a')[elegido].click();
    }
  });
  // Atajos: Ctrl K o la tecla /
  addEventListener('keydown', (e) => {
    const atajo = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k';
    if (!atajo && !(e.key === '/' && !e.target.closest('input, textarea'))) return;
    e.preventDefault();
    if (!$('dialog[open]')) campo.focus();
  });
}
