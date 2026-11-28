import Image from "next/image";
import Projects from "@/components/Projects";
import { getContent } from "@/lib/content";

// Re-read the database at most once a minute, so edits show up without a redeploy.
export const revalidate = 60;

const flow = [
  { kind: "Trigger", title: "A lead fills in the form", tool: "WordPress site" },
  { kind: "Sync", title: "Contact is created and tagged", tool: "HighLevel CRM via API" },
  { kind: "Automation", title: "Follow-up email and SMS go out", tool: "Workflow" },
  { kind: "Result", title: "A call is booked on the calendar", tool: "No manual steps" },
];

const services = [
  {
    title: "Workflow automation",
    text: "Lead nurturing, onboarding, follow-ups and customer journeys that run on their own.",
  },
  {
    title: "API integrations",
    text: "Websites, CRMs and third-party platforms connected with APIs and webhooks.",
  },
  {
    title: "WordPress development",
    text: "Custom themes, plugins and funnels, tuned for speed.",
  },
];

export default async function Home() {
  const { projects, experience, skills } = await getContent();

  return (
    <>
      <header className="nav">
        <div className="wrap nav-inner">
          <a href="#top" className="brand">Jhomar Altesin</a>
          <nav aria-label="Sections">
            <a href="#about">About</a>
            <a href="#experience">Experience</a>
            <a href="#projects">Projects</a>
            <a href="#contact">Contact</a>
          </nav>
          <a href="/Jhomar-Altesin-CV.pdf" target="_blank" rel="noopener" className="btn btn-small">Download CV</a>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="wrap hero-grid">
            <div>
              <h1>Websites that hand every lead straight to your CRM.</h1>
              <p className="lede">
                I'm Jhomar, a CRM automation specialist and full stack developer. I build the site,
                connect it to GoHighLevel, and automate what happens after someone gets in touch.
              </p>
              <div className="actions">
                <a href="#projects" className="btn">See my projects</a>
                <a href="#contact" className="btn btn-ghost">Get in touch</a>
              </div>
            </div>

            <ol className="flow" aria-label="An example of an automation I build">
              {flow.map((step, i) => (
                <li key={step.title} className="node" style={{ "--i": i }}>
                  <span className="node-kind">{step.kind}</span>
                  <span className="node-title">{step.title}</span>
                  <span className="node-tool">{step.tool}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="about" className="section">
          <div className="wrap about">
            <div className="about-photo">
              <Image
                src="/assets/images/heroimagedev.png"
                alt="Jhomar Altesin working at his desk"
                width={1536}
                height={1024}
                sizes="(max-width: 800px) 100vw, 480px"
                priority
              />
            </div>
            <div>
              <h2>About</h2>
              <p className="about-text">
                Over the past 4+ years I've built websites, automated business systems, CRM
                integrations and lead generation funnels for agencies and businesses across the US,
                Australia and New Zealand.
              </p>
              <dl className="services">
                {services.map((s) => (
                  <div key={s.title}>
                    <dt>{s.title}</dt>
                    <dd>{s.text}</dd>
                  </div>
                ))}
              </dl>
              <ul className="skills" aria-label="Skills">
                {skills.map((s) => <li key={s}>{s}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section id="experience" className="section section-tint">
          <div className="wrap">
            <h2>Experience</h2>
            <ol className="timeline">
              {experience.map((job) => (
                <li key={job.company + job.duration} className="job">
                  <p className="job-when">{job.duration}</p>
                  <div className="job-body">
                    <h3>{job.role}</h3>
                    <p className="job-where">{job.company}</p>
                    <ul>
                      {job.highlights.map((h) => <li key={h}>{h}</li>)}
                    </ul>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="projects" className="section">
          <div className="wrap">
            <h2>Projects</h2>
            <Projects projects={projects} />
          </div>
        </section>

        <section id="contact" className="contact">
          <div className="wrap">
            <h2>Need a website, a CRM integration or an automation?</h2>
            <p>Tell me what you're trying to fix and I'll reply with how I'd approach it.</p>
            <a className="contact-mail" href="mailto:altesin.jhomar@gmail.com">altesin.jhomar@gmail.com</a>
            <ul className="contact-links">
              <li><a href="tel:+639451230607">+63 945 123 0607</a></li>
              <li><a href="https://www.linkedin.com/in/altesin-jhomar/" target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
              <li><a href="https://github.com/jhomar0021" target="_blank" rel="noopener noreferrer">GitHub</a></li>
              <li><a href="https://www.facebook.com/altesin.jhom" target="_blank" rel="noopener noreferrer">Facebook</a></li>
            </ul>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap">© {new Date().getFullYear()} Jhomar Altesin</div>
      </footer>
    </>
  );
}
