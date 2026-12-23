import { useEffect, useMemo, useRef, useState } from 'react';
import ProjectCard from './ProjectCard.jsx';
import {
  PROJECTS_PER_PAGE,
  projects as defaultProjects,
} from '../data/projectsData.js';

function getPageItems(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const items = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) items.push('ellipsis-start');
  for (let page = start; page <= end; page += 1) {
    items.push(page);
  }
  if (end < totalPages - 1) items.push('ellipsis-end');

  items.push(totalPages);
  return items;
}

/**
 * Listado de proyectos con paginación automática cuando hay más de 10 elementos.
 */
function ProjectList({
  projects = defaultProjects,
  itemsPerPage = PROJECTS_PER_PAGE,
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const wrapperRef = useRef(null);

  const safePerPage = Math.max(1, itemsPerPage);
  const totalPages = Math.max(1, Math.ceil(projects.length / safePerPage));

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const activePage = Math.min(currentPage, totalPages);

  const visibleProjects = useMemo(() => {
    const startIndex = (activePage - 1) * safePerPage;
    return projects.slice(startIndex, startIndex + safePerPage);
  }, [projects, activePage, safePerPage]);

  const pageItems = useMemo(
    () => getPageItems(activePage, totalPages),
    [activePage, totalPages]
  );

  const handlePageChange = (page) => {
    const nextPage = Math.min(Math.max(1, page), totalPages);
    if (nextPage === activePage) return;

    setCurrentPage(nextPage);

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    wrapperRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  if (projects.length === 0) {
    return (
      <div className="projects-empty">
        <p>Aún no hay proyectos registrados para mostrar.</p>
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className="projects-wrapper">
      <div className="projects-list" aria-label="Lista de proyectos">
        {visibleProjects.map((project, index) => (
          <ProjectCard
            key={project.id ?? `${project.title}-${index}`}
            project={project}
          />
        ))}
      </div>

      {projects.length > safePerPage && (
        <nav className="pagination" aria-label="Paginación de proyectos">
          <button
            type="button"
            className="pagination-btn"
            onClick={() => handlePageChange(activePage - 1)}
            disabled={activePage === 1}
            aria-label="Página anterior"
          >
            Anterior
          </button>

          <div className="pagination-pages">
            {pageItems.map((item) =>
              typeof item === 'number' ? (
                <button
                  key={item}
                  type="button"
                  className={`pagination-btn pagination-number ${
                    item === activePage ? 'is-active' : ''
                  }`}
                  onClick={() => handlePageChange(item)}
                  aria-current={item === activePage ? 'page' : undefined}
                  aria-label={`Ir a la página ${item}`}
                >
                  {item}
                </button>
              ) : (
                <span key={item} className="pagination-ellipsis" aria-hidden="true">
                  …
                </span>
              )
            )}
          </div>

          <button
            type="button"
            className="pagination-btn"
            onClick={() => handlePageChange(activePage + 1)}
            disabled={activePage === totalPages}
            aria-label="Página siguiente"
          >
            Siguiente
          </button>
        </nav>
      )}
    </div>
  );
}

export default ProjectList;
