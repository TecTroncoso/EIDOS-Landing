# EIDOS Studio

Landing page estática para EIDOS Studio: desarrollo web, diseño gráfico y agentes de IA.

## Estructura del proyecto

```text
EIDOS/
├── index.html              # Contenido, metadatos SEO y datos estructurados
├── robots.txt              # Permiso de rastreo para buscadores
├── assets/
│   ├── css/
│   │   └── styles.css      # Estilos, animaciones y diseño responsive
│   └── js/
│       └── main.js         # Datos e interactividad de la página
└── README.md               # Documentación del proyecto
```

Las ilustraciones y los iconos SVG se mantienen integrados en el HTML o se generan desde JavaScript. Las tipografías se cargan desde Google Fonts.

## Ejecutar en local

No requiere instalación, dependencias ni compilación.

Puedes abrir `index.html` directamente en el navegador o iniciar un servidor local desde la raíz del proyecto:

```bash
python -m http.server 8000
```

Después abre `http://localhost:8000`.

## SEO

El proyecto incluye metadatos de indexación, URL canónica, Open Graph, Twitter Cards, encabezados optimizados, datos estructurados Schema.org para la empresa, el sitio, la página y las preguntas frecuentes, descripciones accesibles para las ilustraciones y contenido alternativo sin JavaScript. `robots.txt` permite el rastreo de la web y excluye los directorios de desarrollo.

Cuando el dominio definitivo esté disponible:

1. Sustituye la URL canónica relativa de `index.html` por la URL pública absoluta.
2. Añade `og:url`, una imagen social de 1200 × 630 px y su respectiva `og:image`.
3. Crea `sitemap.xml` con la URL pública y añade su dirección a `robots.txt`.

## Personalización

- **Contenido y secciones:** `index.html`
- **Colores, tipografías y layout:** variables al inicio de `assets/css/styles.css`
- **Proyectos, testimonios, precios y simulaciones:** `assets/js/main.js`

> El formulario de contacto y la agenda funcionan actualmente como simulaciones frontend; no envían información a un backend ni a un calendario real.
