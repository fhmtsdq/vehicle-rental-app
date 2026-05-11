import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout, isAdmin, isDealer } = useAuth();

  return (
    <header className="site-header">
      <div className="container inner">
        <NavLink to="/" className="brand">
          Easy Vehicle Rental
        </NavLink>
        <nav className="nav-links">
          <NavLink to="/cars" className={({ isActive }) => (isActive ? "active" : "")}>
            Fleet
          </NavLink>
          {user && (
            <NavLink to="/bookings" className={({ isActive }) => (isActive ? "active" : "")}>
              My trips
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={({ isActive }) => (isActive ? "active" : "")}>
              Admin
            </NavLink>
          )}
          {isDealer && (
            <NavLink to="/dealer" className={({ isActive }) => (isActive ? "active" : "")}>
              Dealer
            </NavLink>
          )}
          {user?.role === "user" && (
            <NavLink to="/mobile-track" className={({ isActive }) => (isActive ? "active" : "")}>
              Track car
            </NavLink>
          )}
          {user ? (
            <>
              <span className="muted" style={{ fontSize: "0.85rem" }}>
                {user.name}
              </span>
              <button type="button" className="btn btn-ghost" onClick={logout}>
                Sign out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login">Sign in</NavLink>
              <NavLink to="/register">
                <span className="btn btn-primary">Create account</span>
              </NavLink>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
