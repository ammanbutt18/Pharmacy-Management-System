import Icon from "./Icon";

const features = [
  { icon: "search", title: "Search", text: "Look up medicines by name, company or category." },
  { icon: "orders", title: "Track", text: "Follow every order from placed to delivered." },
  { icon: "chat", title: "Ask", text: "Send a complaint and read the reply in one place." },
];

export default function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <div className="auth-inner">
        <section className="auth-intro">
          <span className="auth-kicker">Welcome to Amman Butt Pharmacy</span>
          <h1>
            Your medicines,
            <br />
            <em>ordered with ease.</em>
          </h1>
          <ul className="auth-features">
            {features.map((feature) => (
              <li key={feature.title}>
                <span>
                  <Icon name={feature.icon} />
                </span>
                <div>
                  <strong>{feature.title}</strong>
                  <p>{feature.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <p className="auth-retailer">
            <Icon name="store" size={18} />
            Running a pharmacy? Create a retailer account to manage stock and
            orders.
          </p>
        </section>
        <div className="auth-card">{children}</div>
      </div>
    </div>
  );
}
