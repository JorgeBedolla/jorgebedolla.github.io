import { useEffect, useState } from 'react';
import { Link, useRouter } from '../router/RouterContext.jsx';

/**
 * Ruta pública del icono mostrado en el Header junto al nombre.
 * Coloca tu archivo en `public/icons/header-icon.png` (o actualiza esta ruta).
 */
const BRAND_ICON_PATH = '/icons/header-icon.png';

function Header() {
  const { currentPath } = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [iconError, setIconError] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [currentPath]);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="brand" activeClassName="" onClick={closeMenu}>
          {!iconError && (
            <img
              src={BRAND_ICON_PATH}
              alt=""
              className="brand-icon"
              width="32"
              height="32"
              onError={() => setIconError(true)}
            />
          )}
          <span className="brand-name">Jorge Bedolla</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          aria-label={menuOpen ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className={`menu-toggle-bar ${menuOpen ? 'is-open' : ''}`} />
          <span className={`menu-toggle-bar ${menuOpen ? 'is-open' : ''}`} />
          <span className={`menu-toggle-bar ${menuOpen ? 'is-open' : ''}`} />
        </button>

        <nav
          id="main-navigation"
          className={`nav ${menuOpen ? 'is-open' : ''}`}
          aria-label="Navegación principal"
        >
          <Link to="/" className="nav-link" onClick={closeMenu}>
            Inicio
          </Link>
          <Link to="/proyectos" className="nav-link" onClick={closeMenu}>
            Proyectos
          </Link>
          <Link to="/contacto" className="nav-link" onClick={closeMenu}>
            Contacto
          </Link>
        </nav>
      </div>
    </header>
  );
}

export default Header;
