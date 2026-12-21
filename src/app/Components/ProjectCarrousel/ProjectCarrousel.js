import { useState } from "react";
import config from "../../projects.json";

const { projects } = config;
export default function ProjectCarrousel({ lang }) {
  const [index, setIndex] = useState(0);
  if (!projects.length) return null;
  const { title, description, url } = projects[index];
  const labels = {pt:["Anterior","Próximo"], en:["Previous","Next"], es:["Anterior","Siguiente"]};
  return <div>
    <article aria-live="polite">
      <h3>{url ? <a href={url}>{title} ↗</a> : title}</h3>
      <p>{description?.[lang] ?? description?.pt}</p>
    </article>
    {projects.length > 1 && <div className="actions">
      {[-1,1].map((step,i) => <button key={step} onClick={() =>
        setIndex((index + step + projects.length) % projects.length)}>{labels[lang][i]}</button>)}
    </div>}
  </div>;
}

