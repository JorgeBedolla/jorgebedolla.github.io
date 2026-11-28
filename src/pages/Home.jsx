import { Link } from '../router/RouterContext.jsx';
import PortfolioSlider from '../components/PortfolioSlider.jsx';


/* <PortfolioSlider />

      <div className="hero-intro">
        <h1>Bienvenido a mi Portafolio</h1>
        <p>
          Estructura inicial de proyecto React con enrutamiento por hash listo
          para publicarse en GitHub Pages.
        </p>
        <div className="page-actions">
          <Link to="/proyectos" className="btn-primary">
            Ver proyectos
          </Link>
          <Link to="/contacto" className="btn-secondary">
            Contacto
          </Link>
        </div>
      </div>
      */
function Home() {
  return (
    <section className="page-section">
      
      <img src="/whois.jpg" alt="Banner principal" />
    </section>
  );
}

export default Home;
