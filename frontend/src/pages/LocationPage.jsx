import { Clock, MapPin, Navigation, Phone } from "lucide-react";
import { PageIntro } from "../components/common/PageIntro.jsx";
import { SITE_CONFIG } from "../utils/siteConfig.js";

export function LocationPage() {
  const mapsKey = import.meta.env.VITE_GOOGLE_MAPS_BROWSER_KEY || "";
  const embedSrc = mapsKey
    ? `https://www.google.com/maps/embed/v1/place?${new URLSearchParams({
        key: mapsKey,
        q: SITE_CONFIG.mapsQuery,
        zoom: "16",
      }).toString()}`
    : "";

  return (
    <>
      <PageIntro title="Location" text={`Find us in ${SITE_CONFIG.town}.`} />

      <section className="surface-muted">
        <div className="container location-grid">
          <div className="card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <MapPin size={28} style={{ color: "var(--primary)" }} aria-hidden="true" />
            <div>
              <h2 style={{ margin: 0, fontSize: "1.35rem", fontWeight: 800 }}>Address</h2>
              <p style={{ margin: "0.45rem 0 0", color: "var(--muted-foreground)", lineHeight: 1.5 }}>
                {SITE_CONFIG.address}
              </p>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.92rem" }}>
              <Clock size={16} style={{ color: "var(--primary)" }} />
              <span>Open daily: {SITE_CONFIG.hours}</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.92rem" }}>
              <Phone size={16} style={{ color: "var(--primary)" }} />
              <a href={`tel:${SITE_CONFIG.phoneDial}`}>{SITE_CONFIG.phoneDisplay}</a>
            </div>
            <a
              href={SITE_CONFIG.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--primary"
              style={{ marginTop: "auto" }}
            >
              <Navigation size={16} />
              Get directions
            </a>
          </div>

          <div className="card" style={{ padding: 0, overflow: "hidden", minHeight: "360px", display: "flex" }}>
            {embedSrc ? (
              <iframe
                title={`${SITE_CONFIG.name} map`}
                src={embedSrc}
                style={{ width: "100%", height: "100%", minHeight: "360px", border: 0 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : (
              <div
                style={{
                  flex: 1,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  padding: "2rem",
                  background: "var(--home-surface)",
                }}
              >
                <MapPin size={36} style={{ color: "var(--primary)" }} />
                <p style={{ margin: "0.75rem 0 0.25rem", fontWeight: 800, fontSize: "1.1rem" }}>
                  {SITE_CONFIG.name}
                </p>
                <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--muted-foreground)", maxWidth: "24rem" }}>
                  Set <code>VITE_GOOGLE_MAPS_BROWSER_KEY</code> in <code>frontend/.env</code> to
                  enable the embedded map, or open directly in Google Maps below.
                </p>
                <a
                  href={SITE_CONFIG.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--outline"
                  style={{ marginTop: "1rem" }}
                >
                  Open Google Maps
                </a>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
