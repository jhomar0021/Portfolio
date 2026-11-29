import Link from "next/link";
import { Head, Notices } from "@/components/admin/ui";
import { getContent } from "@/lib/content";

export default async function Services({ searchParams }) {
  const { saved, error } = await searchParams;
  const { services } = await getContent();
  return (
    <>
      <Head title="Services" text="What you offer, shown under the Services heading.">
        <Link href="/admin/services/new" className="btn btn-small">Add a service</Link>
      </Head>
      <Notices saved={saved} error={error} />
      <div className="card">
        {services.length ? (
          <div className="rows">
            {services.map((s) => (
              <Link key={s.id} href={`/admin/services/${s.id}`} className="row">
                <span className="row-text"><span className="row-title">{s.title}</span><span className="row-sub">{s.text}</span></span>
                <span className="row-go">Edit</span>
              </Link>
            ))}
          </div>
        ) : <p className="empty">No services yet. Add your first one.</p>}
      </div>
    </>
  );
}
