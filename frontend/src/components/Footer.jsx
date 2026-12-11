export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <img src="/amman-butt-logo.svg" alt="" />
          <div>
            <strong>Amman Butt Pharmacy</strong>
            <span>Find, order and track your medicines online.</span>
          </div>
        </div>
        <p>
          Payment is cash on delivery. Please follow your doctor's or
          pharmacist's advice when taking any medicine.
        </p>
        <small>© {new Date().getFullYear()} Amman Butt Pharmacy</small>
      </div>
    </footer>
  );
}
