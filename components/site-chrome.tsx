import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";

const WEBRING_URL = "https://mac-csse-webring.vercel.app/";
const MY_SITE = "eddiezhuang.com";
const EMAIL = "zhuang.eddie@gmail.com";

const links = [
  { href: "https://github.com/edzhuang", label: "github" },
  { href: "https://www.linkedin.com/in/eddie-zhuang", label: "linkedin" },
  { href: "https://x.com/edzhuan", label: "x" },
];

export const container = "mx-auto w-full max-w-[1088px] px-5 sm:px-8";
const quietLink = "text-muted transition-colors hover:text-foreground";
const name = "text-[2rem] leading-10 font-medium tracking-[-0.02em]";

/** The name is the page heading at home, and the way back from other pages. */
export function SiteHeader({ home = false }: { home?: boolean }) {
  return (
    <header className={`${container} pt-10 sm:pt-16`}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
        <div>
          <p className="text-muted">cs @ mcmaster</p>
          {home ? (
            <h1 className={name}>eddie zhuang</h1>
          ) : (
            <p className={name}>
              <Link href="/">eddie zhuang</Link>
            </p>
          )}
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
  );
}

export function SiteFooter() {
  return (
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
  );
}
