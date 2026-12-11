import Icon from "./Icon";

export default function PageHeader({ icon, eyebrow, title, children }) {
  return (
    <div className="page-header">
      <span className="page-icon">
        <Icon name={icon} size={26} />
      </span>
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {children && <p className="muted">{children}</p>}
      </div>
    </div>
  );
}
