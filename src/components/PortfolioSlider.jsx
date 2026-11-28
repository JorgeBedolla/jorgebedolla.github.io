import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '../router/RouterContext.jsx';
import { SLIDER_INTERVAL_MS, portfolioSlides } from '../data/sliderData.js';

const SWIPE_THRESHOLD_PX = 40;

/**
 * Slider automático con imagen de fondo y texto superpuesto.
 */
function PortfolioSlider({
  slides = portfolioSlides,
  intervalMs = SLIDER_INTERVAL_MS,
  autoPlay = true,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const touchStartXRef = useRef(null);

  const totalSlides = slides.length;

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (event) => setPrefersReducedMotion(event.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const goToSlide = useCallback(
    (index) => {
      if (totalSlides === 0) return;
      const normalizedIndex = ((index % totalSlides) + totalSlides) % totalSlides;
      setActiveIndex(normalizedIndex);
    },
    [totalSlides]
  );

  const goToNext = useCallback(() => {
    goToSlide(activeIndex + 1);
  }, [activeIndex, goToSlide]);

  const goToPrev = useCallback(() => {
    goToSlide(activeIndex - 1);
  }, [activeIndex, goToSlide]);

  useEffect(() => {
    if (!autoPlay || isPaused || prefersReducedMotion || totalSlides <= 1) {
      return undefined;
    }

    const timerId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % totalSlides);
    }, intervalMs);

    return () => window.clearInterval(timerId);
  }, [autoPlay, isPaused, prefersReducedMotion, totalSlides, intervalMs]);

  if (totalSlides === 0) {
    return null;
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      goToNext();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      goToPrev();
    }
  };

  const handleTouchStart = (event) => {
    touchStartXRef.current = event.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (event) => {
    if (touchStartXRef.current === null) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartXRef.current;
    const deltaX = touchStartXRef.current - endX;
    touchStartXRef.current = null;

    if (Math.abs(deltaX) < SWIPE_THRESHOLD_PX) return;
    if (deltaX > 0) {
      goToNext();
    } else {
      goToPrev();
    }
  };

  return (
    <section
      className="portfolio-slider"
      aria-roledescription="carousel"
      aria-label="Slider destacado del portafolio"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="slider-track"
        style={{ transform: `translateX(-${activeIndex * 100}%)` }}
      >
        {slides.map((slide, index) => (
          <article
            key={slide.id ?? index}
            className="slider-slide"
            aria-hidden={index !== activeIndex}
            style={
              slide.image
                ? { backgroundImage: `url("${slide.image}")` }
                : undefined
            }
          >
            <div className="slider-overlay" />
            <div className="slider-content">
              {slide.badge && <span className="slider-badge">{slide.badge}</span>}
              {slide.title && <h2 className="slider-title">{slide.title}</h2>}
              {slide.description && (
                <p className="slider-description">{slide.description}</p>
              )}
              {slide.ctaText && slide.ctaTo && (
                <div className="slider-actions">
                  <Link
                    to={slide.ctaTo}
                    className="slider-cta"
                    activeClassName=""
                    tabIndex={index === activeIndex ? 0 : -1}
                  >
                    {slide.ctaText}
                  </Link>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      {totalSlides > 1 && (
        <>
          <button
            type="button"
            className="slider-arrow slider-arrow-prev"
            onClick={goToPrev}
            aria-label="Diapositiva anterior"
          >
            <span aria-hidden="true">&#8249;</span>
          </button>

          <button
            type="button"
            className="slider-arrow slider-arrow-next"
            onClick={goToNext}
            aria-label="Siguiente diapositiva"
          >
            <span aria-hidden="true">&#8250;</span>
          </button>

          <div className="slider-dots" role="tablist" aria-label="Seleccionar diapositiva">
            {slides.map((slide, index) => (
              <button
                key={slide.id ?? index}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Ir a la diapositiva ${index + 1}`}
                className={`slider-dot ${index === activeIndex ? 'is-active' : ''}`}
                onClick={() => goToSlide(index)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default PortfolioSlider;
