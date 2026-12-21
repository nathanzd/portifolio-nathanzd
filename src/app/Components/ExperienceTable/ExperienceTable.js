import { i18next } from "../../translate/i18n";
import styles from "../../page.module.css";

export default function ExperienceTable() {
  const jobs = i18next.t("profile.jobs", { returnObjects: true });
  return (
    <section className={styles.history}>
      <h2>{i18next.t("workExperience.title")}</h2>
      {jobs.map(job => (
        <article key={job.period}>
          <small>{job.company} · {job.period}</small>
          <h3>{job.role}</h3>
          <p>{job.description}</p>
        </article>
      ))}
    </section>
  );
}
