import { notFound } from "next/navigation";
import { Field, Head, Notices, Remove } from "@/components/admin/ui";
import { getContent } from "@/lib/content";
import { saveService } from "../../../actions";

export default async function ServiceEdit({ params, searchParams }) {
  const { id } = await params;
  const { error } = await searchParams;
  const { services } = await getContent();
  const item = id === "new" ? null : services.find((s) => String(s.id) === id);
  if (id !== "new" && !item) notFound();
  return (
    <>
      <Head title={item ? "Edit service" : "Add a service"} back={["/admin/services", "Services"]} />
      <Notices error={error} />
      <div className="card">
        <form action={saveService} className="admin-form">
          {item ? <input type="hidden" name="id" value={item.id} /> : null}
          <Field label="Title" name="title" value={item?.title} required />
          <Field label="Text" name="text" value={item?.text} as="textarea" />
          <Field label="Position" name="sortOrder" type="number" value={item?.sortOrder ?? services.length} hint="Lower numbers show first." />
          <button type="submit" className="btn btn-small">{item ? "Save service" : "Add service"}</button>
        </form>
      </div>
      {item ? <div className="card"><Remove section="services" id={item.id} label="Delete this service" /></div> : null}
    </>
  );
}
