# makadown.github.io

Portafolio y CV interactivo bilingüe (**ES / EN**) de **Mario Arturo Serrano Flores** — Ingeniero de Software y Analista e Investigador de Sistemas TI con más de 20 años de experiencia.

## Arquitectura

Sitio estático puro (sin paso de compilación) listo para GitHub Pages:

- `index.html`: Estructura semántica y SEO.
- `css/styles.css`: Diseño responsivo, modo claro/oscuro y hoja de estilos `@media print` para exportar a PDF.
- `js/app.js`: Renderizado dinámico desde JSON, selector de idioma (`es` / `en`), filtros de proyectos y tema.
- `data/cv.json`: Única fuente de verdad para perfil, stack, proyectos, experiencia, educación, certificaciones e idiomas.
- `assets/`: Foto de perfil y capturas de proyectos activos.

## Cómo agregar nuevos proyectos (Abasto, TI, Demos)

Edita `data/cv.json` y agrega un nuevo objeto dentro del arreglo `"projects"`. Las categorías disponibles son `"abasto"`, `"ti"` y `"demos"` (un proyecto puede pertenecer a más de una):

```json
{
  "id": "mi-proyecto-abasto",
  "type": "case-study",
  "categories": ["abasto", "ti"],
  "year": "2026",
  "title": {
    "es": "Automatización de Pedidos Mensuales de Abasto",
    "en": "Monthly Supply Chain Order Automation"
  },
  "organization": "IMSS Bienestar",
  "description": {
    "es": "Descripción breve del reto y solución implementada.",
    "en": "Brief description of the challenge and implemented solution."
  },
  "highlights": {
    "es": ["Logro o métrica clave 1", "Logro o métrica clave 2"],
    "en": ["Key achievement or metric 1", "Key achievement or metric 2"]
  },
  "tech": ["Power Automate", "SharePoint", "Python"],
  "image": null,
  "links": []
}
```

- Si el proyecto es empresarial/privado, deja `"links": []` y se mostrará automáticamente la etiqueta *Código privado / institucional*.
- Si tiene captura de pantalla, guarda la imagen en `assets/` y pon `"image": "assets/mi-imagen.png"`.

## Vista previa local

Como los datos se cargan mediante `fetch('./data/cv.json')`, abre el sitio con cualquier servidor estático local:

```bash
# Con Python
python -m http.server 8080

# O con Node.js
npx serve .
```

Luego visita `http://localhost:8080`.
