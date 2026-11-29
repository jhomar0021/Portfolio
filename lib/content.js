import { sql } from "./db";
import seedProjects from "../data/projects.json";
import seedExperience from "../data/experience.json";
import seedSkills from "../data/skills.json";
import seedServices from "../data/services.json";
import seedSite from "../data/site.json";

// Site content lives in Postgres. The JSON files in /data are only the starting
// content: they fill the tables on the first build, and are shown as-is until a
// database is connected to the project.
export async function getContent() {
  const db = sql();
  if (!db) {
    return {
      projects: seedProjects.map((p, i) => ({ id: i, ...p })),
      experience: seedExperience.map((e, i) => ({ id: i, ...e })),
      skills: seedSkills.map((name, i) => ({ id: i, name })),
      services: seedServices.map((s, i) => ({ id: i, ...s })),
      site: seedSite,
      source: "seed",
    };
  }
  const [projects, experience, skills, services, settings] = await Promise.all([
    db`select id, title, category, description, built_with as "builtWith", image, link, sort_order as "sortOrder"
       from projects order by sort_order, id`,
    db`select id, company, role, duration, highlights, sort_order as "sortOrder"
       from experiences order by sort_order, id`,
    db`select id, name, sort_order as "sortOrder" from skills order by sort_order, id`,
    db`select id, title, text, sort_order as "sortOrder" from services order by sort_order, id`,
    db`select key, value from settings`,
  ]);
  const site = { ...seedSite };
  for (const { key, value } of settings) site[key] = value;
  return { projects, experience, skills, services, site, source: "database" };
}
