import { sql } from "./db";
import seedProjects from "../data/projects.json";
import seedExperience from "../data/experience.json";
import seedSkills from "../data/skills.json";

// Site content lives in Postgres. The JSON files in /data are only the seed,
// and are shown as-is until a database is connected to the project.
export async function getContent() {
  const db = sql();
  if (!db) {
    return { projects: seedProjects, experience: seedExperience, skills: seedSkills, source: "seed" };
  }
  const [projects, experience, skills] = await Promise.all([
    db`select title, category, description, built_with as "builtWith", image, link
       from projects order by sort_order, id`,
    db`select company, role, duration, highlights
       from experiences order by sort_order, id`,
    db`select name from skills order by sort_order, id`,
  ]);
  return { projects, experience, skills: skills.map((s) => s.name), source: "database" };
}
