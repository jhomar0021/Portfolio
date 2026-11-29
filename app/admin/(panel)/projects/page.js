import Link from "next/link";
import { Head, Notices } from "@/components/admin/ui";
import { getContent } from "@/lib/content";

export default async function Projects({ searchParams }) {
  const { saved, error } = await searchParams;
  const { projects } = await getContent();
  return (
    <>
      <Head title="Projects" text="Click a project to edit it.">
        <Link href="/admin/projects/new" className="btn btn-small">Add a project</Link>
      </Head>
      <Notices saved={saved} error={error} />
      <div className="card">
        {projects.length ? (
          <div className="rows">
            {projects.map((p) => (
              <Link key={p.id} href={`/admin/projects/${p.id}`} className="row">
                {p.image ? <img src={p.image} alt="" className="row-thumb" /> : <span className="row-thumb" />}
                <span className="row-text"><span className="row-title">{p.title}</span><span className="row-sub">{p.category}</span></span>
                <span className="row-go">Edit</span>
              </Link>
            ))}
          </div>
        ) : <p className="empty">No projects yet. Add your first one.</p>}
      </div>
    </>
  );
}
