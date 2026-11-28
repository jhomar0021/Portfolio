"use client";

import Image from "next/image";
import { useState } from "react";

export default function Projects({ projects }) {
  const categories = [...new Set(projects.map((p) => p.category))];
  const [filter, setFilter] = useState("All");
  const shown = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects by type">
        {["All", ...categories].map((c) => (
          <button
            key={c}
            type="button"
            className="filter"
            aria-pressed={filter === c}
            onClick={() => setFilter(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <ul className="projects">
        {shown.map((p) => (
          <li key={p.title} className="project">
            <a href={p.link} target="_blank" rel="noopener noreferrer" className="project-shot">
              {p.image ? (
                <Image src={p.image} alt={`Screenshot of ${p.title}`} width={1200} height={560} sizes="(max-width: 800px) 100vw, 560px" />
              ) : null}
            </a>
            <div className="project-body">
              <p className="project-cat">{p.category}</p>
              <h3>
                <a href={p.link} target="_blank" rel="noopener noreferrer">{p.title}</a>
              </h3>
              <p>{p.description}</p>
              <ul className="tags" aria-label="Built with">
                {p.builtWith.map((t) => <li key={t}>{t}</li>)}
              </ul>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
