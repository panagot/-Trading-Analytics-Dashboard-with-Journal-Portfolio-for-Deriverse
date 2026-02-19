import './Footer.css';

export function Footer() {
  return (
    <footer className="footer">
      <span className="footer-version">v1.0.0</span>
      <span className="footer-status">
        {new Date().toISOString().slice(11, 19)} UTC • Connected
      </span>
    </footer>
  );
}
