import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, MapPin, Search } from "lucide-react";
import { BRAND_MEDIA } from "../assets/media.js";
import { restaurantApi } from "../services/restaurantApi.js";
import { HIGHLIGHTS, SITE_CONFIG } from "../utils/siteConfig.js";

export function HomePage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    restaurantApi
      .getCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  function handleSearch(e) {
    e.preventDefault();
    const cleaned = query.trim();
    navigate(cleaned ? `/menu?q=${encodeURIComponent(cleaned)}` : "/menu");
  }

  return (
    <>
      {/* Hero section — preserved layout, photography & OKLCH tokens */}
      <section className="home-hero">
        <img
          src={BRAND_MEDIA.heroTable}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          className="home-hero__bg"
        />
        <div className="home-hero__scrim" aria-hidden="true" />

        <div className="container">
          <h1 className="home-hero__title">Good food. Great moments.</h1>
          <p className="home-hero__town">
            <MapPin size={16} aria-hidden="true" />
            {SITE_CONFIG.name}, {SITE_CONFIG.town}
          </p>

          <form onSubmit={handleSearch} role="search" className="hero-search">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search for a dish"
              placeholder="Search for biryani, dosa, paneer…"
            />
            <button type="submit" className="btn btn--highlight">
              <Search size={16} aria-hidden="true" />
              Search
            </button>
          </form>

          <div className="action-grid">
            <Link to="/menu" className="action-card">
              <div className="action-card__content">
                <span className="action-card__title">Order food</span>
                <span className="action-card__text">Pick your dishes</span>
                <span className="action-card__arrow">
                  <ArrowRight size={20} aria-hidden="true" />
                </span>
              </div>
              <img
                src={BRAND_MEDIA.fallbackCategory}
                alt=""
                width="480"
                height="480"
                className="action-card__img"
              />
            </Link>

            <Link to="/reservations" className="action-card">
              <div className="action-card__content">
                <span className="action-card__title">Book a table</span>
                <span className="action-card__text">Dine in with your family</span>
                <span className="action-card__arrow">
                  <ArrowRight size={20} aria-hidden="true" />
                </span>
              </div>
              <img
                src={BRAND_MEDIA.cardTable}
                alt=""
                width="480"
                height="480"
                className="action-card__img"
              />
            </Link>

            <Link to="/catering" className="action-card">
              <div className="action-card__content">
                <span className="action-card__title">Catering</span>
                <span className="action-card__text">For weddings and functions</span>
                <span className="action-card__arrow">
                  <ArrowRight size={20} aria-hidden="true" />
                </span>
              </div>
              <img
                src={BRAND_MEDIA.cardCatering}
                alt=""
                width="480"
                height="480"
                className="action-card__img"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* What's on your mind? — 17 real categories from PostgreSQL */}
      <section className="section-pad" aria-label="Menu categories">
        <div className="container">
          <h2 className="section-heading">What&apos;s on your mind?</h2>
          <div className="category-rail-wrap">
            <ul className="category-rail no-scrollbar">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <Link
                    to={`/menu?category=${encodeURIComponent(cat.name)}`}
                    className="cat-pill-card"
                  >
                    <span className="cat-pill-card__img-wrap">
                      <img
                        src={cat.image_url || BRAND_MEDIA.fallbackCategory}
                        alt={cat.name}
                        loading="lazy"
                        className="cat-pill-card__img"
                      />
                    </span>
                    <span className="cat-pill-card__label">{cat.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Why guests choose Sneha — continuous marquee respecting reduced motion */}
      <section aria-label="Why guests choose us" style={{ paddingBottom: "4rem" }}>
        <div className="container">
          <h2 className="section-heading">Why guests choose Sneha</h2>
        </div>

        <div className="highlights-marquee no-scrollbar">
          <div className="highlights-track" data-testid="highlights-track">
            <ul className="highlights-list">
              {HIGHLIGHTS.map((h) => (
                <li key={h.id} className="highlight-card">
                  <span className="highlight-card__bar" aria-hidden="true" />
                  <p className="highlight-card__title">{h.title}</p>
                  <p className="highlight-card__text">{h.text}</p>
                </li>
              ))}
            </ul>
            <ul className="highlights-list" aria-hidden="true">
              {HIGHLIGHTS.map((h) => (
                <li key={`dup-${h.id}`} className="highlight-card">
                  <span className="highlight-card__bar" aria-hidden="true" />
                  <p className="highlight-card__title">{h.title}</p>
                  <p className="highlight-card__text">{h.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
