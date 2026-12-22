import { ArrowUpRight } from "lucide-react";
import { AirHockey } from "@/components/fields/air-hockey";
import { DescentField } from "@/components/fields/descent";
import { Field } from "@/components/fields/work";
import { GitHubIcon, LinkedInIcon, XIcon } from "@/components/icons";
import { ThemeToggle } from "@/components/theme-toggle";
import { email, experiences, projects } from "@/lib/data";

const WEBRING_URL = "https://mac-csse-webring.vercel.app/";
const MY_SITE = "eddiezhuang.com";

const socialLinks = [
  { href: "https://github.com/edzhuang", icon: GitHubIcon, label: "github" },
  {
    href: "https://www.linkedin.com/in/eddie-zhuang",
    icon: LinkedInIcon,
    label: "linkedin",
  },
  { href: "https://x.com/edzhuan", icon: XIcon, label: "x" },
];

const external = { target: "_blank", rel: "noopener noreferrer" };

export default function Home() {
  return (
    <>
      <nav className="nav" aria-label="main">
        <div className="wrap">
          <a href="#top" className="lettermark" aria-label="back to top">
            e
          </a>
          <a href="#experience">experience</a>
          <a href="#projects">projects</a>
          <span className="grow" />
          <ThemeToggle />
          <a href={`mailto:${email}`} className="button solid">
            email<span className="max-[400px]:hidden">me</span>
          </a>
        </div>
      </nav>

      <main id="top">
        <header className="hero" data-field-host>
          <DescentField className="hero-field" />
          <div className="wrap">
            <h1>eddie zhuang</h1>
            <p className="role">cs @ mcmaster</p>
            <div className="rule" />
            <div className="hero-foot">
              <div className="rule" />
              <p>
                that&apos;s a loss surface.{" "}
                <span className="pointer-coarse:hidden">click</span>
                <span className="not-pointer-coarse:hidden">tap</span> it to
                drop a point and watch it find a minimum.
              </p>
            </div>
          </div>
        </header>

        <section id="experience" className="wrap">
          <h2>experience</h2>
          {experiences.map((exp) => (
            <article key={exp.company} className="job rule" data-field-host>
              <div>
                <h3>
                  <a href={exp.companyHref} {...external}>
                    {exp.company}
                  </a>
                </h3>
                <p className="muted">{exp.title}</p>
                <p className="muted date">{exp.date}</p>
              </div>
              <p className="about">{exp.description}</p>
              <Field name={exp.field} className="job-field" />
            </article>
          ))}
        </section>

        <section id="projects" className="wrap">
          <h2>projects</h2>
          <div className="projects rule">
            {projects.map((project) => (
              <article
                key={project.name}
                className={`project ${project.size}`}
                data-field-host={project.field ? "" : undefined}
              >
                {project.field ? (
                  <Field name={project.field} className="project-field" />
                ) : (
                  <AirHockey className="project-field" />
                )}
                <div className="project-text">
                  <h3>
                    <a href={project.href} {...external}>
                      {project.name}
                      <ArrowUpRight aria-hidden="true" />
                    </a>
                  </h3>
                  <p>{project.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="wrap">
        <a href={`mailto:${email}`} className="mail">
          {email}
        </a>
        <div className="rule foot">
          <div className="links">
            {socialLinks.map(({ href, icon: Icon, label }) => (
              <a key={label} href={href} {...external} className="button quiet">
                <Icon size={15} aria-hidden="true" />
                {label}
              </a>
            ))}
          </div>
          <div className="links webring">
            <a
              href={`${WEBRING_URL}#${MY_SITE}?nav=prev`}
              className="button quiet icon"
              title="previous site"
              aria-label="previous site in the webring"
            >
              &larr;
            </a>
            <a
              href={WEBRING_URL}
              title="mcmaster cs & se webring"
              className="button quiet icon"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${WEBRING_URL}assets/Uni_mcmaster_logo.svg.png`}
                alt="mcmaster cs & se webring"
                className="h-5 w-auto grayscale dark:invert"
              />
            </a>
            <a
              href={`${WEBRING_URL}#${MY_SITE}?nav=next`}
              className="button quiet icon"
              title="next site"
              aria-label="next site in the webring"
            >
              &rarr;
            </a>
          </div>
        </div>
      </footer>
    </>
  );
}
