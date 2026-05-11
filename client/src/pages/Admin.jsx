import { useEffect, useState } from "react";
import api from "../api/client.js";

const emptyCar = {
  make: "",
  model: "",
  year: new Date().getFullYear(),
  category: "economy",
  transmission: "automatic",
  fuel: "gas",
  seats: 5,
  pricePerDay: 50,
  location: "Main lot",
  description: "",
  imageUrl: "",
  available: true,
};

export default function Admin() {
  const [cars, setCars] = useState([]);
  const [form, setForm] = useState(emptyCar);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    setError("");
    try {
      const { data } = await api.get("/cars");
      setCars(data);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load fleet");
    }
  }

  useEffect(() => {
    load();
  }, []);

  function updateField(key, value) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function handleCreate(e) {
    e.preventDefault();
    setMsg("");
    setError("");
    try {
      await api.post("/cars", form);
      setForm(emptyCar);
      setMsg("Vehicle added.");
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.response?.data?.errors?.[0]?.msg || "Save failed");
    }
  }

  async function removeCar(id) {
    if (!window.confirm("Delete this vehicle?")) return;
    try {
      await api.delete(`/cars/${id}`);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Delete failed");
    }
  }

  return (
    <div className="section container stack-lg">
      <div className="page-hero" style={{ paddingTop: "2rem" }}>
        <h1>Admin · Fleet</h1>
        <p className="muted">Create and remove vehicles. Changes apply to the catalog immediately.</p>
      </div>
      {error && <div className="alert">{error}</div>}
      {msg && (
        <div
          style={{
            padding: "0.75rem 1rem",
            borderRadius: 8,
            border: "1px solid rgba(61,214,198,0.35)",
            background: "rgba(61,214,198,0.08)",
          }}
        >
          {msg}
        </div>
      )}
      <div className="detail-panel">
        <h2 style={{ marginTop: 0 }}>Add vehicle</h2>
        <form className="form-stack" onSubmit={handleCreate}>
          <div style={{ display: "grid", gap: "0.75rem", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))" }}>
            <label>
              Make
              <input value={form.make} onChange={(e) => updateField("make", e.target.value)} required />
            </label>
            <label>
              Model
              <input value={form.model} onChange={(e) => updateField("model", e.target.value)} required />
            </label>
            <label>
              Year
              <input
                type="number"
                value={form.year}
                onChange={(e) => updateField("year", Number(e.target.value))}
                min={1990}
                max={2035}
                required
              />
            </label>
            <label>
              $ / day
              <input
                type="number"
                value={form.pricePerDay}
                onChange={(e) => updateField("pricePerDay", Number(e.target.value))}
                min={0}
                required
              />
            </label>
            <label>
              Category
              <select value={form.category} onChange={(e) => updateField("category", e.target.value)}>
                <option value="economy">Economy</option>
                <option value="compact">Compact</option>
                <option value="suv">SUV</option>
                <option value="luxury">Luxury</option>
                <option value="van">Van</option>
              </select>
            </label>
            <label>
              Location
              <input value={form.location} onChange={(e) => updateField("location", e.target.value)} />
            </label>
          </div>
          <label>
            Image URL
            <input value={form.imageUrl} onChange={(e) => updateField("imageUrl", e.target.value)} placeholder="https://…" />
          </label>
          <label>
            Description
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              style={{
                padding: "0.55rem 0.65rem",
                borderRadius: 8,
                border: "1px solid var(--border)",
                background: "var(--bg)",
                resize: "vertical",
              }}
            />
          </label>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Add to fleet
            </button>
          </div>
        </form>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Vehicle</th>
              <th>Category</th>
              <th>Location</th>
              <th>$/day</th>
              <th>Available</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {cars.map((c) => (
              <tr key={c._id}>
                <td>
                  {c.make} {c.model} ({c.year})
                </td>
                <td>{c.category}</td>
                <td>{c.location}</td>
                <td>${c.pricePerDay}</td>
                <td>{c.available ? "yes" : "no"}</td>
                <td>
                  <button type="button" className="btn btn-danger" style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem" }} onClick={() => removeCar(c._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
