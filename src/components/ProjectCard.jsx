import { useState } from 'react';
import { Link } from '../router/RouterContext.jsx';

function isExternalUrl(rawUrl) {
  return /^(https?:\/\/|mailto:|tel:)/i.test(rawUrl) || rawUrl.startsWith('//');
}

/**
 * Tarjeta responsiva para mostrar un proyecto individual:
 * imagen a la izquierda, título y descripción corta a la derecha.
 * Si `hasLink` es true y existe `url`, la tarjeta redirige a una ruta
 * interna del sitio (mediante Link) o a un sitio externo (nueva pestaña).
 */
function ProjectCard({ project }) {
  const [imageError, setImageError] = useState(false);

  const showImage = Boolean(project.image) && !imageError;
  const rawUrl = typeof project.url === 'string' ? project.url.trim() : '';
  const shouldRenderLink = Boolean(project.hasLink) && rawUrl.length > 0;
  const isExternal =
    typeof project.isExternal === 'boolean'
      ? project.isExternal
      : isExternalUrl(rawUrl);

  const linkLabel =
    project.linkText ?? (isExternal ? 'Visitar sitio' : 'Ver más');

  const content = (
    <>
      <div className="project-card-media">
        {showImage ? (
          <img
            src={project.image}
            alt={project.imageAlt ?? project.title}
            className="project-card-image"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="project-card-fallback" aria-hidden="true">
            <span>{project.title?.charAt(0)?.toUpperCase() ?? 'P'}</span>
          </div>
        )}
      </div>

      <div className="project-card-body">
        <h2 className="project-card-title">{project.title}</h2>
        <p className="project-card-description">{project.description}</p>
        {shouldRenderLink && (
          <span className="project-card-link-label">
            {linkLabel}
            <span aria-hidden="true">{isExternal ? ' ↗' : ' →'}</span>
          </span>
        )}
      </div>
    </>
  );

  if (shouldRenderLink) {
    return (
      <article className="project-card project-card--link">
        {isExternal ? (
          <a
            href={rawUrl}
            className="project-card-anchor"
            target="_blank"
            rel="noopener noreferrer"
          >
            {content}
          </a>
        ) : (
          <Link to={rawUrl} className="project-card-anchor" activeClassName="">
            {content}
          </Link>
        )}
      </article>
    );
  }

  return <article className="project-card">{content}</article>;
}

export default ProjectCard;
