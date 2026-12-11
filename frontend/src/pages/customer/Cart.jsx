import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { getError } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { formatPrice } from "../../utils";
import Icon from "../../components/Icon";
import PageHeader from "../../components/PageHeader";
import QuantityStepper from "../../components/QuantityStepper";

export default function Cart() {
  const { user } = useAuth();
  const { cart, updateQuantity, removeFromCart, clearCart, total } = useCart();
  const navigate = useNavigate();
  const [address, setAddress] = useState(user?.address || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const placeOrder = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api.post("/orders", {
        items: cart.map((item) => ({
          medicineId: item._id,
          quantity: item.quantity,
        })),
        shippingAddress: address,
        phone,
      });
      clearCart();
      navigate("/customer/orders", { state: { placed: true } });
    } catch (requestError) {
      setError(getError(requestError));
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div>
        <PageHeader icon="cart" eyebrow="Checkout" title="Your cart" />
        <div className="empty card">
          <Icon name="cart" size={36} />
          <h3>Your cart is empty</h3>
          <p>Find the medicines you need and add them here.</p>
          <Link className="btn btn-primary" to="/customer">
            Browse medicines
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PageHeader icon="cart" eyebrow="Checkout" title="Your cart">
        Check your items, add your delivery details and place the order.
      </PageHeader>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="two-col">
        <div className="cart-list">
          {cart.map((item) => (
            <div className="card cart-item" key={item._id}>
              <div className="cart-item-name">
                <strong>{item.name}</strong>
                <div className="small muted">
                  {item.pharmacy && `${item.pharmacy} · `}
                  {formatPrice(item.price)} each
                </div>
              </div>
              <QuantityStepper
                label={`quantity of ${item.name}`}
                max={item.stock}
                value={item.quantity}
                onChange={(quantity) => updateQuantity(item._id, quantity)}
              />
              <strong className="cart-item-total">
                {formatPrice(item.price * item.quantity)}
              </strong>
              <button
                className="icon-button"
                aria-label={`Remove ${item.name}`}
                title="Remove"
                onClick={() => removeFromCart(item._id)}
              >
                <Icon name="trash" size={18} />
              </button>
            </div>
          ))}
        </div>

        <form className="card summary-card" onSubmit={placeOrder}>
          <h3>Delivery details</h3>
          <label htmlFor="cart-address">Delivery address</label>
          <textarea
            id="cart-address"
            rows="3"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
            required
          />
          <label htmlFor="cart-phone">Phone</label>
          <input
            id="cart-phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
          />

          <div className="total-row">
            <span>Total</span>
            <strong>{formatPrice(total)}</strong>
          </div>
          <p className="small muted">Payment: Cash on delivery</p>

          <button className="btn btn-primary btn-block" disabled={loading}>
            {loading ? "Placing order..." : "Place order"}
          </button>
        </form>
      </div>
    </div>
  );
}
