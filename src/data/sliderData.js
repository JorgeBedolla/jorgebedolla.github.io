/**
 * Intervalo de cambio automático del slider en milisegundos.
 */
export const SLIDER_INTERVAL_MS = 5000;

/**
 * Diapositivas del slider del portafolio.
 * Coloca tus imágenes en `public/images/slider/` con estos nombres
 * o actualiza la propiedad `image` de cada elemento.
 */
export const portfolioSlides = [
  {
    id: 'slide-1',
    image: '/images/slider/webDevelop.jpg',
    badge: 'Portafolio',
    title: 'Diseño y Desarrollo Web',
    description:
      'Construcción de interfaces modernas, rápidas y adaptables a móvil, tablet y escritorio.',
    ctaText: 'Ver proyectos',
    ctaTo: '/proyectos',
  },
  {
    id: 'slide-2',
    image: '/images/slider/multiplatform.png',
    badge: 'Experiencia Responsiva',
    title: 'Soluciones Multiplataforma',
    description:
      'Experiencias web enfocadas en usabilidad, rendimiento y diseño limpio en cualquier pantalla.',
    ctaText: 'Contacto',
    ctaTo: '/contacto',
  },
  {
    id: 'slide-3',
    image: '/images/slider/ReactLogo.jpg',
    badge: 'Desarrollo Frontend',
    title: 'Proyectos con React y Vite',
    description:
      'Arquitectura modular lista para escalar y publicar en la web.',
    ctaText: 'Explorar proyectos',
    ctaTo: '/proyectos',
  },
];
