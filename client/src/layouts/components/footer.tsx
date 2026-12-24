import { Link } from "react-router-dom";

import { FOOTER_LINKS, LEGAL_LINKS } from "@/data/footer";

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Main Footer */}
        <div className="footer-main">
          {/* Branding */}
          <div className="footer-brand">
            <Link
              to="/"
              className="footer-logo group"
              aria-label="GreatSkills home"
            >
              <img src="/logo.svg" alt="" className="navbar-logo-icon" />

              <span className="navbar-brand">GreatSkills</span>
            </Link>

            <p className="footer-description">
              Learn with purpose. Build practical skills and unlock new
              opportunities.
            </p>
          </div>

          {/* Navigation */}
          <nav aria-label="Footer navigation" className="footer-links">
            {FOOTER_LINKS.map(({ type, links }) => (
              <div key={type} className="footer-link-group">
                <h3 className="footer-link-heading">{type}</h3>

                {links.map(({ label, href }) => (
                  <Link
                    key={`${label}-${href}`}
                    to={href}
                    className="footer-link"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Footer */}
        <div className="footer-bottom">
          <p className="footer-copyright">
            &copy; {CURRENT_YEAR} GreatSkills. All rights reserved.
          </p>

          <nav aria-label="Legal navigation" className="footer-legal-links">
            {LEGAL_LINKS.map(({ label, href }) => (
              <Link key={`${label}-${href}`} to={href} className="footer-link">
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </footer>
  );
}
