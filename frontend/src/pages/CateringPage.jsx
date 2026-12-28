import { useState } from "react";
import { Field, FormError, FormSuccess } from "../components/common/FormParts.jsx";
import { PageIntro } from "../components/common/PageIntro.jsx";
import { restaurantApi } from "../services/restaurantApi.js";
import { EVENT_TYPES, PHONE_REGEX, todayIST } from "../utils/siteConfig.js";

export function CateringPage() {
  const minDate = todayIST();
  const [form, setForm] = useState({
    name: "",
    phone: "",
    event_type: EVENT_TYPES[0],
    date: "",
    guests: 50,
    details: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.name.trim().length < 2) return setError("Please enter your name");
    if (!PHONE_REGEX.test(form.phone.trim())) return setError("Please enter a valid phone number");
    if (!form.date || form.date < minDate) return setError("Please choose today or a future date");
    const guestsNum = Number(form.guests);
    if (!Number.isInteger(guestsNum) || guestsNum < 10)
      return setError("Catering starts from 10 guests");
    if (guestsNum > 5000) return setError("Please enter 5000 guests or fewer");

    setSubmitting(true);
    try {
      await restaurantApi.createCatering({
        name: form.name.trim(),
        phone: form.phone.trim(),
        event_type: form.event_type,
        date: form.date,
        guests: guestsNum,
        details: form.details.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setError(err.message || "We could not send your request. Please try again or call us.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageIntro
        title="Catering"
        text="Weddings, birthdays, family functions and office events. Share your event details and we will get back to you with a menu and a quote."
      />

      <section className="surface-muted">
        <div className="container" style={{ maxWidth: "42rem" }}>
          <div className="card card--lg">
            {submitted ? (
              <FormSuccess
                title="Catering enquiry received"
                onReset={() => {
                  setSubmitted(false);
                  setForm({
                    name: "",
                    phone: "",
                    event_type: EVENT_TYPES[0],
                    date: "",
                    guests: 50,
                    details: "",
                  });
                }}
              />
            ) : (
              <form onSubmit={handleSubmit} className="form-grid-2" noValidate aria-label="Catering enquiry">
                <Field id="cat-name" label="Your name">
                  <input
                    id="cat-name"
                    className="field"
                    autoComplete="name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </Field>
                <Field id="cat-phone" label="Phone number">
                  <input
                    id="cat-phone"
                    type="tel"
                    className="field"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </Field>
                <Field id="cat-type" label="Event type">
                  <select
                    id="cat-type"
                    className="field"
                    value={form.event_type}
                    onChange={(e) => setForm({ ...form, event_type: e.target.value })}
                  >
                    {EVENT_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field id="cat-date" label="Event date">
                  <input
                    id="cat-date"
                    type="date"
                    min={minDate}
                    className="field"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                  />
                </Field>
                <div className="span-2">
                  <Field id="cat-guests" label="Expected guests">
                    <input
                      id="cat-guests"
                      type="number"
                      min={10}
                      max={5000}
                      className="field"
                      value={form.guests}
                      onChange={(e) => setForm({ ...form, guests: e.target.value })}
                    />
                  </Field>
                </div>
                <div className="span-2">
                  <Field id="cat-details" label="Venue and menu wishes (optional)">
                    <textarea
                      id="cat-details"
                      rows={3}
                      maxLength={1000}
                      className="field"
                      value={form.details}
                      onChange={(e) => setForm({ ...form, details: e.target.value })}
                    />
                  </Field>
                </div>
                <div className="span-2" style={{ display: "grid", gap: "0.75rem" }}>
                  <FormError message={error} />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn btn--primary btn--full btn--lg"
                    style={{ textTransform: "uppercase", letterSpacing: "0.04em" }}
                  >
                    {submitting ? "Sending…" : "Ask for a quote"}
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
