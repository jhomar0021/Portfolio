import { useId } from "react";
import Link from "next/link";
import { deleteItem } from "@/app/admin/actions";

export function Field({ label, name, value = "", as = "input", rows = 3, type = "text", hint, required, autoComplete }) {
  const id = useId();
  return (
    <div className="admin-field">
      <label htmlFor={id}>{label}</label>
      {as === "textarea" ? (
        <textarea id={id} name={name} defaultValue={value} rows={rows} required={required} />
      ) : (
        <input id={id} name={name} type={type} defaultValue={value} required={required} autoComplete={autoComplete} />
      )}
      {hint ? <p className="admin-hint">{hint}</p> : null}
    </div>
  );
}

export function Head({ title, text, children, back }) {
  return (
    <>
      {back ? <Link href={back[0]} className="back">← {back[1]}</Link> : null}
      <div className="panel-head">
        <div>
          <h1>{title}</h1>
          {text ? <p>{text}</p> : null}
        </div>
        {children}
      </div>
    </>
  );
}

const errorText = {
  missing: "Fill in the required fields, then save again.",
  nodb: "No database is connected, so nothing can be saved.",
};

export function Notices({ saved, error, savedText = "Saved. The live site is updated." }) {
  return (
    <>
      {saved ? <p className="admin-saved" role="status">{savedText}</p> : null}
      {errorText[error] ? <p className="admin-error" role="alert">{errorText[error]}</p> : null}
    </>
  );
}

export function Remove({ section, id, label = "Delete" }) {
  return (
    <details className="admin-remove">
      <summary>{label}</summary>
      <form action={deleteItem}>
        <input type="hidden" name="section" value={section} />
        <input type="hidden" name="id" value={id} />
        <button type="submit" className="admin-danger">Delete permanently</button>
      </form>
    </details>
  );
}
