import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function toInputDate(d) {
  return d.toISOString().slice(0, 10);
}

function toDateKey(d) {
  return d.toISOString().slice(0, 10);
}

function monthStart(baseDate, monthOffset) {
  return new Date(baseDate.getFullYear(), baseDate.getMonth() + monthOffset, 1);
}

function getCalendarCells(firstOfMonth) {
  const startWeekday = firstOfMonth.getDay();
  const firstCellDate = new Date(firstOfMonth);
  firstCellDate.setDate(firstCellDate.getDate() - startWeekday);
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(firstCellDate);
    d.setDate(firstCellDate.getDate() + i);
    return d;
  });
}

export default function CarDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [car, setCar] = useState(null);
  const [error, setError] = useState("");
  const today = useMemo(() => new Date(), []);
  const defaultStart = useMemo(() => toInputDate(addDays(today, 1)), [today]);
  const defaultEnd = useMemo(() => toInputDate(addDays(today, 4)), [today]);
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [cardNumber, setCardNumber] = useState("4242424242424242");
  const [cardHolder, setCardHolder] = useState("");
  const [expiry, setExpiry] = useState("12/30");
  const [cvv, setCvv] = useState("123");
  const [bookingMsg, setBookingMsg] = useState("");
  const [bookingErr, setBookingErr] = useState("");
  const [bookedDays, setBookedDays] = useState(new Set());
  const [availabilityErr, setAvailabilityErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setError("");
      try {
        setAvailabilityErr("");
        const [carRes, availabilityRes] = await Promise.all([
          api.get(`/cars/${id}`),
          api.get(`/cars/${id}/availability`),
        ]);
        if (!cancelled) {
          setCar(carRes.data);
          const nextBooked = new Set();
          for (const booking of availabilityRes.data.bookings || []) {
            const start = new Date(booking.startDate);
            const end = new Date(booking.endDate);
            for (const d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
              nextBooked.add(toDateKey(d));
            }
          }
          setBookedDays(nextBooked);
        }
      } catch {
        if (!cancelled) {
          setError("Vehicle not found");
          setAvailabilityErr("Could not load availability calendar.");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleBook(e) {
    e.preventDefault();
    setBookingErr("");
    setBookingMsg("");
    if (!user) {
      navigate("/login", { state: { from: `/cars/${id}` } });
      return;
    }
    try {
      await api.post("/bookings", {
        carId: id,
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        payment: {
          cardNumber,
          cardHolder,
          expiry,
          cvv,
        },
      });
      setBookingMsg("Payment approved (mock) and reservation confirmed. View it under My trips.");
      const fresh = await api.get(`/cars/${id}/availability`);
      const nextBooked = new Set();
      for (const booking of fresh.data.bookings || []) {
        const start = new Date(booking.startDate);
        const end = new Date(booking.endDate);
        for (const d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
          nextBooked.add(toDateKey(d));
        }
      }
      setBookedDays(nextBooked);
    } catch (err) {
      setBookingErr(err.response?.data?.message || "Could not complete booking");
    }
  }

  if (error) {
    return (
      <div className="section container">
        <p className="alert">{error}</p>
        <Link to="/cars">Back to fleet</Link>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="section container">
        <p className="muted">Loading…</p>
      </div>
    );
  }

  const src = car.imageUrl?.trim()
    ? car.imageUrl
    : "data:image/svg+xml," +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500"><rect fill="#1c2430" width="800" height="500"/></svg>`
      );
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const weekLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const calendarMonths = [monthStart(today, 0), monthStart(today, 1)];

  return (
    <div className="section container stack-lg">
      <Link to="/cars" className="muted" style={{ fontSize: "0.9rem" }}>
        ← Back to fleet
      </Link>
      <div className="detail-layout">
        <div className="detail-image">
          <img src={src} alt={`${car.make} ${car.model}`} style={{ width: "100%", display: "block" }} />
        </div>
        <div className="detail-panel">
          <h1 style={{ marginTop: 0, fontSize: "2rem", fontFamily: "var(--serif)", fontWeight: 400 }}>
            {car.make} {car.model}
          </h1>
          <p className="muted" style={{ marginTop: 0 }}>
            {car.year} · {car.category} · {car.transmission} · {car.fuel} · {car.seats} seats ·{" "}
            {car.location}
          </p>
          <p style={{ marginBottom: 0 }}>{car.description}</p>
          <p style={{ fontSize: "1.35rem", fontWeight: 700, color: "var(--accent)", margin: "1rem 0" }}>
            ${car.pricePerDay} / day
          </p>
          {!car.available && <p className="alert">This vehicle is not available right now.</p>}
          {car.available && (
            <form className="form-stack" onSubmit={handleBook}>
              <label>
                Pickup date
                <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              </label>
              <label>
                Return date
                <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
              </label>
              <label>
                Card number (mock)
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/[^\d]/g, "").slice(0, 16))}
                  placeholder="16 digits"
                  inputMode="numeric"
                  required
                />
              </label>
              <label>
                Card holder
                <input
                  type="text"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  placeholder="Full name"
                  required
                />
              </label>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
                <label>
                  Expiry (MM/YY)
                  <input
                    type="text"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value.slice(0, 5))}
                    placeholder="12/30"
                    required
                  />
                </label>
                <label>
                  CVV
                  <input
                    type="text"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value.replace(/[^\d]/g, "").slice(0, 4))}
                    placeholder="123"
                    inputMode="numeric"
                    required
                  />
                </label>
              </div>
              {bookingErr && <div className="alert">{bookingErr}</div>}
              {bookingMsg && (
                <div
                  style={{
                    padding: "0.75rem 1rem",
                    borderRadius: 8,
                    border: "1px solid rgba(61,214,198,0.35)",
                    background: "rgba(61,214,198,0.08)",
                    color: "var(--text)",
                  }}
                >
                  {bookingMsg}
                </div>
              )}
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  {user ? "Pay & Reserve (Mock)" : "Sign in to reserve"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
      <div className="detail-panel">
        <h2 style={{ marginTop: 0 }}>Availability calendar</h2>
        <p className="muted" style={{ marginTop: 0 }}>
          Green dates are available. Red dates are already booked.
        </p>
        {availabilityErr && <div className="alert">{availabilityErr}</div>}
        <div className="calendar-legend">
          <span className="calendar-dot available"></span> Available
          <span className="calendar-dot booked"></span> Booked
        </div>
        <div className="calendar-grid-wrap">
          {calendarMonths.map((firstOfMonth) => {
            const cells = getCalendarCells(firstOfMonth);
            return (
              <div key={toDateKey(firstOfMonth)} className="calendar-month">
                <h3>
                  {monthNames[firstOfMonth.getMonth()]} {firstOfMonth.getFullYear()}
                </h3>
                <div className="calendar-weekdays">
                  {weekLabels.map((label) => (
                    <div key={label}>{label}</div>
                  ))}
                </div>
                <div className="calendar-days">
                  {cells.map((d) => {
                    const key = toDateKey(d);
                    const inMonth = d.getMonth() === firstOfMonth.getMonth();
                    const isBooked = bookedDays.has(key);
                    return (
                      <div
                        key={`${toDateKey(firstOfMonth)}-${key}`}
                        className={`calendar-day ${inMonth ? "" : "outside"} ${isBooked ? "booked" : "available"}`}
                        title={isBooked ? "Booked" : "Available"}
                      >
                        {d.getDate()}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
