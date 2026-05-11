import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  }

  return (
    <div className="section container" style={{ maxWidth: 420 }}>
      <div className="page-hero" style={{ paddingTop: "2rem" }}>
        <h1>Sign in</h1>
        <p className="muted">Welcome back. Use your seed account or register a new one.</p>
      </div>
      <div className="detail-panel">
        <form className="form-stack" onSubmit={handleSubmit}>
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
              autoComplete="current-password"
            />
          </label>
          {error && <div className="alert">{error}</div>}
          <div className="form-actions">
            <button type="submit" className="btn btn-primary">
              Continue
            </button>
            <Link to="/register" className="btn btn-ghost" style={{ textDecoration: "none" }}>
              Create account
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
