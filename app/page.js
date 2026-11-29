import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import Projects from "@/components/Projects";
import Skills from "@/components/Skills";
import { getContent } from "@/lib/content";

// Re-read the database at most once a minute. Saving in the dashboard refreshes it at once.
export const revalidate = 60;

const flow = [
  { kind: "Trigger", title: "A lead fills in the form", tool: "WordPress site" },
  { kind: "Sync", title: "Contact is created and tagged", tool: "HighLevel CRM via API" },
  { kind: "Automation", title: "Follow-up email and SMS go out", tool: "Workflow" },
  { kind: "Result", title: "A call is booked on the calendar", tool: "No manual steps" },
];

function Photo({ src }) {
  const alt = "Jhomar Altesin working at his desk";
  return src.startsWith("/") ? (
    <Image src={src} alt={alt} width={1536} height={1024} sizes="(max-width: 860px) 100vw, 620px" priority />
  ) : (
    <img src={src} alt={alt} />
  );
}

export default async function Home() {
  const { projects, experience, skills, services, site } = await getContent();
  const mail = `mailto:${site.email}`;
  const links = [
    ["LinkedIn", site.linkedin],
    ["GitHub", site.github],
    ["Facebook", site.facebook],
  ].filter(([, href]) => href);

  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a href="#top" className="brand">Jhomar Altesin</a>
          <nav aria-label="Sections">
            <a href="#services">Services</a>
            <a href="#skills">Skills</a>
            <a href="#projects">Projects</a>
            <a href="#experience">Experience</a>
          </nav>
          <a href="#contact" className="btn btn-small">Send a message</a>
        </div>
      </header>

      <main id="top">
        <section className="section hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <h1>{site.hero_title}</h1>
              <p className="lede">{site.hero_text}</p>
              {site.hero_fact ? <p className="fact">{site.hero_fact}</p> : null}
              <div className="actions">
                <a href="#contact" className="btn">Send a message</a>
                {site.cv_url ? (
                  <a href={site.cv_url} target="_blank" rel="noopener" className="btn btn-ghost">Download CV</a>
                ) : null}
              </div>
            </div>
            {site.photo ? <div className="hero-photo"><Photo src={site.photo} /></div> : null}
          </div>
        </section>

        <section id="services" className="section section-tint">
          <div className="wrap services-grid">
            <div>
              <h2>Services</h2>
              <p className="section-intro">{site.about_text}</p>
              <dl className="services">
                {services.map((s) => (
                  <div key={s.id}>
                    <dt>{s.title}</dt>
                    <dd>{s.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <ol className="flow" aria-label="An example of an automation I build">
              {flow.map((step) => (
                <li key={step.title} className="node">
                  <span className="node-kind">{step.kind}</span>
                  <span className="node-title">{step.title}</span>
                  <span className="node-tool">{step.tool}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="skills" className="section section-dark skills-section">
          <div className="wrap">
            <h2>Skills</h2>
            <p className="section-intro">The tools I build and automate with.</p>
          </div>
          <Skills skills={skills} />
        </section>

        <section id="projects" className="section">
          <div className="wrap">
            <h2>Projects</h2>
            <Projects projects={projects} />
          </div>
        </section>

        <section id="experience" className="section section-tint">
          <div className="wrap">
            <h2>Experience</h2>
            <ol className="jobs">
              {experience.map((job) => (
                <li key={job.id} className="job">
                  <p className="job-when">{job.duration}</p>
                  <h3>{job.role}</h3>
                  <p className="job-where">{job.company}</p>
                  <ul>
                    {job.highlights.map((h) => <li key={h}>{h}</li>)}
                  </ul>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="contact" className="section contact">
          <div className="wrap contact-grid">
            <div>
              <h2>{site.contact_title}</h2>
              <p>{site.contact_text}</p>
              <ul className="contact-links">
                <li><a href={mail}>{site.email}</a></li>
                {site.phone ? <li><a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`}>{site.phone}</a></li> : null}
                {links.map(([label, href]) => (
                  <li key={label}><a href={href} target="_blank" rel="noopener noreferrer">{label}</a></li>
                ))}
              </ul>
            </div>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">© {new Date().getFullYear()} Jhomar Altesin</div>
      </footer>
    </>
  );
}
