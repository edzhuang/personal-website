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

export function SiteHeader() {
  return (
    <header className={`${container} text-sm leading-6`}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-5">
        <Link href="/" className="font-medium">
          eddie zhuang
        </Link>
        <nav
          aria-label="links"
          className="flex items-center gap-3.5 sm:gap-5"
        >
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
      <div className="h-px bg-rule" />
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
