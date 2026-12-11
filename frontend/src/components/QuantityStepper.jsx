import Icon from "./Icon";

export default function QuantityStepper({ value, max, label, onChange }) {
  const clamp = (quantity) =>
    Math.max(1, Math.min(max, Math.floor(Number(quantity)) || 1));
  return (
    <div className="stepper">
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={value <= 1}
        onClick={() => onChange(clamp(value - 1))}
      >
        <Icon name="minus" size={16} />
      </button>
      <input
        aria-label={label}
        type="number"
        min="1"
        max={max}
        value={value}
        onChange={(event) => onChange(clamp(event.target.value))}
      />
      <button
        type="button"
        aria-label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(clamp(value + 1))}
      >
        <Icon name="plus" size={16} />
      </button>
    </div>
  );
}
