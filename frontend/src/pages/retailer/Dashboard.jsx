import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { getError } from "../../api";
import { useAuth } from "../../context/AuthContext";
import { formatDateTime, formatPrice } from "../../utils";
import Icon from "../../components/Icon";

export default function Dashboard() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [medicinesResponse, orders, expiry, complaints] =
          await Promise.all([
            api.get("/medicines"),
            api.get("/orders/retailer"),
            api.get("/medicines/expiry", { params: { days: 30 } }),
            api.get("/complaints"),
          ]);
        setDashboardData({
          medicines: medicinesResponse.data,
          orders: orders.data,
          expiry: expiry.data,
          complaints: complaints.data,
        });
      } catch (requestError) {
        setError(getError(requestError));
      }
    };
    loadDashboard();
  }, []);

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }
  if (!dashboardData) {
    return <p className="muted">Loading...</p>;
  }

  const pendingOrders = dashboardData.orders.filter(
    (order) => order.status === "Pending"
  );
  const openComplaints = dashboardData.complaints.filter(
    (complaint) => complaint.status === "Open"
  );
  const lowStock = dashboardData.medicines.filter(
    (medicine) => medicine.quantity < 10
  );
  const revenue = dashboardData.orders
    .filter((order) => order.status === "Delivered")
    .reduce((sum, order) => sum + order.totalAmount, 0);

  const stats = [
    {
      label: "Sales from delivered orders",
      value: formatPrice(revenue),
      link: "/retailer/orders",
      icon: "wallet",
    },
    {
      label: "Pending orders",
      value: pendingOrders.length,
      link: "/retailer/orders",
      icon: "orders",
    },
    {
      label: "Total medicines",
      value: dashboardData.medicines.length,
      link: "/retailer/medicines",
      icon: "box",
    },
    {
      label: "Open complaints",
      value: openComplaints.length,
      link: "/retailer/complaints",
      icon: "chat",
    },
    {
      label: "Expiring in 30 days",
      value: dashboardData.expiry.expiringSoon.length,
      link: "/retailer/expiry",
      icon: "clock",
      warn: true,
    },
    {
      label: "Expired",
      value: dashboardData.expiry.expired.length,
      link: "/retailer/expiry",
      icon: "alert",
      danger: true,
    },
  ];

  return (
    <div>
      <section className="hero-band hero-band-row">
        <div>
          <span className="eyebrow">{user?.pharmacyName}</span>
          <h2>Welcome, {user?.name}</h2>
          <p>Add medicines first, then manage customer orders as they arrive.</p>
        </div>
        <div className="btn-row">
          <Link className="btn btn-gold" to="/retailer/medicines">Add or edit medicines</Link>
          <Link className="btn btn-ghost" to="/retailer/orders">View orders</Link>
        </div>
      </section>

      <div className="stats">
        {stats.map((stat) => (
          <Link
            to={stat.link}
            key={stat.label}
            className={`stat ${stat.danger ? "stat-danger" : ""} ${stat.warn ? "stat-warn" : ""}`}
          >
            <span className="stat-icon">
              <Icon name={stat.icon} />
            </span>
            <strong>{stat.value}</strong>
            <span className="muted small">{stat.label}</span>
          </Link>
        ))}
      </div>

      <div className="two-col">
        <div className="card">
          <div className="table-header">
            <h3>Recent orders</h3>
            <Link className="small" to="/retailer/orders">See all</Link>
          </div>
          {dashboardData.orders.length === 0 ? (
            <p className="muted">No orders yet.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <tbody>
                  {dashboardData.orders.slice(0, 5).map((order) => (
                    <tr key={order._id}>
                      <td>
                        #{order._id.slice(-6).toUpperCase()}
                        <div className="small muted">{order.customer?.name}</div>
                      </td>
                      <td className="small">{formatDateTime(order.createdAt)}</td>
                      <td>{formatPrice(order.totalAmount)}</td>
                      <td>
                        <span
                          className={`status status-${order.status.toLowerCase()}`}
                        >
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card">
          <h3>Low stock (less than 10)</h3>
          {lowStock.length === 0 ? (
            <p className="muted">All medicines are well stocked.</p>
          ) : (
            <ul className="stock-list">
              {lowStock.map((medicine) => (
                <li key={medicine._id}>
                  <div>
                    {medicine.name}
                    <span
                      className={
                        medicine.quantity === 0 ? "danger-text" : "warn-text"
                      }
                    >
                      {medicine.quantity} left
                    </span>
                  </div>
                  <span className="stock-bar" aria-hidden="true">
                    <span style={{ width: `${medicine.quantity * 10}%` }} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
