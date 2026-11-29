import { Field, Head, Notices } from "@/components/admin/ui";
import { getContent } from "@/lib/content";
import { saveSite } from "../../actions";

const groups = [
  ["Top of the page", [
    ["hero_title", "Headline", "input"],
    ["hero_text", "Intro under the headline", "textarea"],
    ["hero_fact", "Line under the intro", "input"],
    ["photo", "Photo link", "input"],
    ["cv_url", "CV file link", "input"],
  ]],
  ["Services intro", [["about_text", "Text under the Services heading", "textarea"]]],
  ["Contact section", [
    ["contact_title", "Heading", "input"],
    ["contact_text", "Text", "textarea"],
    ["email", "Email shown on the site", "input"],
    ["phone", "Phone", "input"],
  ]],
  ["Links", [
    ["linkedin", "LinkedIn", "input"],
    ["github", "GitHub", "input"],
    ["facebook", "Facebook", "input"],
  ]],
];

export default async function SiteText({ searchParams }) {
  const { saved, error } = await searchParams;
  const { site } = await getContent();
  return (
    <>
      <Head title="Site text" text="The headline, intro, contact details and links." />
      <Notices saved={saved} error={error} />
      <form action={saveSite}>
        {groups.map(([title, fields]) => (
          <div key={title} className="card">
            <h2>{title}</h2>
            <div className="admin-form">
              {fields.map(([key, label, as]) => <Field key={key} label={label} name={key} value={site[key]} as={as} />)}
            </div>
          </div>
        ))}
        <div className="card form-actions"><button type="submit" className="btn btn-small">Save site text</button></div>
      </form>
    </>
  );
}
