import { siFacebook, siGithub } from "simple-icons";
import { Mail } from "lucide-react";

// LinkedIn's mark is not in the icon package, so its outline is kept here.
const linkedin = {
  hex: "0A66C2",
  path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
};

function Brand({ icon }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}

export function Socials({ site, email = true, light = false }) {
  const socials = [
    ["LinkedIn", site.linkedin, <Brand key="i" icon={linkedin} />, "#0a66c2"],
    ["GitHub", site.github, <Brand key="i" icon={siGithub} />, light ? "#0e1b2c" : "#ffffff"],
    ["Facebook", site.facebook, <Brand key="i" icon={siFacebook} />, "#0866ff"],
    ["Email", email && site.email ? `mailto:${site.email}` : "", <Mail key="i" size={22} aria-hidden="true" />, "#f0a530"],
  ].filter(([, href]) => href);
  if (!socials.length) return null;

  return (
    <ul className={`socials${light ? " socials-light" : ""}`}>
      {socials.map(([label, href, icon, color]) => (
        <li key={label}>
          <a
            href={href}
            aria-label={label}
            title={label}
            style={{ "--brand-color": color }}
            {...(href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
          >
            {icon}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Footer({ site }) {
  return (
    <footer className="footer">
      <div className="wrap footer-top">
        <div>
          <p className="footer-name">Jhomar Altesin</p>
          <p className="footer-role">CRM automation specialist and full stack developer</p>
        </div>
        <nav className="footer-nav" aria-label="Footer">
          <a href="#services">Services</a>
          <a href="#skills">Skills</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#contact">Contact</a>
        </nav>
        <Socials site={site} />
      </div>
      <div className="wrap footer-base">
        <span>© {new Date().getFullYear()} Jhomar Altesin</span>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  );
}
