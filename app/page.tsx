import { figures } from "@/components/figures";
import { Landscape } from "@/components/landscape";
import { ThemeToggle } from "@/components/theme-toggle";
import { experiences, projects } from "@/lib/data";

const WEBRING_URL = "https://mac-csse-webring.vercel.app/";
const MY_SITE = "eddiezhuang.com";
const EMAIL = "zhuang.eddie@gmail.com";

const links = [
  { href: "https://github.com/edzhuang", label: "github" },
  { href: "https://www.linkedin.com/in/eddie-zhuang", label: "linkedin" },
  { href: "https://x.com/edzhuan", label: "x" },
];

const container = "mx-auto w-full max-w-[1088px] px-5 sm:px-8";
const quietLink = "text-muted transition-colors hover:text-foreground";

export default function Home() {
  return (
    <main className="relative isolate text-sm leading-6">
      <header className={`${container} pt-10 sm:pt-16`}>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div>
            <p className="text-muted">cs @ mcmaster</p>
            <h1 className="text-[2rem] leading-10 font-medium tracking-[-0.02em]">
              eddie zhuang
            </h1>
          </div>
          <nav aria-label="links" className="flex items-center gap-5 pb-1.5">
            {links.map(({ href, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className={quietLink}
              >
                {label}
              </a>
            ))}
            <a href={`mailto:${EMAIL}`} className={quietLink}>
              email
            </a>
            <ThemeToggle />
          </nav>
        </div>
        <div className="mt-4 h-px bg-rule" />
      </header>

      <Landscape className="landscape-mask pointer-events-none absolute inset-x-0 top-36 -z-10 h-[290px] w-full opacity-0 transition-opacity duration-[2000ms] ease-out data-ready:opacity-60 sm:top-24 sm:h-[400px]" />

      <div className={container}>
        <section className="mt-52 sm:mt-64">
          <h2 className="text-[2rem] leading-10 font-medium tracking-[-0.02em]">
            experience
          </h2>
          <div className="mt-4">
            {experiences.map((exp) => (
              <div key={exp.company}>
                <div className="h-px bg-rule" />
                <div className="grid gap-x-8 gap-y-3 pt-4 pb-10 md:grid-cols-2">
                  <div>
                    <h3 className="text-xl leading-8">
                      <a
                        href={exp.companyHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-transparent decoration-1 underline-offset-4 transition-colors hover:decoration-accent"
                      >
                        {exp.company}
                      </a>
                    </h3>
                    <p className="text-muted">{exp.title}</p>
                  </div>
                  <div className="flex flex-col gap-1 md:pt-1">
                    <p className="text-muted">{exp.date}</p>
                    <p className="max-w-[52ch] text-pretty">{exp.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-20 sm:mt-28">
          <h2 className="text-[2rem] leading-10 font-medium tracking-[-0.02em]">
            projects
          </h2>
          <div className="mt-4 h-px bg-rule" />
          <div className="grid gap-px md:grid-cols-2">
            {projects.map((project, index) => {
              const Drawing = figures[project.figure];
              const featured = index === 0;
              return (
                <a
                  key={project.name}
                  href={project.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex flex-col justify-between gap-x-8 gap-y-10 bg-surface p-6 transition-colors hover:bg-surface-hover focus-visible:-outline-offset-2 ${
                    featured
                      ? "md:col-span-2 lg:flex-row"
                      : "sm:flex-row md:flex-col lg:flex-row"
                  }`}
                >
                  <div className={featured ? "lg:w-72 lg:shrink-0" : "sm:flex-1"}>
                    <h3 className="text-xl leading-8">{project.name}</h3>
                    <p className="mt-2 max-w-[44ch] text-pretty text-muted">
                      {project.description}
                    </p>
                  </div>
                  <div
                    className={
                      featured
                        ? "w-full lg:max-w-[600px] lg:self-center"
                        : "w-52 shrink-0 self-end"
                    }
                  >
                    <Drawing />
                  </div>
                </a>
              );
            })}
          </div>
        </section>

        <footer className="mt-28 pb-10 sm:mt-36">
          <div className="h-px bg-rule" />
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
            <p className="text-muted">
              &copy; {new Date().getFullYear()} eddie zhuang
            </p>
            <div className="flex items-center gap-3 text-muted">
              <a
                href={`${WEBRING_URL}#${MY_SITE}?nav=prev`}
                className="transition-colors hover:text-foreground"
                aria-label="previous site in the webring"
              >
                &larr;
              </a>
              <a href={WEBRING_URL} title="mcmaster cs & se webring">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${WEBRING_URL}assets/Uni_mcmaster_logo.svg.png`}
                  alt="mcmaster cs & se webring"
                  className="block h-5 w-auto grayscale dark:invert"
                />
              </a>
              <a
                href={`${WEBRING_URL}#${MY_SITE}?nav=next`}
                className="transition-colors hover:text-foreground"
                aria-label="next site in the webring"
              >
                &rarr;
              </a>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
