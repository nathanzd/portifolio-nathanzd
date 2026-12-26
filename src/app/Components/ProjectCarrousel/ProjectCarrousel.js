import Image from "next/image";
import { useState } from "react";
import config from "../../projects.json";

const { projects } = config;
export default function ProjectCarrousel({ lang }) {
  const [index, setIndex] = useState(0);
  if (!projects.length) return null;
  const { title, description, url, thumbnail, stack, repository } = projects[index];
  const labels = {pt:["Anterior","Próximo"], en:["Previous","Next"], es:["Anterior","Siguiente"]};
  return <div>
    <article data-project={title} aria-live="polite">
      {url ? <a className="project-link" href={url}>
        {thumbnail && <Image src={thumbnail} alt="" width={1672} height={941} unoptimized />}
        <h3>{title} ↗</h3>
      </a> : <h3>{title}</h3>}
      {stack && <small>{stack}</small>}
      <p>{description?.[lang] ?? description?.pt}</p>
      {repository && <a className="project-repo" href={repository}>GitHub ↗</a>}
    </article>
    {projects.length > 1 && <div className="actions">
      {[-1,1].map((step,i) => <button key={step} onClick={() =>
        setIndex((index + step + projects.length) % projects.length)}>{labels[lang][i]}</button>)}
    </div>}
  </div>;
}

