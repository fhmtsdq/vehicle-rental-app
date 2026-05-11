import { Link } from "react-router-dom";

export default function Home() {
  return (
    <>
      <section className="page-hero container">
        <h1>Road-ready cars, without the hassle.</h1>
        <p>
          Browse our fleet, check real daily rates, and reserve in minutes. Pickup downtown or at the
          airport—your trip starts here.
        </p>
        <div className="form-actions" style={{ marginTop: "1.5rem" }}>
          <Link to="/cars" className="btn btn-primary">
            View fleet
          </Link>
          <Link to="/register" className="btn btn-ghost">
            Join free
          </Link>
        </div>
      </section>
      <section className="section container">
        <div className="card-grid">
          <div className="card">
            <div className="card-body">
              <h2 className="card-title">Transparent pricing</h2>
              <p className="card-meta" style={{ margin: 0 }}>
                Daily rates shown upfront. Taxes and fees calculated before you confirm.
              </p>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <h2 className="card-title">Overlap protection</h2>
              <p className="card-meta" style={{ margin: 0 }}>
                The API blocks double-bookings so you are not competing for the same vehicle.
              </p>
            </div>
          </div>
          <div className="card">
            <div className="card-body">
              <h2 className="card-title">Ad</h2>
              <p className="card-meta" style={{ margin: 0 }}>
                Advertisement.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
