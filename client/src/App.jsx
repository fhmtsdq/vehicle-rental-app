import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Catalog from "./pages/Catalog.jsx";
import CarDetail from "./pages/CarDetail.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Bookings from "./pages/Bookings.jsx";
import Admin from "./pages/Admin.jsx";
import Dealer from "./pages/Dealer.jsx";
import MobileTracker from "./pages/MobileTracker.jsx";

export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cars" element={<Catalog />} />
        <Route path="/cars/:id" element={<CarDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/bookings"
          element={
            <ProtectedRoute>
              <Bookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={["admin"]}>
              <Admin />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dealer"
          element={
            <ProtectedRoute roles={["dealer"]}>
              <Dealer />
            </ProtectedRoute>
          }
        />
        <Route
          path="/mobile-track"
          element={
            <ProtectedRoute roles={["user"]}>
              <MobileTracker />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}
