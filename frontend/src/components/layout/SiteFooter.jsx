import { useLocation } from "react-router-dom";
import { MessageCircle, Phone } from "lucide-react";
import { SITE_CONFIG, whatsappUrl } from "../../utils/siteConfig.js";

export function SiteFooter() {
  const { pathname } = useLocation();
  const showContact = !pathname.startsWith("/admin");

  return (
    <footer className="site-footer no-print">
      <div className="container site-footer__inner">
        <div>
          <p className="site-footer__title">{SITE_CONFIG.name}</p>
          <p className="site-footer__meta">
            {SITE_CONFIG.tagline} · {SITE_CONFIG.town}
          </p>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {showContact && (
            <>
              <h2 style={{ margin: 0, fontSize: "1.05rem", fontWeight: 800 }}>Contact</h2>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
                <a href={`tel:${SITE_CONFIG.phoneDial}`} className="btn btn--primary">
                  <Phone size={16} aria-hidden="true" />
                  Call
                </a>
                <a
                  href={whatsappUrl(`Hello ${SITE_CONFIG.name}, I have a question.`)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--outline"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  WhatsApp
                </a>
              </div>
            </>
          )}
          <p className="site-footer__meta" style={{ margin: 0 }}>
            © {SITE_CONFIG.name}
          </p>
        </div>
      </div>
    </footer>
  );
}
