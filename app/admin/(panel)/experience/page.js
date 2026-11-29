import Link from "next/link";
import { Head, Notices } from "@/components/admin/ui";
import { getContent } from "@/lib/content";

export default async function Experience({ searchParams }) {
  const { saved, error } = await searchParams;
  const { experience } = await getContent();
  return (
    <>
      <Head title="Experience" text="Click a job to edit it.">
        <Link href="/admin/experience/new" className="btn btn-small">Add a job</Link>
      </Head>
      <Notices saved={saved} error={error} />
      <div className="card">
        {experience.length ? (
          <div className="rows">
            {experience.map((j) => (
              <Link key={j.id} href={`/admin/experience/${j.id}`} className="row">
                <span className="row-text"><span className="row-title">{j.role}</span><span className="row-sub">{j.company}, {j.duration}</span></span>
                <span className="row-go">Edit</span>
              </Link>
            ))}
          </div>
        ) : <p className="empty">No jobs yet. Add your first one.</p>}
      </div>
    </>
  );
}
