import { useEffect, useState } from "react";
import api from "../api/client.js";
import CarCard from "../components/CarCard.jsx";

export default function Catalog() {
  const [cars, setCars] = useState([]);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setError("");
      try {
        const params = {};
        if (category) params.category = category;
        if (search.trim()) params.search = search.trim();
        params.available = true;
        const { data } = await api.get("/cars", { params });
        if (!cancelled) setCars(data);
      } catch (e) {
        if (!cancelled) setError(e.response?.data?.message || "Could not load cars");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [category, search]);

  return (
    <div className="section container">
      <div className="page-hero" style={{ paddingTop: "2rem" }}>
        <h1>Fleet</h1>
        <p>Filter by category or search make, model, or pickup location.</p>
      </div>
      <div className="filters">
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All</option>
            <option value="economy">Economy</option>
            <option value="compact">Compact</option>
            <option value="suv">SUV</option>
            <option value="luxury">Luxury</option>
            <option value="van">Van</option>
          </select>
        </label>
        <label>
          Search
          <input
            type="search"
            placeholder="Toyota, SUV, Airport…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="card-grid">
        {cars.map((car) => (
          <CarCard key={car._id} car={car} />
        ))}
      </div>
      {!error && cars.length === 0 && <p className="muted">No vehicles match your filters.</p>}
    </div>
  );
}
