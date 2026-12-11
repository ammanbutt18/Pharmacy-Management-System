import { useEffect, useState } from "react";
import api, { getError } from "../../api";
import { daysUntil, formatDate, formatPrice } from "../../utils";
import Icon from "../../components/Icon";
import PageHeader from "../../components/PageHeader";

export default function Expiry() {
  const [days, setDays] = useState(30);
  const [report, setReport] = useState({ expired: [], expiringSoon: [] });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadExpiryReport = async () => {
    try {
      const { data } = await api.get("/medicines/expiry", { params: { days } });
      setReport(data);
    } catch (requestError) {
      setError(getError(requestError));
    }
  };

  useEffect(() => {
    loadExpiryReport();
  }, [days]);

  const removeMedicine = async (id) => {
    if (!window.confirm("Remove this medicine from stock?")) {
      return;
    }
    try {
      await api.delete(`/medicines/${id}`);
      loadExpiryReport();
    } catch (requestError) {
      setError(getError(requestError));
    }
  };

  const removeAllExpired = async () => {
    if (!window.confirm("Remove ALL expired medicines from stock?")) {
      return;
    }
    setError("");
    try {
      const { data } = await api.delete("/medicines/expired/remove");
      setSuccess(data.message);
      loadExpiryReport();
    } catch (requestError) {
      setError(getError(requestError));
    }
  };

  const renderMedicineTable = (medicines, isExpired) => (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Batch</th>
            <th>Qty</th>
            <th>Value</th>
            <th>Expiry Date</th>
            <th>{isExpired ? "Expired" : "Expires in"}</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {medicines.map((medicine) => {
            const daysRemaining = daysUntil(medicine.expiryDate);
            return (
              <tr key={medicine._id}>
                <td>
                  <strong>{medicine.name}</strong>
                </td>
                <td>{medicine.batchNumber || "-"}</td>
                <td>{medicine.quantity}</td>
                <td>{formatPrice(medicine.price * medicine.quantity)}</td>
                <td>{formatDate(medicine.expiryDate)}</td>
                <td className={isExpired ? "danger-text" : "warn-text"}>
                  {isExpired
                    ? `${Math.abs(daysRemaining)} day(s) ago`
                    : daysRemaining === 0
                      ? "Today"
                      : `${daysRemaining} day(s)`}
                </td>
                <td>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => removeMedicine(medicine._id)}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );

  return (
    <div>
      <PageHeader icon="calendar" eyebrow="Stock safety" title="Expiry dates">
        Expired medicines are hidden from customers automatically. Remove them
        from stock here.
      </PageHeader>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="stats">
        <div className="stat stat-danger">
          <span className="stat-icon">
            <Icon name="alert" />
          </span>
          <strong>{report.expired.length}</strong>
          <span className="muted small">Expired</span>
        </div>
        <div className="stat stat-warn">
          <span className="stat-icon">
            <Icon name="clock" />
          </span>
          <strong>{report.expiringSoon.length}</strong>
          <span className="muted small">Expiring within {days} days</span>
        </div>
        <div className="stat">
          <span className="stat-icon">
            <Icon name="wallet" />
          </span>
          <strong>
            {formatPrice(
              [...report.expired, ...report.expiringSoon].reduce(
                (sum, medicine) => sum + medicine.price * medicine.quantity,
                0
              )
            )}
          </strong>
          <span className="muted small">Stock value affected</span>
        </div>
      </div>

      <div className="card">
        <div className="table-header">
          <h3 className="danger-text">Expired ({report.expired.length})</h3>
          {report.expired.length > 0 && (
            <button className="btn btn-danger" onClick={removeAllExpired}>
              Remove all expired
            </button>
          )}
        </div>
        {report.expired.length === 0 ? (
          <p className="muted">No expired medicines.</p>
        ) : (
          renderMedicineTable(report.expired, true)
        )}
      </div>

      <div className="card">
        <div className="table-header">
          <h3 className="warn-text">
            Expiring soon ({report.expiringSoon.length})
          </h3>
          <div className="filter-tabs filter-tabs-compact">
            {[7, 30, 60, 90].map((range) => (
              <button
                key={range}
                className={days === range ? "active" : ""}
                aria-pressed={days === range}
                onClick={() => setDays(range)}
              >
                {range} days
              </button>
            ))}
          </div>
        </div>
        {report.expiringSoon.length === 0 ? (
          <p className="muted">Nothing expires within {days} days.</p>
        ) : (
          renderMedicineTable(report.expiringSoon, false)
        )}
      </div>
    </div>
  );
}
