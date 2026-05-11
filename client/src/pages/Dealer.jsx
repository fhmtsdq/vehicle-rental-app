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

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function mapUrl(lat, lng) {
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export default function Dealer() {
  const [cars, setCars] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [form, setForm] = useState(emptyCar);
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    setError("");
    try {
      const [carsRes, bookingsRes] = await Promise.all([api.get("/cars/mine/list"), api.get("/bookings")]);
      setCars(carsRes.data);
      setBookings(bookingsRes.data);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load dealer dashboard");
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
      const data = new FormData();
      Object.entries(form).forEach(([key, value]) => data.append(key, String(value)));
      if (imageFile) {
        data.append("image", imageFile);
      }
      await api.post("/cars", data);
      setForm(emptyCar);
      setImageFile(null);
      setMsg("Car listed successfully.");
      await load();
    } catch (e) {
      setError(e.response?.data?.message || e.response?.data?.errors?.[0]?.msg || "Save failed");
    }
  }

  async function removeCar(id) {
    if (!window.confirm("Delete this listing?")) return;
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
        <h1>Dealer Dashboard</h1>
        <p className="muted">List your cars for rent and manage only your own inventory.</p>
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
        <h2 style={{ marginTop: 0 }}>List a car</h2>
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
              <input type="number" value={form.year} onChange={(e) => updateField("year", Number(e.target.value))} min={1990} max={2035} required />
            </label>
            <label>
              $ / day
              <input type="number" value={form.pricePerDay} onChange={(e) => updateField("pricePerDay", Number(e.target.value))} min={0} required />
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
            Car photo
            <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          </label>
          <label>
            Description
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              style={{ padding: "0.55rem 0.65rem", borderRadius: 8, border: "1px solid var(--border)", background: "var(--bg)", resize: "vertical" }}
            />
          </label>
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              List car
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
      <div className="detail-panel">
        <h2 style={{ marginTop: 0 }}>Bookings on your cars</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          See who booked your vehicles and the reserved dates.
        </p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Vehicle</th>
                <th>Start</th>
                <th>End</th>
                <th>Days</th>
                <th>Total</th>
                <th>Status</th>
                <th>Live location</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b._id}>
                  <td>{b.user?.name || "—"}</td>
                  <td>{b.car ? `${b.car.make} ${b.car.model}` : "—"}</td>
                  <td>{formatDate(b.startDate)}</td>
                  <td>{formatDate(b.endDate)}</td>
                  <td>{b.totalDays}</td>
                  <td>${b.totalPrice}</td>
                  <td>{b.status}</td>
                  <td>
                    {b.lastLocation?.lat !== undefined && b.lastLocation?.lng !== undefined ? (
                      <a href={mapUrl(b.lastLocation.lat, b.lastLocation.lng)} target="_blank" rel="noreferrer">
                        View on Google Maps
                      </a>
                    ) : (
                      <span className="muted">No location shared yet</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {bookings.length === 0 && <p className="muted">No bookings yet for your listed cars.</p>}
      </div>
    </div>
  );
}
