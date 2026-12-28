import { useState } from "react";
import { ArrowRight, CreditCard, UserRound, UtensilsCrossed } from "lucide-react";
import { Field, FormError } from "../components/common/FormParts.jsx";
import { PageIntro } from "../components/common/PageIntro.jsx";
import { restaurantApi } from "../services/restaurantApi.js";
import { PHONE_REGEX, SITE_CONFIG, formatRupees, todayIST } from "../utils/siteConfig.js";

export function ReservationsPage() {
  const minDate = todayIST();
  const [form, setForm] = useState({
    date: "",
    time: "",
    guests: 2,
    name: "",
    phone: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.date || form.date < minDate) return setError("Please choose today or a future date");
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(form.time)) return setError("Please choose a time");
    const guestsNum = Number(form.guests);
    if (!Number.isInteger(guestsNum) || guestsNum < 1) return setError("At least 1 guest");
    if (guestsNum > 50) return setError("For more than 50 guests, use the catering form");
    if (form.name.trim().length < 2) return setError("Please enter your name");
    if (!PHONE_REGEX.test(form.phone.trim())) return setError("Please enter a valid phone number");

    setSubmitting(true);
    try {
      const created = await restaurantApi.createReservation({
        name: form.name.trim(),
        phone: form.phone.trim(),
        date: form.date,
        time: form.time,
        guests: guestsNum,
        notes: form.notes.trim(),
      });
      setReceipt(created);
    } catch (err) {
      setError(err.message || "We could not send your request. Please try again or call us.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageIntro
        title="Book a table"
        text={`Dine in with your family in Singarayakonda. Open daily from ${SITE_CONFIG.hours}.`}
      />

      <section className="surface-muted">
        <div className="container" style={{ maxWidth: "44rem" }}>
          <div className="card card--lg">
            {receipt ? (
              <section aria-labelledby="booking-payment-title" style={{ display: "grid", gap: "1.25rem", padding: "0.75rem 0" }}>
                <p role="status" style={{ margin: 0, fontSize: "0.9rem", fontWeight: 800, color: "var(--primary)" }}>
                  Booking request received · Pending confirmation
                </p>
                <h2 id="booking-payment-title" style={{ margin: 0, fontSize: "1.65rem", fontWeight: 900 }}>
                  Table booking payment
                </h2>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    borderTop: "1px solid var(--border)",
                    borderBottom: "1px solid var(--border)",
                    padding: "1.15rem 0",
                  }}
                >
                  <span style={{ fontWeight: 700 }}>Booking fee</span>
                  <span style={{ fontSize: "2rem", fontWeight: 900 }}>
                    {formatRupees(SITE_CONFIG.bookingFeeRupees)}
                  </span>
                </div>
                <button type="button" disabled className="btn btn--primary btn--full btn--lg">
                  <CreditCard size={18} />
                  Pay {formatRupees(SITE_CONFIG.bookingFeeRupees)}
                </button>
                <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.5, color: "var(--muted-foreground)" }}>
                  Payments are not set up yet. No money has been taken and your table is not
                  confirmed. Our team will contact you about your request.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setReceipt(null);
                    setForm({ date: "", time: "", guests: 2, name: "", phone: "", notes: "" });
                  }}
                  className="btn btn--ghost"
                  style={{ justifySelf: "start", paddingLeft: 0, color: "var(--primary)", textDecoration: "underline" }}
                >
                  Send another request
                </button>
              </section>
            ) : (
              <form onSubmit={handleSubmit} className="form-grid-2" noValidate aria-label="Table reservation">
                <div className="span-2">
                  <h2 style={{ margin: 0, fontSize: "1.6rem", fontWeight: 900 }}>Your reservation</h2>
                  <p style={{ margin: "0.3rem 0 0", fontSize: "0.9rem", color: "var(--muted-foreground)" }}>
                    Choose your visit and leave your contact details.
                  </p>
                </div>

                <h3
                  className="span-2"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    borderTop: "1px solid var(--border)",
                    paddingTop: "1rem",
                    margin: "0.25rem 0 0",
                    fontSize: "0.92rem",
                    color: "var(--primary)",
                  }}
                >
                  <UtensilsCrossed size={16} /> Your visit
                </h3>

                <Field id="res-date" label="Date">
                  <input
                    id="res-date"
                    type="date"
                    min={minDate}
                    className="field"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </Field>
                <Field id="res-time" label="Time">
                  <input
                    id="res-time"
                    type="time"
                    className="field"
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                  />
                </Field>
                <div className="span-2">
                  <Field id="res-guests" label="Number of guests">
                    <input
                      id="res-guests"
                      type="number"
                      min={1}
                      max={50}
                      className="field"
                      value={form.guests}
                      onChange={(e) => setForm({ ...form, guests: e.target.value })}
                    />
                  </Field>
                </div>

                <h3
                  className="span-2"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.45rem",
                    borderTop: "1px solid var(--border)",
                    paddingTop: "1rem",
                    margin: "0.25rem 0 0",
                    fontSize: "0.92rem",
                    color: "var(--primary)",
                  }}
                >
                  <UserRound size={16} /> Your details
                </h3>

                <Field id="res-name" label="Your name">
                  <input
                    id="res-name"
                    className="field"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </Field>
                <Field id="res-phone" label="Phone number">
                  <input
                    id="res-phone"
                    type="tel"
                    className="field"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </Field>
                <div className="span-2">
                  <Field id="res-notes" label="Anything we should know? (optional)">
                    <textarea
                      id="res-notes"
                      rows={3}
                      maxLength={500}
                      className="field"
                      value={form.notes}
                      onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    />
                  </Field>
                </div>

                <div className="span-2" style={{ display: "grid", gap: "0.75rem" }}>
                  <FormError message={error} />
                  <p style={{ margin: 0, fontSize: "0.86rem", color: "var(--muted-foreground)" }}>
                    Booking fee: {formatRupees(SITE_CONFIG.bookingFeeRupees)}. Online payment is not
                    available yet; your request remains pending confirmation.
                  </p>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn--primary btn--full btn--lg"
                    style={{ justifyContent: "space-between" }}
                  >
                    <span>{submitting ? "Sending…" : "Request a table"}</span>
                    <ArrowRight size={18} />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
