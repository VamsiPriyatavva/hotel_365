import { useCallback, useEffect, useState } from "react";
import { Upload } from "lucide-react";
import { restaurantApi } from "../../services/restaurantApi.js";
import { formatRupees } from "../../utils/siteConfig.js";
import { Field, FormError, VegBadge } from "../common/FormParts.jsx";

export function MenuAdminTab() {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [newDish, setNewDish] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
    veg: true,
    image_url: "",
  });
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(() => {
    restaurantApi.getCategories().then((cats) => {
      setCategories(cats);
      setNewDish((prev) => ({ ...prev, category: prev.category || cats[0]?.name || "" }));
    });
    restaurantApi.getMenuItems({ include_unavailable: true }).then(setItems);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handlePhotoUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const uploaded = await restaurantApi.uploadDishPhoto(file);
      setNewDish((prev) => ({ ...prev, image_url: uploaded.url }));
      setMsg("Photo uploaded.");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddDish(e) {
    e.preventDefault();
    setError("");
    setMsg("");
    try {
      await restaurantApi.createMenuItem({ ...newDish, price: Number(newDish.price) });
      setNewDish((prev) => ({ ...prev, name: "", description: "", price: "", image_url: "" }));
      setMsg("Dish added.");
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function updatePrice(item) {
    const next = window.prompt(`New price (₹) for ${item.name}`, String(item.price));
    if (next === null) return;
    const price = Number(next);
    if (!Number.isInteger(price) || price < 0) return setError("Enter a valid whole rupee price.");
    try {
      await restaurantApi.updateMenuItem(item.id, { price });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleAvailability(item) {
    try {
      await restaurantApi.updateMenuItem(item.id, { is_available: !item.is_available });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const visible = items.filter(
    (i) =>
      !search.trim() ||
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ display: "grid", gap: "1.25rem" }}>
      <form onSubmit={handleAddDish} className="card" style={{ display: "grid", gap: "0.9rem" }}>
        <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Add a new dish</h2>
        <div className="form-grid-2">
          <Field id="dish-name" label="Dish name">
            <input id="dish-name" className="field" value={newDish.name} onChange={(e) => setNewDish({ ...newDish, name: e.target.value })} required />
          </Field>
          <Field id="dish-cat" label="Section">
            <select id="dish-cat" className="field" value={newDish.category} onChange={(e) => setNewDish({ ...newDish, category: e.target.value })}>
              {categories.map((c) => <option key={c.slug} value={c.name}>{c.name}</option>)}
            </select>
          </Field>
          <Field id="dish-price" label="Price (₹)">
            <input id="dish-price" type="number" min={0} className="field" value={newDish.price} onChange={(e) => setNewDish({ ...newDish, price: e.target.value })} required />
          </Field>
          <Field id="dish-veg" label="Type">
            <select id="dish-veg" className="field" value={newDish.veg ? "veg" : "nonveg"} onChange={(e) => setNewDish({ ...newDish, veg: e.target.value === "veg" })}>
              <option value="veg">Vegetarian</option>
              <option value="nonveg">Non-vegetarian</option>
            </select>
          </Field>
          <div className="span-2">
            <Field id="dish-desc" label="Description">
              <input id="dish-desc" className="field" value={newDish.description} onChange={(e) => setNewDish({ ...newDish, description: e.target.value })} />
            </Field>
          </div>
          <div className="span-2" style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
            <label className="btn btn--outline btn--sm" style={{ cursor: "pointer" }}>
              <Upload size={14} /> Upload photo
              <input type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={handlePhotoUpload} />
            </label>
            {newDish.image_url && <span style={{ fontSize: "0.82rem", color: "var(--success)" }}>Ready: {newDish.image_url}</span>}
          </div>
        </div>
        <FormError message={error} />
        {msg && <p className="form-success">{msg}</p>}
        <button type="submit" className="btn btn--primary" style={{ justifySelf: "start" }}>Add dish</button>
      </form>

      <div className="card">
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0.75rem", marginBottom: "1rem" }}>
          <h3 style={{ margin: 0, fontSize: "1.15rem" }}>Dishes and prices ({visible.length})</h3>
          <input className="field" style={{ maxWidth: "18rem", padding: "0.5rem 0.8rem" }} placeholder="Filter dishes…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead><tr><th>Dish</th><th>Section</th><th>Price</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {visible.map((item) => (
                <tr key={item.id}>
                  <td><div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}><VegBadge veg={item.veg} /><strong>{item.name}</strong></div></td>
                  <td>{item.category}</td>
                  <td><strong>{formatRupees(item.price)}</strong></td>
                  <td><span className={`badge ${item.is_available ? "badge--success" : "badge--danger"}`}>{item.is_available ? "Available" : "Hidden"}</span></td>
                  <td>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => updatePrice(item)}>Edit price</button>
                      <button type="button" className="btn btn--outline btn--sm" onClick={() => toggleAvailability(item)}>
                        {item.is_available ? "Hide" : "Show"}
                      </button>
                    </div>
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
