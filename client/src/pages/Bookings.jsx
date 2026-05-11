import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Bookings() {
  const { isAdmin, isDealer } = useAuth();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  async function load() {
    setError("");
    try {
      const { data } = await api.get("/bookings");
      setRows(data);
    } catch (e) {
      setError(e.response?.data?.message || "Could not load bookings");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function cancelBooking(id) {
    if (!window.confirm("Cancel this reservation?")) return;
    try {
      await api.patch(`/bookings/${id}/cancel`);
      await load();
    } catch (e) {
      setError(e.response?.data?.message || "Could not cancel");
    }
  }

  return (
    <div className="section container">
      <div className="page-hero" style={{ paddingTop: "2rem" }}>
        <h1>{isAdmin ? "All reservations" : isDealer ? "Bookings on my cars" : "My trips"}</h1>
        <p className="muted">Statuses update when you cancel; admins see every booking.</p>
      </div>
      {error && <div className="alert">{error}</div>}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {(isAdmin || isDealer) && <th>Customer</th>}
              <th>Vehicle</th>
              <th>Start</th>
              <th>End</th>
              <th>Days</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b._id}>
                {(isAdmin || isDealer) && <td>{b.user?.name || "—"}</td>}
                <td>
                  <Link to={`/cars/${b.car?._id}`}>
                    {b.car ? `${b.car.make} ${b.car.model}` : "—"}
                  </Link>
                </td>
                <td>{formatDate(b.startDate)}</td>
                <td>{formatDate(b.endDate)}</td>
                <td>{b.totalDays}</td>
                <td>${b.totalPrice}</td>
                <td>
                  {b.paymentStatus || "paid"}
                  {b.cardLast4 ? ` • ****${b.cardLast4}` : ""}
                </td>
                <td>{b.status}</td>
                <td>
                  {b.status !== "cancelled" && (
                    <button type="button" className="btn btn-danger" style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem" }} onClick={() => cancelBooking(b._id)}>
                      Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && !error && <p className="muted">No bookings yet. Reserve a car from the fleet.</p>}
    </div>
  );
}
