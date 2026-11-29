"use client";

import Image from "next/image";
import { useState } from "react";

function Shot({ project }) {
  const alt = `Screenshot of ${project.title}`;
  if (!project.image) return null;
  // Files in this site go through the image optimiser; outside addresses load as they are.
  return project.image.startsWith("/") ? (
    <Image src={project.image} alt={alt} width={1200} height={560} sizes="(max-width: 860px) 100vw, 560px" />
  ) : (
    <img src={project.image} alt={alt} loading="lazy" />
  );
}

export default function Projects({ projects }) {
  const categories = [...new Set(projects.map((p) => p.category))];
  const [filter, setFilter] = useState("All");
  const shown = filter === "All" ? projects : projects.filter((p) => p.category === filter);

  return (
    <>
      <div className="filters" role="group" aria-label="Filter projects by type">
        {["All", ...categories].map((c) => (
          <button key={c} type="button" className="filter" aria-pressed={filter === c} onClick={() => setFilter(c)}>
            {c}
          </button>
        ))}
      </div>

      <ul className="projects">
        {shown.map((p) => (
          <li key={p.id}>
            <a href={p.link || "#projects"} target="_blank" rel="noopener noreferrer" className="project">
              <span className="project-shot"><Shot project={p} /></span>
              <span className="project-cat">{p.category}</span>
              <span className="project-title">{p.title}</span>
              <span className="project-text">{p.description}</span>
              <span className="tags">
                {p.builtWith.map((t) => <span key={t}>{t}</span>)}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
