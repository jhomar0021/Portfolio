import { useId } from "react";
import { requireSignIn } from "@/lib/auth";
import { getContent } from "@/lib/content";
import {
  changePassword, deleteItem, saveExperience, saveProject, saveService, saveSite, saveSkills, signOut,
} from "./actions";

export const metadata = { title: "Portfolio dashboard", robots: { index: false } };
export const dynamic = "force-dynamic";

const siteFields = [
  ["hero_title", "Headline", "input"],
  ["hero_text", "Intro under the headline", "textarea"],
  ["hero_fact", "Line under the intro", "input"],
  ["about_text", "Services intro", "textarea"],
  ["contact_title", "Contact heading", "input"],
  ["contact_text", "Contact text", "textarea"],
  ["email", "Email", "input"],
  ["phone", "Phone", "input"],
  ["linkedin", "LinkedIn link", "input"],
  ["github", "GitHub link", "input"],
  ["facebook", "Facebook link", "input"],
  ["cv_url", "CV file link", "input"],
  ["photo", "Photo link", "input"],
];

const passwordErrors = {
  current: "The current password isn't right. Try again.",
  short: "Use at least 8 characters for the new password.",
  mismatch: "The two new passwords don't match. Type them again.",
  locked: "Too many wrong passwords. Wait 15 minutes, then try again.",
};

function Field({ label, name, value = "", as = "input", rows = 3, type = "text", hint, required }) {
  const id = useId();
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      {as === "textarea" ? (
        <textarea id={id} name={name} defaultValue={value} rows={rows} required={required} />
      ) : (
        <input id={id} name={name} type={type} defaultValue={value} required={required} />
      )}
      {hint ? <p className="admin-hint">{hint}</p> : null}
    </div>
  );
}

function Remove({ section, id }) {
  return (
    <details className="admin-remove">
      <summary>Delete</summary>
      <form action={deleteItem}>
        <input type="hidden" name="section" value={section} />
        <input type="hidden" name="id" value={id} />
        <button type="submit" className="admin-danger">Delete permanently</button>
      </form>
    </details>
  );
}

function ProjectForm({ item }) {
  return (
    <form action={saveProject} className="admin-form">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <Field label="Title" name="title" value={item?.title} required />
      <Field label="Category" name="category" value={item?.category} required />
      <Field label="Description" name="description" value={item?.description} as="textarea" />
      <Field label="Built with" name="builtWith" value={item?.builtWith?.join("\n")} as="textarea" hint="One per line." />
      <Field label="Image link" name="image" value={item?.image} hint="A path on this site such as /assets/images/dental.png, or a full https:// address." />
      <Field label="Project link" name="link" value={item?.link} />
      <Field label="Position" name="sortOrder" type="number" value={item?.sortOrder ?? 99} hint="Lower numbers show first." />
      <button type="submit" className="btn btn-small">{item ? "Save project" : "Add project"}</button>
    </form>
  );
}

function ExperienceForm({ item }) {
  return (
    <form action={saveExperience} className="admin-form">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <Field label="Role" name="role" value={item?.role} required />
      <Field label="Company" name="company" value={item?.company} required />
      <Field label="Dates" name="duration" value={item?.duration} />
      <Field label="Highlights" name="highlights" value={item?.highlights?.join("\n")} as="textarea" rows={5} hint="One per line." />
      <Field label="Position" name="sortOrder" type="number" value={item?.sortOrder ?? 99} hint="Lower numbers show first." />
      <button type="submit" className="btn btn-small">{item ? "Save job" : "Add job"}</button>
    </form>
  );
}

function ServiceForm({ item }) {
  return (
    <form action={saveService} className="admin-form">
      {item ? <input type="hidden" name="id" value={item.id} /> : null}
      <Field label="Title" name="title" value={item?.title} required />
      <Field label="Text" name="text" value={item?.text} as="textarea" />
      <Field label="Position" name="sortOrder" type="number" value={item?.sortOrder ?? 99} hint="Lower numbers show first." />
      <button type="submit" className="btn btn-small">{item ? "Save service" : "Add service"}</button>
    </form>
  );
}

function Section({ id, title, saved, children }) {
  return (
    <section id={id} className="admin-section">
      <h2>{title}</h2>
      {saved === id ? <p className="admin-saved" role="status">Saved. The site updates within a minute.</p> : null}
      {children}
    </section>
  );
}

export default async function Admin({ searchParams }) {
  await requireSignIn();
  const { saved, error } = await searchParams;
  const { projects, experience, skills, services, site, source } = await getContent();
  const noDatabase = source !== "database";

  return (
    <main className="admin">
      <header className="admin-top">
        <h1>Portfolio dashboard</h1>
        <nav aria-label="Dashboard sections">
          <a href="#site">Site text</a>
          <a href="#services">Services</a>
          <a href="#projects">Projects</a>
          <a href="#experience">Experience</a>
          <a href="#skills">Skills</a>
          <a href="#password">Password</a>
        </nav>
        <a href="/" target="_blank" rel="noopener">View site</a>
        <form action={signOut}><button type="submit" className="admin-link">Sign out</button></form>
      </header>

      {noDatabase || error === "nodb" ? (
        <p className="admin-error" role="alert">
          No database is connected, so nothing can be saved yet. In Vercel, open this project's
          Storage tab, create a Neon database on the Free plan, then redeploy.
        </p>
      ) : null}
      {error === "missing" ? <p className="admin-error" role="alert">Fill in the required fields, then save again.</p> : null}

      <Section id="site" title="Site text" saved={saved}>
        <form action={saveSite} className="admin-form">
          {siteFields.map(([key, label, as]) => (
            <Field key={key} label={label} name={key} value={site[key]} as={as} />
          ))}
          <button type="submit" className="btn btn-small">Save site text</button>
        </form>
      </Section>

      <Section id="services" title="Services" saved={saved}>
        {services.map((item) => (
          <details key={item.id} className="admin-item">
            <summary>{item.title}</summary>
            <ServiceForm item={item} />
            <Remove section="services" id={item.id} />
          </details>
        ))}
        <details className="admin-item admin-new"><summary>Add a service</summary><ServiceForm /></details>
      </Section>

      <Section id="projects" title="Projects" saved={saved}>
        {projects.map((item) => (
          <details key={item.id} className="admin-item">
            <summary>{item.title}</summary>
            <ProjectForm item={item} />
            <Remove section="projects" id={item.id} />
          </details>
        ))}
        <details className="admin-item admin-new"><summary>Add a project</summary><ProjectForm /></details>
      </Section>

      <Section id="experience" title="Experience" saved={saved}>
        {experience.map((item) => (
          <details key={item.id} className="admin-item">
            <summary>{item.role}, {item.company}</summary>
            <ExperienceForm item={item} />
            <Remove section="experience" id={item.id} />
          </details>
        ))}
        <details className="admin-item admin-new"><summary>Add a job</summary><ExperienceForm /></details>
      </Section>

      <Section id="skills" title="Skills" saved={saved}>
        <form action={saveSkills} className="admin-form">
          <Field label="Skills" name="skills" value={skills.map((s) => s.name).join("\n")} as="textarea" rows={12} hint="One per line, in the order they should show." />
          <button type="submit" className="btn btn-small">Save skills</button>
        </form>
      </Section>

      <section id="password" className="admin-section">
        <h2>Password</h2>
        {saved === "password" ? <p className="admin-saved" role="status">Password changed. Other devices are signed out.</p> : null}
        {passwordErrors[error] ? <p className="admin-error" role="alert">{passwordErrors[error]}</p> : null}
        <form action={changePassword} className="admin-form">
          <Field label="Current password" name="current" type="password" required />
          <Field label="New password" name="password" type="password" hint="At least 8 characters." required />
          <Field label="New password again" name="confirm" type="password" required />
          <button type="submit" className="btn btn-small">Change password</button>
        </form>
      </section>
    </main>
  );
}
