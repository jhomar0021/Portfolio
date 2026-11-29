import { notFound } from "next/navigation";
import { Field, Head, Notices, Remove } from "@/components/admin/ui";
import { getContent } from "@/lib/content";
import { saveProject } from "../../../actions";

export default async function ProjectEdit({ params, searchParams }) {
  const { id } = await params;
  const { error } = await searchParams;
  const { projects } = await getContent();
  const item = id === "new" ? null : projects.find((p) => String(p.id) === id);
  if (id !== "new" && !item) notFound();
  return (
    <>
      <Head title={item ? "Edit project" : "Add a project"} back={["/admin/projects", "Projects"]} />
      <Notices error={error} />
      <div className="card">
        <form action={saveProject} className="admin-form">
          {item ? <input type="hidden" name="id" value={item.id} /> : null}
          <Field label="Title" name="title" value={item?.title} required />
          <Field label="Category" name="category" value={item?.category} hint="Projects with the same category share a filter button." required />
          <Field label="Description" name="description" value={item?.description} as="textarea" rows={4} />
          <Field label="Built with" name="builtWith" value={item?.builtWith?.join("\n")} as="textarea" rows={4} hint="One per line." />
          <Field label="Image link" name="image" value={item?.image} hint="A path on this site such as /assets/images/dental.png, or a full https:// address." />
          <Field label="Project link" name="link" value={item?.link} />
          <Field label="Position" name="sortOrder" type="number" value={item?.sortOrder ?? projects.length} hint="Lower numbers show first." />
          <button type="submit" className="btn btn-small">{item ? "Save project" : "Add project"}</button>
        </form>
      </div>
      {item ? <div className="card"><Remove section="projects" id={item.id} label="Delete this project" /></div> : null}
    </>
  );
}
