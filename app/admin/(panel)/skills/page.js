import { Field, Head, Notices } from "@/components/admin/ui";
import SkillIcon from "@/components/SkillIcon";
import { getContent } from "@/lib/content";
import { saveSkills } from "../../actions";

export default async function Skills({ searchParams }) {
  const { saved, error } = await searchParams;
  const { skills } = await getContent();
  return (
    <>
      <Head title="Skills" text="Each skill gets an icon chosen from its name. Well-known tools such as WordPress or PHP get their logo." />
      <Notices saved={saved} error={error} />
      <div className="card">
        <form action={saveSkills} className="admin-form">
          <Field label="Skills" name="skills" value={skills.map((s) => s.name).join("\n")} as="textarea" rows={12} hint="One per line, in the order they should show." />
          <button type="submit" className="btn btn-small">Save skills</button>
        </form>
      </div>
      <div className="card section-dark" style={{ background: "var(--ink)" }}>
        <h2>How they look on the site</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
          {skills.map((s) => <span key={s.id} className="skill"><SkillIcon name={s.name} />{s.name}</span>)}
        </div>
      </div>
    </>
  );
}
