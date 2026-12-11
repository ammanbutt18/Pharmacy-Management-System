import Icon from "./Icon";

const steps = ["Pending", "Confirmed", "Shipped", "Delivered"];

export default function OrderTracker({ status }) {
  if (status === "Cancelled") {
    return (
      <p className="tracker-cancelled">
        <Icon name="close" size={16} /> This order was cancelled.
      </p>
    );
  }
  const currentStep = steps.indexOf(status);
  return (
    <ol className="tracker" aria-label={`Order status: ${status}`}>
      {steps.map((step, index) => (
        <li
          key={step}
          className={
            index < currentStep
              ? "done"
              : index === currentStep
                ? "current"
                : ""
          }
        >
          <span className="tracker-dot">
            {index <= currentStep && <Icon name="check" size={14} />}
          </span>
          <span className="tracker-label">{step}</span>
        </li>
      ))}
    </ol>
  );
}
