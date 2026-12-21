"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import portrait from "../images/nathan.png";
import Script from "next/script";
import { messages } from "./translate/languages";
import Matrix from "./Components/LettersDropdownMatrix/LettersDropdownMatrix";
import ProjectCarrousel from "./Components/ProjectCarrousel/ProjectCarrousel";
import config from "./projects.json";
import { ContactComponent } from "./Components/ContactComponent/ContactComponent";

const { projects } = config;
const stacks = [
  "Python, Pandas, SQL, ETL, Power BI, DAX, Power Query",
  "Selenium, Power Apps, Power Automate, SharePoint, Dataverse, Microsoft Graph",
  "FastAPI, Flask, PostgreSQL, Docker, Azure, CI/CD, GitHub Actions",
  "JavaScript, TypeScript, React, React Native, Node.js, Shopify Liquid"
];

export default function Home() {
  const [lang, setLang] = useState("pt");
  useEffect(() => {
    const saved = localStorage.getItem("i18nextLng")?.slice(0, 2);
    if (Object.hasOwn(messages, saved)) setLang(saved);
  }, []);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);
  const { headerMenu: menu, profile, title, contact } = messages[lang].translations;
  return <>
    <Script src="https://www.googletagmanager.com/gtag/js?id=G-2GCC51TB88"/>
    <Script id="analytics">{`
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments)}
      gtag('js', new Date());
      gtag('config', 'G-2GCC51TB88');
    `}</Script>
    <header><nav>
      <a className="brand" href="#top">nathanzd</a>
      <div className="links">
        {["experience","skills","projects","contact"].filter(id => id !== "projects" || projects.length).map(id =>
          <a key={id} href={"#"+id}>{menu[id]}</a>)}
        <a href="./blog/" hrefLang="pt-BR">Blog</a>
      </div>
      <select aria-label="Idioma / Language" value={lang} onChange={event => {
        localStorage.setItem("i18nextLng", event.target.value);
        setLang(event.target.value);
      }}>
        <option value="pt">PT</option><option value="en">EN</option><option value="es">ES</option>
      </select>
      <a className="resume" href="./curriculo.html" target="_blank" rel="noopener">{menu.resume} ↗</a>
    </nav></header>
    <main>
      <div id="top">
        <Matrix/>
        <div className="heading">
          <Image className="portrait" src={portrait} alt={title.developer} priority unoptimized />
          <h1>{title.developer}</h1>
          <p>{title.office}</p>
          <div className="actions"><a href="#contact">{menu.contact}</a>
            <a href="https://github.com/nathanzd">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/nathanzd/">LinkedIn ↗</a>
          </div>
        </div>
      </div>
      <section id="experience">
        <h2>{menu.experience}</h2>
        <div>
          <p className="summary">{profile.summary}</p>
          <p className="education">{profile.education} · São Paulo, SP</p>
          {profile.jobs.map(job => <article key={job.period}>
            <small>{job.company} · {job.period}</small>
            <h3>{job.role}</h3>
            {job.contributions ? job.contributions.map(item => (
              <div key={item.title}>
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </div>
            )) : <p>{job.description}</p>}
          </article>)}
        </div>
      </section>
      <section id="skills">
        <h2>{menu.skills}</h2>
        <div>{stacks.map((stack,i) => <article key={stack}>
          <h3>{profile.skills[i] || "Web"}</h3><p>{stack}</p>
        </article>)}</div>
      </section>
      {projects.length > 0 && <section id="projects"><h2>{menu.projects}</h2><ProjectCarrousel lang={lang}/></section>}
      <section id="contact">
        <div><h2>{menu.contact}</h2>
          <a href="mailto:nathan.fe.dias@gmail.com">nathan.fe.dias@gmail.com</a>
        </div>
        <ContactComponent labels={contact.contactForm}/>
      </section>
    </main>
  </>;
}
