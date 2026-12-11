import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getError } from "../../api";
import { useCart } from "../../context/CartContext";
import { formatDate, formatPrice } from "../../utils";
import Icon from "../../components/Icon";
import MedicineImage from "../../components/MedicineImage";
import QuantityStepper from "../../components/QuantityStepper";

export default function SearchMedicine() {
  const { cart, addToCart } = useCart();
  const [query, setQuery] = useState("");
  const [medicines, setMedicines] = useState([]);
  const [category, setCategory] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [quantities, setQuantities] = useState({});

  const search = async (searchTerm = query) => {
    setLoading(true);
    setError("");
    setCategory("");
    try {
      const { data } = await api.get("/medicines/search", {
        params: { q: searchTerm },
      });
      setMedicines(data);
    } catch (requestError) {
      setError(getError(requestError));
    } finally {
      setLoading(false);
    }
  };

  // Show all available medicines on first load
  useEffect(() => {
    search("");
  }, []);

  const handleSubmit = (event) => {
    event.preventDefault();
    search();
  };

  const handleAdd = (medicine) => {
    addToCart(medicine, quantities[medicine._id] || 1);
    setMessage(`${medicine.name} added to cart`);
    setTimeout(() => setMessage(""), 2000);
  };

  const inCart = (id) => cart.find((item) => item._id === id)?.quantity || 0;

  const categories = [...new Set(medicines.map((medicine) => medicine.category))];
  const visibleMedicines = category
    ? medicines.filter((medicine) => medicine.category === category)
    : medicines;

  return (
    <div>
      <section className="hero-band">
        <span className="eyebrow">Amman Butt Pharmacy</span>
        <h2>What medicine do you need today?</h2>
        <p>Only medicines in stock and within their expiry date are shown.</p>
        <form className="search-bar" onSubmit={handleSubmit}>
          <span className="search-icon">
            <Icon name="search" />
          </span>
          <input
            aria-label="Search medicines by name, company or category"
            placeholder="Search by name, company or category..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <button className="btn btn-gold" disabled={loading}>Search</button>
        </form>
      </section>

      {message && (
        <div className="alert alert-success" role="status">
          {message}. <Link to="/customer/cart">View cart</Link>
        </div>
      )}
      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && medicines.length > 0 && (
        <div className="results-bar">
          <div className="filter-tabs">
            <button
              className={category === "" ? "active" : ""}
              aria-pressed={category === ""}
              onClick={() => setCategory("")}
            >
              All
            </button>
            {categories.map((name) => (
              <button
                key={name}
                className={category === name ? "active" : ""}
                aria-pressed={category === name}
                onClick={() => setCategory(name)}
              >
                {name}
              </button>
            ))}
          </div>
          <span className="muted small">
            {visibleMedicines.length} of {medicines.length} medicines
            {query.trim() && (
              <>
                {" · "}
                <button
                  type="button"
                  className="link-button"
                  onClick={() => { setQuery(""); search(""); }}
                >
                  Show all
                </button>
              </>
            )}
          </span>
        </div>
      )}

      {loading ? (
        <p className="muted" role="status">
          Checking available medicines...
        </p>
      ) : error ? null : medicines.length === 0 ? (
        <div className="empty card">
          <Icon name="search" size={36} />
          <h3>
            {query.trim()
              ? "No medicines match your search"
              : "No medicines available yet"}
          </h3>
          <p>
            {query.trim()
              ? "Try another name, check the spelling, or search by company."
              : "No in-stock, unexpired medicines are available. Please check again later."}
          </p>
          {query.trim() && (
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => { setQuery(""); search(""); }}
            >
              Show all medicines
            </button>
          )}
        </div>
      ) : (
        <div className="grid">
          {visibleMedicines.map((medicine) => (
            <article className="medicine-card" key={medicine._id}>
              <div className="medicine-media">
                <MedicineImage image={medicine.image} name={medicine.name} />
                <span className="tag">{medicine.category}</span>
              </div>
              <div className="medicine-body">
                <h3>{medicine.name}</h3>
                {medicine.company && (
                  <p className="muted small">by {medicine.company}</p>
                )}
                {medicine.description && (
                  <p className="small">{medicine.description}</p>
                )}
                <p className="medicine-price">{formatPrice(medicine.price)}</p>
                <ul className="medicine-facts small">
                  <li className={medicine.quantity < 10 ? "warn-text" : ""}>
                    <Icon name="box" size={15} />
                    {medicine.quantity < 10
                      ? `Only ${medicine.quantity} left`
                      : `${medicine.quantity} in stock`}
                  </li>
                  <li>
                    <Icon name="calendar" size={15} />
                    Expires {formatDate(medicine.expiryDate)}
                  </li>
                  <li>
                    <Icon name="store" size={15} />
                    {medicine.retailer?.pharmacyName || medicine.retailer?.name}
                  </li>
                </ul>

                <div className="add-row">
                  <QuantityStepper
                    label={`quantity of ${medicine.name}`}
                    max={medicine.quantity}
                    value={quantities[medicine._id] || 1}
                    onChange={(quantity) =>
                      setQuantities({ ...quantities, [medicine._id]: quantity })
                    }
                  />
                  <button
                    className="btn btn-primary"
                    onClick={() => handleAdd(medicine)}
                    disabled={inCart(medicine._id) >= medicine.quantity}
                  >
                    {inCart(medicine._id) >= medicine.quantity
                      ? "All in cart"
                      : "Add to cart"}
                  </button>
                </div>
                {inCart(medicine._id) > 0 && (
                  <p className="small success-text">
                    {inCart(medicine._id)} in cart
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
