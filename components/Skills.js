import SkillIcon from "./SkillIcon";

function Row({ skills, reverse }) {
  // The list is repeated so the row can loop without a gap; the copy is hidden from screen readers.
  return (
    <div className={`marquee${reverse ? " marquee-reverse" : ""}`}>
      {[false, true].map((copy) => (
        <ul key={String(copy)} className="marquee-set" aria-hidden={copy || undefined}>
          {skills.map((s) => (
            <li key={s.id} className="skill">
              <SkillIcon name={s.name} />
              <span>{s.name}</span>
            </li>
          ))}
        </ul>
      ))}
    </div>
  );
}

export default function Skills({ skills }) {
  if (!skills.length) return null;
  const half = Math.ceil(skills.length / 2);
  const rows = skills.length > 5 ? [skills.slice(0, half), skills.slice(half)] : [skills];
  return (
    <div className="skills-band">
      {rows.map((row, i) => <Row key={i} skills={row} reverse={i % 2 === 1} />)}
    </div>
  );
}
