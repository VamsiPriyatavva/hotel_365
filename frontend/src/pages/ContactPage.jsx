import { Clock, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageIntro } from "../components/common/PageIntro.jsx";
import { SITE_CONFIG, whatsappUrl } from "../utils/siteConfig.js";

export function ContactPage() {
  return (
    <>
      <PageIntro
        title="Contact"
        text={`Call, message on WhatsApp, or visit ${SITE_CONFIG.name} in ${SITE_CONFIG.town}.`}
      />

      <section className="surface-muted">
        <div className="container" style={{ maxWidth: "54rem" }}>
          <div className="form-grid-2">
            <div className="card" style={{ display: "grid", gap: "0.65rem" }}>
              <Phone size={24} style={{ color: "var(--primary)" }} />
              <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800 }}>Call us</h2>
              <p style={{ margin: 0, color: "var(--muted-foreground)" }}>{SITE_CONFIG.phoneDisplay}</p>
              <a href={`tel:${SITE_CONFIG.phoneDial}`} className="btn btn--primary" style={{ justifySelf: "start" }}>
                Call now
              </a>
            </div>

            <div className="card" style={{ display: "grid", gap: "0.65rem" }}>
              <MessageCircle size={24} style={{ color: "var(--success)" }} />
              <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800 }}>WhatsApp</h2>
              <p style={{ margin: 0, color: "var(--muted-foreground)" }}>
                Orders, table requests, and quick menu questions.
              </p>
              <a
                href={whatsappUrl(`Hello ${SITE_CONFIG.name}, I have a question.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn--outline"
                style={{ justifySelf: "start" }}
              >
                Open WhatsApp
              </a>
            </div>

            <div className="card" style={{ display: "grid", gap: "0.5rem" }}>
              <Clock size={24} style={{ color: "var(--primary)" }} />
              <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800 }}>Hours</h2>
              <p style={{ margin: 0, color: "var(--muted-foreground)" }}>
                Open daily: {SITE_CONFIG.hours}
              </p>
            </div>

            <div className="card" style={{ display: "grid", gap: "0.5rem" }}>
              <MapPin size={24} style={{ color: "var(--primary)" }} />
              <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800 }}>Address</h2>
              <p style={{ margin: 0, color: "var(--muted-foreground)" }}>{SITE_CONFIG.address}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
