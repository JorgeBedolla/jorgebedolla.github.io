/**
 * Cantidad máxima de proyectos visibles por página antes de activar la paginación.
 */
export const PROJECTS_PER_PAGE = 10;

/**
 * Listado de proyectos del portafolio (datos de ejemplo para mostrar el diseño
 * y la paginación cuando hay más de 10 elementos).
 *
 * Propiedades opcionales para redirección:
 * - `hasLink`: boolean. Si es `true` y `url` tiene valor, la tarjeta se vuelve clicable.
 * - `url`: ruta interna (ej. `'/contacto'`, `'/'`) o URL externa (ej. `'https://...'`).
 * - `linkText`: texto corto del indicador de enlace (opcional).
 * - `isExternal`: boolean opcional para forzar enlace externo (`true`) o interno (`false`).
 */
export const projects = [
  {
    id: 'proyecto-1',
    title: 'Portafolio Web Personal',
    description:
      'Sitio web responsivo desarrollado con React y Vite, enrutamiento por hash y slider automático optimizado para GitHub Pages.',
    image: '/images/slider/webDevelop.jpg',
    imageAlt: 'Vista representativa de desarrollo web',
    hasLink: true,
    url: 'https://github.com/JorgeBedolla/jorgebedolla.github.io',
    linkText: 'Ver repositorio',
  },
  {
    id: 'proyecto-2',
    title: 'Aplicación Multiplataforma de Tareas',
    description:
      'Gestión de pendientes con sincronización local, filtros por estado e interfaz adaptable para móvil, tablet y escritorio.',
    image: '/images/slider/multiplatform.png',
    imageAlt: 'Vista representativa de solución multiplataforma',
    hasLink: true,
    url: '/contacto',
    linkText: 'Solicitar más información',
  },
  {
    id: 'proyecto-3',
    title: 'Dashboard de Analítica de Inventario de Cómputo',
    description:
      'CRUD interactivo en frontend respaldado por archivo de texto (.txt) con tabla de equipos y gráficas analíticas filtrables por marca, asignación, garantías y modelo.',
    image: '/images/slider/ReactLogo.jpg',
    imageAlt: 'Vista representativa de dashboard de analítica en React',
    hasLink: true,
    url: '/proyectos/inventario',
    linkText: 'Abrir demo',
  },
  {
    id: 'proyecto-4',
    title: 'Catálogo Digital de Productos',
    description:
      'Listado filtrable por categoría con tarjetas responsivas, búsqueda instantánea y carga rápida de imágenes.',
    image: '/images/slider/webDevelop.jpg',
    imageAlt: 'Vista representativa de catálogo web',
    hasLink: false,
  },
  {
    id: 'proyecto-5',
    title: 'Landing Page Corporativa',
    description:
      'Página de presentación orientada a conversión, diseño limpio, accesibilidad básica y optimización de rendimiento.',
    image: '/images/slider/multiplatform.png',
    imageAlt: 'Vista representativa de diseño multiplataforma',
    hasLink: false,
  },
  {
    id: 'proyecto-6',
    title: 'Agenda de Citas Web',
    description:
      'Interfaz intuitiva para programar reservas, consultar disponibilidad por fecha y administrar recordatorios.',
    image: '/images/slider/ReactLogo.jpg',
    imageAlt: 'Vista representativa de aplicación React',
    hasLink: false,
  },
  {
    id: 'proyecto-7',
    title: 'Blog Técnico Minimalista',
    description:
      'Plataforma de artículos con lectura cómoda, estructura semántica y adaptación automática a distintos tamaños de pantalla.',
    image: '/images/slider/webDevelop.jpg',
    imageAlt: 'Vista representativa de blog web',
    hasLink: false,
  },
  {
    id: 'proyecto-8',
    title: 'Gestor de Inventario Ligero',
    description:
      'Herramienta para controlar entradas, salidas y existencias mínimas desde el navegador con vistas claras y rápidas.',
    image: '/images/slider/multiplatform.png',
    imageAlt: 'Vista representativa de sistema multiplataforma',
    hasLink: false,
  },
  {
    id: 'proyecto-9',
    title: 'Clon de Reproductor Multimedia',
    description:
      'Interfaz de control de reproducción con lista dinámica, barra de progreso y navegación por teclado.',
    image: '/images/slider/ReactLogo.jpg',
    imageAlt: 'Vista representativa de interfaz interactiva en React',
    hasLink: false,
  },
  {
    id: 'proyecto-10',
    title: 'Buscador de Clima Responsivo',
    description:
      'Consulta del pronóstico actual por ciudad con presentación clara de temperatura, humedad y estado del tiempo.',
    image: '/images/slider/webDevelop.jpg',
    imageAlt: 'Vista representativa de aplicación web',
    hasLink: false,
  },
  {
    id: 'proyecto-11',
    title: 'Calculadora de Presupuestos',
    description:
      'Aplicación práctica para estimar costos de proyectos, desglosar partidas y visualizar totales en tiempo real.',
    image: '/images/slider/multiplatform.png',
    imageAlt: 'Vista representativa de herramienta multiplataforma',
    hasLink: false,
  },
  {
    id: 'proyecto-12',
    title: 'Galería Fotográfica Interactiva',
    description:
      'Colección de imágenes optimizada con transiciones suaves, soporte táctil y diseño equilibrado en cualquier dispositivo.',
    image: '/images/slider/ReactLogo.jpg',
    imageAlt: 'Vista representativa de galería en React',
    hasLink: false,
  },
];
