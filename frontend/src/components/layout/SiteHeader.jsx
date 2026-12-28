import { useState } from "react";
import { NavLink, Link, useLocation } from "react-router-dom";
import { Menu, ShoppingBag, X } from "lucide-react";
import { BRAND_MEDIA } from "../../assets/media.js";
import { useCart } from "../../hooks/useCart.jsx";
import { SITE_CONFIG } from "../../utils/siteConfig.js";

const NAV_ITEMS = [
  { to: "/", label: "Home", end: true },
  { to: "/location", label: "Location" },
  { to: "/menu", label: "Menu" },
  { to: "/reservations", label: "Book a table" },
  { to: "/catering", label: "Catering" },
  { to: "/admin", label: "Admin" },
];

export function SiteHeader() {
  const location = useLocation();
  const isHome = location.pathname === "/";
  const { itemCount, setDrawerOpen } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className={`site-header ${isHome && !mobileOpen ? "site-header--overlay" : ""}`}>
      <div className="container site-header__inner">
        <Link to="/" className="site-header__brand" aria-label={SITE_CONFIG.name}>
          <img
            src={BRAND_MEDIA.logoLight}
            alt={SITE_CONFIG.name}
            className="site-header__logo"
          />
        </Link>

        <nav className="site-header__nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="site-header__actions">
          {itemCount > 0 && (
            <button
              type="button"
              className="cart-trigger"
              onClick={() => setDrawerOpen(true)}
              aria-label={`View order (${itemCount} items)`}
            >
              <ShoppingBag size={16} aria-hidden="true" />
              <span>Order</span>
              <span className="cart-trigger__badge">{itemCount}</span>
            </button>
          )}
          <button
            type="button"
            className="mobile-menu-btn"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav className="mobile-nav" aria-label="Mobile navigation">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/contact" onClick={() => setMobileOpen(false)}>
            Contact
          </NavLink>
        </nav>
      )}
    </header>
  );
}
