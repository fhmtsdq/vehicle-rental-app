import { Link } from "react-router-dom";

const placeholder =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="500" viewBox="0 0 800 500"><rect fill="#1c2430" width="800" height="500"/><text x="400" y="260" text-anchor="middle" fill="#5a6a82" font-family="sans-serif" font-size="28">No image</text></svg>`
  );

export default function CarCard({ car }) {
  const src = car.imageUrl?.trim() ? car.imageUrl : placeholder;

  return (
    <article className="card">
      <Link to={`/cars/${car._id}`}>
        <img className="card-image" src={src} alt={`${car.make} ${car.model}`} loading="lazy" />
      </Link>
      <div className="card-body">
        <h2 className="card-title">
          <Link to={`/cars/${car._id}`} style={{ color: "inherit", textDecoration: "none" }}>
            {car.make} {car.model}
          </Link>
        </h2>
        <div className="card-meta">
          {car.year} · {car.category} · {car.location}
        </div>
        <div className="price">${car.pricePerDay} / day</div>
      </div>
    </article>
  );
}
