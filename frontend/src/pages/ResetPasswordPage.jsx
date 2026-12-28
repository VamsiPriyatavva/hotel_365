import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Field, FormError, FormSuccess } from "../components/common/FormParts.jsx";
import { restaurantApi } from "../services/restaurantApi.js";

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [password, setPassword] = useState("");
  const [repeat, setRepeat] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!token) return setError("This link has expired or is missing a token.");
    if (password.length < 8) return setError("Choose a password of at least 8 characters.");
    if (password !== repeat) return setError("The two passwords do not match.");

    setSubmitting(true);
    try {
      await restaurantApi.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setError(err.message || "The password could not be saved. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="container section-pad" style={{ maxWidth: "28rem" }}>
      <div className="card card--lg">
        <p style={{ margin: 0, fontSize: "0.75rem", fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.12em", color: "var(--primary)" }}>
          Owner only
        </p>
        <h1 style={{ margin: "0.4rem 0 0", fontSize: "1.9rem", fontWeight: 900 }}>
          Set a new password
        </h1>
        <p style={{ margin: "0.4rem 0 0", fontSize: "0.9rem", color: "var(--muted-foreground)" }}>
          Choose a new password of at least 8 characters for your Admin account.
        </p>

        {done ? (
          <div style={{ marginTop: "1.25rem" }}>
            <FormSuccess title="Password updated" text="You can sign in now with your new password." />
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate style={{ display: "grid", gap: "1rem", marginTop: "1.5rem" }}>
            <Field id="new-password" label="New password">
              <input
                id="new-password"
                type="password"
                className="field"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </Field>
            <Field id="repeat-password" label="Repeat new password">
              <input
                id="repeat-password"
                type="password"
                className="field"
                autoComplete="new-password"
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
              />
            </Field>
            <FormError message={error} />
            <button type="submit" disabled={submitting} className="btn btn--primary btn--pill btn--lg btn--full">
              {submitting ? "Saving…" : "Save password"}
            </button>
          </form>
        )}

        <Link
          to="/auth"
          style={{ display: "inline-block", marginTop: "1rem", fontSize: "0.88rem", fontWeight: 700, color: "var(--primary)", textDecoration: "underline" }}
        >
          Back to sign in
        </Link>
      </div>
    </section>
  );
}
