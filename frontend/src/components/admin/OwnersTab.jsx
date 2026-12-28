import { useCallback, useEffect, useState } from "react";
import { restaurantApi } from "../../services/restaurantApi.js";
import { Field, FormError, FormSuccess } from "../common/FormParts.jsx";

export function OwnersTab({ currentUserId }) {
  const [owners, setOwners] = useState([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    restaurantApi.getOwners().then(setOwners).catch((err) => setError(err.message));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  async function addOwner(e) {
    e.preventDefault();
    setError("");
    setMsg("");
    try {
      await restaurantApi.grantOwner(email.trim());
      setEmail("");
      setMsg("Owner access granted.");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function removeOwner(owner) {
    if (!window.confirm(`Remove Admin access for ${owner.email}?`)) return;
    setError("");
    try {
      await restaurantApi.revokeOwner(owner.id);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <form onSubmit={addOwner} className="card" style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "flex-end" }}>
        <div style={{ flex: "1 1 260px" }}>
          <Field id="owner-email" label="Owner's email">
            <input id="owner-email" type="email" className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@example.com" required />
          </Field>
        </div>
        <button type="submit" className="btn btn--primary">Grant access</button>
      </form>
      <FormError message={error} />
      {msg && <FormSuccess title="Updated" text={msg} />}

      <div className="card">
        <h3 style={{ margin: "0 0 0.75rem", fontSize: "1.1rem" }}>Accounts with Admin access</h3>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Email</th><th>Name</th><th>Role</th><th>Action</th></tr></thead>
            <tbody>
              {owners.map((o) => (
                <tr key={o.id}>
                  <td><strong>{o.email}</strong> {o.id === currentUserId && <span className="badge badge--success">You</span>}</td>
                  <td>{o.full_name || "—"}</td>
                  <td>{o.role}</td>
                  <td>
                    {o.id !== currentUserId && (
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => removeOwner(o)}>
                        Remove access
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
