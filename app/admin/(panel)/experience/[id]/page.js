import { notFound } from "next/navigation";
import { Field, Head, Notices, Remove } from "@/components/admin/ui";
import { getContent } from "@/lib/content";
import { saveExperience } from "../../../actions";

export default async function ExperienceEdit({ params, searchParams }) {
  const { id } = await params;
  const { error } = await searchParams;
  const { experience } = await getContent();
  const item = id === "new" ? null : experience.find((j) => String(j.id) === id);
  if (id !== "new" && !item) notFound();
  return (
    <>
      <Head title={item ? "Edit job" : "Add a job"} back={["/admin/experience", "Experience"]} />
      <Notices error={error} />
      <div className="card">
        <form action={saveExperience} className="admin-form">
          {item ? <input type="hidden" name="id" value={item.id} /> : null}
          <Field label="Role" name="role" value={item?.role} required />
          <Field label="Company" name="company" value={item?.company} required />
          <Field label="Dates" name="duration" value={item?.duration} />
          <Field label="Highlights" name="highlights" value={item?.highlights?.join("\n")} as="textarea" rows={6} hint="One per line." />
          <Field label="Position" name="sortOrder" type="number" value={item?.sortOrder ?? experience.length} hint="Lower numbers show first." />
          <button type="submit" className="btn btn-small">{item ? "Save job" : "Add job"}</button>
        </form>
      </div>
      {item ? <div className="card"><Remove section="experience" id={item.id} label="Delete this job" /></div> : null}
    </>
  );
}
