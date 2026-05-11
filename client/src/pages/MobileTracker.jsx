import { useEffect, useRef, useState } from "react";
import api from "../api/client.js";

export default function MobileTracker() {
  const [bookings, setBookings] = useState([]);
  const [bookingId, setBookingId] = useState("");
  const [status, setStatus] = useState("Idle");
  const [error, setError] = useState("");
  const [lastSentAt, setLastSentAt] = useState("");
  const watchRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get("/bookings");
        const active = data.filter((b) => b.status !== "cancelled");
        if (!cancelled) {
          setBookings(active);
          if (active[0]) setBookingId(active[0]._id);
        }
      } catch (e) {
        if (!cancelled) setError(e.response?.data?.message || "Could not load bookings");
      }
    })();
    return () => {
      cancelled = true;
      if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
    };
  }, []);

  function stopTracking() {
    if (watchRef.current !== null) {
      navigator.geolocation.clearWatch(watchRef.current);
      watchRef.current = null;
    }
    setStatus("Tracking stopped");
  }

  function startTracking() {
    setError("");
    if (!bookingId) {
      setError("Select a booking first.");
      return;
    }
    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported on this device.");
      return;
    }
    if (watchRef.current !== null) navigator.geolocation.clearWatch(watchRef.current);
    setStatus("Requesting location permission...");
    watchRef.current = navigator.geolocation.watchPosition(
      async (pos) => {
        try {
          await api.patch(`/bookings/${bookingId}/location`, {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          });
          setLastSentAt(new Date().toLocaleTimeString());
          setStatus("Tracking active");
        } catch (e) {
          setError(e.response?.data?.message || "Failed to send location");
          setStatus("Tracking error");
        }
      },
      (err) => {
        setError(err.message || "Location permission denied");
        setStatus("Tracking error");
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
    );
  }

  return (
    <div className="section container" style={{ maxWidth: 760 }}>
      <div className="page-hero" style={{ paddingTop: "2rem" }}>
        <h1>Mobile Car Tracker</h1>
        <p className="muted">
          Open this page on your phone while using the booked car. Your dealer can view your live location in Google Maps.
        </p>
      </div>
      <div className="detail-panel form-stack">
        <label>
          Booking
          <select value={bookingId} onChange={(e) => setBookingId(e.target.value)}>
            {bookings.map((b) => (
              <option key={b._id} value={b._id}>
                {b.car ? `${b.car.make} ${b.car.model}` : "Vehicle"} ({new Date(b.startDate).toLocaleDateString()} -{" "}
                {new Date(b.endDate).toLocaleDateString()})
              </option>
            ))}
          </select>
        </label>
        {error && <div className="alert">{error}</div>}
        <div className="muted">Status: {status}</div>
        {lastSentAt && <div className="muted">Last update: {lastSentAt}</div>}
        <div className="form-actions">
          <button type="button" className="btn btn-primary" onClick={startTracking}>
            Start sharing location
          </button>
          <button type="button" className="btn btn-ghost" onClick={stopTracking}>
            Stop
          </button>
        </div>
      </div>
    </div>
  );
}
