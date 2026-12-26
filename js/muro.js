// Muro de imagenes: lo usa categorias.html para los artistas destacados
// Cada ladrillo lleva data-c con la clave que lo agrupa.
function enfocarMuro(muro, claves) {
  muro.classList.toggle('enfoque', !!claves);
  muro.querySelectorAll('.ladrillo').forEach((b) => b.classList.toggle('vivo', !!claves && claves.map(String).includes(b.dataset.c)));
}
function montarMuro(muro, alSalir = () => enfocarMuro(muro, null)) {
  muro.addEventListener('pointerover', (e) => { const b = e.target.closest('.ladrillo'); if (b && e.pointerType === 'mouse') enfocarMuro(muro, [b.dataset.c]); });
  muro.addEventListener('pointerleave', alSalir);
}
