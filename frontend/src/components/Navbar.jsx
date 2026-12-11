import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Icon from "./Icon";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const links = !user
    ? [
        { to: "/login", label: "Sign in", icon: "login" },
        { to: "/register", label: "Create account", icon: "userPlus" },
      ]
    : user.role === "retailer"
      ? [
          { to: "/retailer", label: "Dashboard", icon: "dashboard", end: true },
          { to: "/retailer/orders", label: "Orders", icon: "orders" },
          { to: "/retailer/medicines", label: "Medicines", icon: "box" },
          { to: "/retailer/expiry", label: "Expiry", icon: "calendar" },
          { to: "/retailer/complaints", label: "Complaints", icon: "chat" },
        ]
      : [
          { to: "/customer", label: "Shop", icon: "search", end: true },
          {
            to: "/customer/cart",
            label: "Cart",
            icon: "cart",
            count: cart.length,
          },
          { to: "/customer/orders", label: "My orders", icon: "orders" },
          { to: "/customer/complaints", label: "Complaints", icon: "chat" },
        ];

  function handleLogout() {
    logout();
    setMobileOpen(false);
    navigate("/login");
  }

  return (
    <header className="site-header">
      <div className="top-strip">
        Cash on delivery · Only in-stock, unexpired medicines are listed
      </div>
      <div className="site-nav">
        <Link
          to="/"
          className="site-brand"
          onClick={() => setMobileOpen(false)}
          aria-label="Amman Butt Pharmacy home"
        >
          <img src="/amman-butt-logo.svg" alt="" />
          <span>
            <strong>Amman Butt</strong>
            <small>Pharmacy</small>
          </span>
        </Link>
        <button
          className="menu-toggle"
          aria-expanded={mobileOpen}
          aria-controls="site-menu"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
        >
          <Icon name={mobileOpen ? "close" : "menu"} size={24} />
        </button>
        <div
          id="site-menu"
          className={`site-menu ${mobileOpen ? "open" : ""}`}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setMobileOpen(false);
            }
          }}
        >
          <nav className="site-links" aria-label="Main navigation">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                aria-label={
                  link.count ? `${link.label}, ${link.count} items` : undefined
                }
                onClick={() => setMobileOpen(false)}
              >
                <Icon name={link.icon} size={18} />
                {link.label}
                {link.count > 0 && <span className="count">{link.count}</span>}
              </NavLink>
            ))}
          </nav>
          {user && (
            <div className="site-account">
              <span className="avatar" aria-hidden="true">
                {user.name?.charAt(0).toUpperCase()}
              </span>
              <span className="site-account-text">
                <strong>{user.name}</strong>
                <small>{user.role}</small>
              </span>
              <button
                className="logout"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
              >
                <Icon name="logout" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
