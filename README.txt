CONCAT WEB — PWA EXPERIMENTAL

Qué incluye:
- Aplicación web instalable (PWA) con manifest e icono.
- Caché de archivos de la interfaz para abrirla sin conexión después de la primera visita.
- Importación local de vídeos, imágenes y audio.
- Vista previa de vídeo e imagen.
- Línea de tiempo visual básica con pistas.
- Elemento de texto editable y ordenación/eliminación de clips.

Qué NO incluye todavía:
- No es una conversión completa del motor original de Concat.
- No exporta un vídeo MP4 final.
- No implementa todos los efectos, máscaras, keyframes, transiciones, subtítulos automáticos ni el motor Rust/FFmpeg original.
- Los archivos multimedia se mantienen en memoria durante la sesión; no se guardan permanentemente.

Cómo probar:
1. Sube el contenido de esta carpeta a un repositorio GitHub propio.
2. En GitHub abre Settings > Pages.
3. En Build and deployment elige Deploy from a branch, selecciona main y / (root), y guarda.
4. Abre la URL HTTPS de GitHub Pages desde Chrome en Android.
5. Menú de Chrome > Instalar aplicación (o Añadir a pantalla de inicio).

Importante:
- El service worker y la instalación PWA necesitan HTTPS o localhost. Abrir index.html directamente como archivo no permite instalar la PWA.
- La edición de vídeo en navegador consume memoria. En una tablet de 3 GB usa clips cortos y cierra otras pestañas.
- Este proyecto es independiente y experimental, no está afiliado al autor de Concat.

Relación con el proyecto original:
El Concat original usa Rust para el motor, FFmpeg para medios y Slint para su interfaz. Esta carpeta es una base web independiente; reutilizar el motor real requiere una adaptación específica a WebAssembly/Web APIs y revisar sus dependencias y licencias.
