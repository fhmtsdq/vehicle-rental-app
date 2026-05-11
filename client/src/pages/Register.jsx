import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password, role);
      navigate(role === "dealer" ? "/dealer" : "/cars");
    } catch (err) {
      const msg = err.response?.data?.message;
      const errs = err.response?.data?.errors;
      setError(
        msg ||
          (errs && errs[0]?.msg) ||
          (err.request ? "Cannot reach server. Is the API running on port 5000?" : null) ||
          "Registration failed"
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="section container" style={{ maxWidth: 420 }}>
      <div className="page-hero" style={{ paddingTop: "2rem" }}>
        <h1>Create account</h1>
        <p className="muted">Choose renter or dealer account. You will be signed in automatically.</p>
      </div>
      <div className="detail-panel">
        <form className="form-stack" onSubmit={handleSubmit}>
          <label>
            Name
            <input value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
          </label>
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              autoComplete="new-password"
            />
          </label>
          <label>
            Account type
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="user">Renter</option>
              <option value="dealer">Dealer (list cars)</option>
            </select>
          </label>
          {error && <div className="alert">{error}</div>}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? "Creating account..." : "Register"}
            </button>
            <Link to="/login" className="btn btn-ghost" style={{ textDecoration: "none" }}>
              Already have an account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
