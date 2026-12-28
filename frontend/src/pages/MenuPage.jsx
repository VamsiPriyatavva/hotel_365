import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Minus, Plus, Search, ShoppingBag } from "lucide-react";
import { BRAND_MEDIA } from "../assets/media.js";
import { VegBadge } from "../components/common/FormParts.jsx";
import { PageIntro } from "../components/common/PageIntro.jsx";
import { useCart } from "../hooks/useCart.jsx";
import { restaurantApi } from "../services/restaurantApi.js";
import { formatRupees } from "../utils/siteConfig.js";

export function MenuPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { cart, changeItem, itemCount, setDrawerOpen } = useCart();

  const activeCategory = searchParams.get("category") || "all";
  const activeQuery = searchParams.get("q") || "";
  const activeDiet = searchParams.get("diet") || "all";

  useEffect(() => {
    restaurantApi
      .getCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    const params = {};
    if (activeCategory !== "all") params.category = activeCategory;
    if (activeQuery.trim()) params.q = activeQuery.trim();
    if (activeDiet === "veg") params.veg = true;
    if (activeDiet === "nonveg") params.veg = false;

    restaurantApi
      .getMenuItems(params)
      .then((rows) => {
        if (!cancelled) setItems(rows);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || "Could not load menu.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeCategory, activeQuery, activeDiet]);

  function updateParam(key, value) {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "all") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  }

  return (
    <>
      <PageIntro
        title="Menu"
        text="Every dish is freshly prepared in our Singarayakonda kitchen. Pick your dishes and place your order or send it on WhatsApp."
      />

      <div className="menu-toolbar">
        <div className="container">
          <div className="menu-toolbar__row">
            <div className="menu-search-box">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={activeQuery}
                onChange={(e) => updateParam("q", e.target.value)}
                placeholder="Search biryani, dosa, paneer…"
                aria-label="Search dishes"
              />
            </div>

            <div className="segmented" role="group" aria-label="Dietary filter">
              <button
                type="button"
                className={activeDiet === "all" ? "active" : ""}
                onClick={() => updateParam("diet", "all")}
              >
                All
              </button>
              <button
                type="button"
                className={activeDiet === "veg" ? "active" : ""}
                onClick={() => updateParam("diet", "veg")}
              >
                Veg
              </button>
              <button
                type="button"
                className={activeDiet === "nonveg" ? "active" : ""}
                onClick={() => updateParam("diet", "nonveg")}
              >
                Non-veg
              </button>
            </div>
          </div>

          <div className="cat-chips no-scrollbar" role="tablist" aria-label="Menu sections">
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === "all"}
              className={`cat-chip ${activeCategory === "all" ? "active" : ""}`}
              onClick={() => updateParam("category", "all")}
            >
              All sections
            </button>
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat.name || activeCategory === cat.slug}
                className={`cat-chip ${
                  activeCategory === cat.name || activeCategory === cat.slug ? "active" : ""
                }`}
                onClick={() => updateParam("category", cat.name)}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      <section className="container section-pad">
        {error && <p className="form-alert">{error}</p>}

        {loading ? (
          <p style={{ color: "var(--muted-foreground)", fontWeight: 700, textAlign: "center", padding: "3rem 0" }}>
            Loading menu…
          </p>
        ) : items.length === 0 ? (
          <div className="card" style={{ textAlign: "center", padding: "3rem 1.5rem" }}>
            <p style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800 }}>No dish matches.</p>
            <p style={{ color: "var(--muted-foreground)", marginTop: "0.4rem" }}>
              Try clearing your search or choosing another section.
            </p>
            <button
              type="button"
              className="btn btn--primary"
              style={{ marginTop: "1rem" }}
              onClick={() => setSearchParams({}, { replace: true })}
            >
              Show all dishes
            </button>
          </div>
        ) : (
          <>
            <p style={{ margin: 0, fontSize: "0.88rem", color: "var(--muted-foreground)", fontWeight: 600 }}>
              Showing <strong>{items.length}</strong> {items.length === 1 ? "dish" : "dishes"}
            </p>
            <ul className="dish-grid">
              {items.map((item) => {
                const qty = cart[item.id] || 0;
                return (
                  <li key={item.id} className="dish-card">
                    <div className="dish-card__media">
                      <img
                        src={item.image_url || BRAND_MEDIA.fallbackCategory}
                        alt={item.name}
                        width="480"
                        height="360"
                        loading="lazy"
                        className="dish-card__img"
                      />
                      <div className="dish-card__action">
                        {qty === 0 ? (
                          <button
                            type="button"
                            className="add-btn"
                            aria-label={`Add ${item.name}`}
                            onClick={() => changeItem(item.id, 1)}
                          >
                            Add
                          </button>
                        ) : (
                          <div className="qty-stepper">
                            <button
                              type="button"
                              aria-label={`Remove one ${item.name}`}
                              onClick={() => changeItem(item.id, -1)}
                            >
                              <Minus size={15} />
                            </button>
                            <span aria-live="polite">{qty}</span>
                            <button
                              type="button"
                              aria-label={`Add one more ${item.name}`}
                              onClick={() => changeItem(item.id, 1)}
                            >
                              <Plus size={15} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="dish-card__body">
                      <h3 className="dish-card__name">{item.name}</h3>
                      <p className="dish-card__price">
                        <VegBadge veg={item.veg} />
                        <span>{formatRupees(item.price)}</span>
                      </p>
                      <p className="dish-card__desc">{item.description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </section>

      {itemCount > 0 && (
        <div
          className="no-print"
          style={{
            position: "fixed",
            bottom: "1rem",
            left: "50%",
            transform: "translateX(-50%)",
            zIndex: 35,
          }}
        >
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="btn btn--primary btn--pill btn--lg"
            style={{ boxShadow: "var(--shadow-lg)" }}
          >
            <ShoppingBag size={18} />
            View order ({itemCount})
          </button>
        </div>
      )}
    </>
  );
}
